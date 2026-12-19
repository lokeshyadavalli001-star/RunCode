import type { ExecutionResult, SqlTableResult } from '@/types/compiler';

export const SAMPLE_SQL_SEED = `
CREATE TABLE students (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  course TEXT NOT NULL,
  score INTEGER NOT NULL
);

INSERT INTO students (id, name, course, score) VALUES
  (1, 'Aarav Sharma', 'Computer Science', 92),
  (2, 'Priya Nair', 'Data Science', 88),
  (3, 'Rohan Verma', 'Computer Science', 79),
  (4, 'Ananya Iyer', 'Software Engineering', 95),
  (5, 'Kabir Patel', 'Data Science', 84);

CREATE TABLE employees (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  department TEXT NOT NULL,
  salary INTEGER NOT NULL
);

INSERT INTO employees (id, name, department, salary) VALUES
  (1, 'Meera Rao', 'Engineering', 95000),
  (2, 'Vikram Singh', 'Engineering', 110000),
  (3, 'Neha Gupta', 'Design', 78000),
  (4, 'Arjun Das', 'Data', 102000),
  (5, 'Sara Khan', 'Data', 89000),
  (6, 'Dev Joshi', 'Design', 72000);

CREATE TABLE orders (
  id INTEGER PRIMARY KEY,
  student_id INTEGER NOT NULL,
  product TEXT NOT NULL,
  amount REAL NOT NULL,
  FOREIGN KEY (student_id) REFERENCES students(id)
);

INSERT INTO orders (id, student_id, product, amount) VALUES
  (101, 1, 'Mechanical Keyboard', 89.99),
  (102, 4, 'USB-C Monitor Hub', 49.50),
  (103, 2, 'Algorithms Handbook', 34.00),
  (104, 1, 'Laptop Stand', 29.99),
  (105, 3, 'Wireless Mouse', 24.50);
`;

type SqlJsModule = typeof import('sql.js');
type SqlJsDatabase = import('sql.js').Database;

let sqlModulePromise: Promise<SqlJsModule['default']> | null = null;
let dbInstance: SqlJsDatabase | null = null;

async function getSqlModule() {
  if (!sqlModulePromise) {
    sqlModulePromise = import('sql.js').then((mod) => mod.default);
  }
  return sqlModulePromise;
}

async function getDatabase(forceReset = false): Promise<SqlJsDatabase> {
  if (forceReset && dbInstance) {
    dbInstance.close();
    dbInstance = null;
  }
  if (!dbInstance) {
    const initSqlJs = await getSqlModule();
    const SQL = await initSqlJs({
      locateFile: () => '/sql-wasm.wasm',
    });
    const db = new SQL.Database();
    db.run(SAMPLE_SQL_SEED);
    dbInstance = db;
  }
  return dbInstance;
}

export async function resetSqlDatabase(): Promise<void> {
  await getDatabase(true);
}

export async function executeSqlQuery(query: string): Promise<ExecutionResult> {
  if (!query.trim()) {
    return {
      status: 'error',
      stdout: '',
      stderr: '',
      message: 'Please enter a SQL query to execute.',
    };
  }

  const start = performance.now();
  try {
    const db = await getDatabase(false);
    const rawResults = db.exec(query);
    const elapsed = Math.max(1, Math.round(performance.now() - start));

    const tables: SqlTableResult[] = rawResults.map((res) => ({
      columns: res.columns,
      values: res.values,
    }));

    const rowsAffected = db.getRowsModified();
    const stdout =
      tables.length > 0
        ? `Executed successfully. Returned ${tables.length} result set${tables.length === 1 ? '' : 's'}.`
        : `Query executed successfully.${rowsAffected > 0 ? ` Rows affected: ${rowsAffected}.` : ''}`;

    return {
      status: 'accepted',
      stdout,
      stderr: '',
      exitCode: 0,
      executionTimeMs: elapsed,
      sqlTables: tables,
    };
  } catch (err) {
    const elapsed = Math.max(1, Math.round(performance.now() - start));
    const message = err instanceof Error ? err.message : 'SQL execution failed.';
    return {
      status: 'runtime_error',
      stdout: '',
      stderr: message,
      exitCode: 1,
      executionTimeMs: elapsed,
    };
  }
}

import type { TraceResult, TraceStep } from '@/lib/tracer/types';

export async function explainSqlQuery(query: string): Promise<TraceResult> {
  const trimmed = query.trim();
  if (!trimmed) {
    return {
      mode: 'sql_explain',
      modeLabel: 'SQLite Query Plan (EXPLAIN QUERY PLAN)',
      language: 'sql',
      steps: [],
      truncated: false,
      error: 'Enter a SQL query to inspect its execution plan.',
    };
  }

  try {
    const db = await getDatabase(false);
    // Find first non-comment statement for EXPLAIN QUERY PLAN
    const statements = trimmed
      .split(';')
      .map((s) => s.replace(/--.*$/gm, '').trim())
      .filter(Boolean);

    const steps: TraceStep[] = [];
    for (let sIdx = 0; sIdx < statements.length && steps.length < 40; sIdx++) {
      const stmt = statements[sIdx];
      const planRes = db.exec(`EXPLAIN QUERY PLAN ${stmt}`);
      if (planRes.length === 0) {
        steps.push({
          step: steps.length + 1,
          line: sIdx + 1,
          event: 'query_step',
          explanation: `Statement ${sIdx + 1}: ${stmt.slice(0, 70)} (DDL / direct execution).`,
          locals: { statement: `#${sIdx + 1}` },
          stack: [{ name: 'SQLite Planner', line: sIdx + 1 }],
          stdout: '',
        });
        continue;
      }

      for (const row of planRes[0].values) {
        const detail = String(row[3] ?? row[row.length - 1] ?? '');
        steps.push({
          step: steps.length + 1,
          line: sIdx + 1,
          event: 'query_step',
          explanation: `Query #${sIdx + 1}: ${detail}`,
          locals: {
            nodeId: String(row[0] ?? ''),
            parent: String(row[1] ?? ''),
            operation: detail.slice(0, 48),
          },
          stack: [{ name: `Query #${sIdx + 1}`, line: sIdx + 1 }],
          stdout: '',
        });
      }
    }

    return {
      mode: 'sql_explain',
      modeLabel: 'Real SQLite Query Plan (EXPLAIN QUERY PLAN)',
      language: 'sql',
      steps,
      truncated: false,
      notice:
        'Executed locally via SQLite 3 (sql.js) EXPLAIN QUERY PLAN. Click Run to view actual query result rows.',
    };
  } catch (err) {
    return {
      mode: 'sql_explain',
      modeLabel: 'Real SQLite Query Plan (EXPLAIN QUERY PLAN)',
      language: 'sql',
      steps: [],
      truncated: false,
      error: err instanceof Error ? err.message : 'Failed to explain SQL query.',
    };
  }
}
