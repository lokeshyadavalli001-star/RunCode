import type { LanguageConfig } from '@/types/compiler';

export const SCRIPTING_LANGUAGES: LanguageConfig[] = [
  {
    id: 'python',
    name: 'Python',
    shortName: 'Python',
    slug: 'online-python-compiler',
    monacoLanguage: 'python',
    extension: '.py',
    filename: 'main.py',
    runtimeLabel: 'Python 3.14',
    onlineCompilerId: 'python-3.14',
    executionMode: 'server',
    supportsStdin: true,
    accentColor: '#eab308',
    badgeBg: 'bg-yellow-500/10 text-yellow-700 dark:text-yellow-400 border-yellow-500/20',
    tagline: 'Clean, beginner-friendly scripting with Python 3.14.',
    defaultCode: `import sys

def greet(name: str) -> str:
    return f"Hello, {name}! Welcome to RunCode."

raw = sys.stdin.read().strip()
name = raw.splitlines()[0] if raw else "World"
print(greet(name))

squares = [i * i for i in range(1, 6)]
print("Squares:", squares)
`,
    sampleStdin: 'Developer',
    metaTitle: 'Online Python Compiler — Run Python 3 Code Free | RunCode',
    metaDescription:
      'Execute Python 3.14 code online straight in your browser. Free online Python compiler with stdin support, clean output, local auto-save, and no install.',
    h1: 'Online Python Compiler',
    intro:
      'Run Python 3.14 scripts directly in your browser with zero setup. Perfect for learning programming fundamentals, solving algorithm challenges, testing regex or string transformations, and practicing automation logic.',
    useCases: [
      'Beginner programming, loops, functions, and dictionaries',
      'Data structures, algorithms, and coding interview prep',
      'Quick string parsing, math calculations, and JSON transforms',
      'Teaching and demonstrating clean, readable code live',
    ],
    syntaxGuide: [
      { label: 'Print & f-string', code: 'print(f"Sum = {a + b}")', note: 'Interpolate variables cleanly inside quotes.' },
      { label: 'Read input', code: 'line = input("Name: ")', note: 'Provide input values in the Input (stdin) panel.' },
      { label: 'List comprehension', code: 'evens = [x for x in range(10) if x % 2 == 0]', note: 'Concise list filtering and mapping.' },
      { label: 'Function', code: 'def fib(n):\n    return n if n < 2 else fib(n-1) + fib(n-2)', note: 'Indentation defines code blocks.' },
    ],
    commonErrors: [
      {
        error: 'IndentationError: expected an indented block',
        cause: 'Mixed tabs/spaces or missing indentation after if, for, def, or class.',
        fix: 'Use consistent 4-space indentation under every block header ending with ":".',
      },
      {
        error: 'EOFError: EOF when reading a line',
        cause: 'input() was called when the Input (stdin) panel did not have enough lines.',
        fix: 'Add the required lines to the Input panel before clicking Run.',
      },
      {
        error: "NameError: name 'x' is not defined",
        cause: 'Typo in a variable name or referencing a variable before assignment.',
        fix: 'Verify spelling and variable scope (Python is case-sensitive).',
      },
    ],
    faqs: [
      {
        question: 'Which Python version does RunCode run?',
        answer: 'RunCode runs Python 3.14 in an isolated sandbox.',
      },
      {
        question: 'Does input() work in this online Python interpreter?',
        answer: 'Yes. Put each expected input on its own line in the Input (stdin) panel before clicking Run.',
      },
      {
        question: 'Can I visualize algorithms alongside Python?',
        answer: 'Yes. Open the Visualizer hub to step through arrays, linked lists, stacks, queues, trees, sorting, searching, and recursion.',
      },
    ],
    relatedLanguages: ['javascript', 'sql', 'java'],
    relatedVisualizers: ['sorting', 'recursion', 'arrays'],
  },
  {
    id: 'javascript',
    name: 'JavaScript',
    shortName: 'JS',
    slug: 'online-javascript-compiler',
    monacoLanguage: 'javascript',
    extension: '.js',
    filename: 'index.js',
    runtimeLabel: 'Node.js 24',
    onlineCompilerId: 'nodejs-24',
    executionMode: 'server',
    supportsStdin: true,
    accentColor: '#facc15',
    badgeBg: 'bg-amber-400/15 text-amber-700 dark:text-amber-300 border-amber-400/30',
    tagline: 'Modern ES2025 JavaScript powered by Node.js 24.',
    defaultCode: `const nums = [1, 2, 3, 4, 5];
const doubled = nums.map((n) => n * 2);
const total = doubled.reduce((acc, n) => acc + n, 0);

console.log("Hello from JavaScript (Node.js)!");
console.log("Doubled:", doubled);
console.log("Total:", total);
`,
    sampleStdin: '',
    metaTitle: 'Online JavaScript Compiler — Run JS (Node.js) Free | RunCode',
    metaDescription:
      'Execute JavaScript online with Node.js 24. Free JS compiler and playground supporting modern ES syntax, async/await, stdin, and instant output.',
    h1: 'Online JavaScript Compiler',
    intro:
      'Write and run modern JavaScript in your browser on Node.js 24. Great for testing array methods, async/await, closures, algorithms, and backend logic without opening DevTools or installing Node locally.',
    useCases: [
      'Testing ES6+ syntax, destructuring, Promises, and async/await',
      'Practicing LeetCode-style interview problems in JavaScript',
      'Quickly verifying JSON transforms and regular expressions',
      'Learning core JS fundamentals for frontend and Node.js roles',
    ],
    syntaxGuide: [
      { label: 'Arrow function', code: 'const add = (a, b) => a + b;', note: 'Lexically binds this.' },
      { label: 'Array map/filter', code: 'nums.filter(x => x > 2).map(x => x * 10);', note: 'Chainable immutable transforms.' },
      { label: 'Read stdin', code: 'const fs = require("fs"); const input = fs.readFileSync(0, "utf8");', note: 'Reads all stdin synchronously in Node.' },
      { label: 'Template literal', code: 'console.log(`Result: ${total}`);', note: 'Use backticks for interpolation.' },
    ],
    commonErrors: [
      {
        error: 'ReferenceError: x is not defined',
        cause: 'Variable used outside its block scope or misspelled.',
        fix: 'Declare variables with const or let before referencing them.',
      },
      {
        error: "TypeError: Cannot read properties of undefined",
        cause: 'Accessing a property on an undefined object or out-of-range array element.',
        fix: 'Use optional chaining (?.) or guard against undefined before access.',
      },
    ],
    faqs: [
      {
        question: 'Does this run in Node.js or the browser DOM?',
        answer: 'It runs in Node.js 24 on an isolated sandbox, so standard JS and Node builtins work, while browser-only APIs like window/document are not present.',
      },
      {
        question: 'How is this different from the TypeScript compiler?',
        answer: 'JavaScript executes directly with Node.js, while the TypeScript compiler runs type-checked TS code using Deno.',
      },
    ],
    relatedLanguages: ['typescript', 'python', 'php'],
    relatedVisualizers: ['arrays', 'searching', 'recursion'],
  },
  {
    id: 'typescript',
    name: 'TypeScript',
    shortName: 'TS',
    slug: 'online-typescript-compiler',
    monacoLanguage: 'typescript',
    extension: '.ts',
    filename: 'index.ts',
    runtimeLabel: 'Deno (TS)',
    onlineCompilerId: 'typescript-deno',
    executionMode: 'server',
    supportsStdin: true,
    accentColor: '#2563eb',
    badgeBg: 'bg-sky-500/10 text-sky-700 dark:text-sky-400 border-sky-500/20',
    tagline: 'Typed JavaScript executed cleanly with Deno.',
    defaultCode: `interface User {
  name: string;
  role: "admin" | "developer";
}

function formatUser(user: User): string {
  return \`\${user.name} (\${user.role})\`;
}

const dev: User = { name: "Ada", role: "developer" };
console.log("Hello from TypeScript!");
console.log("Active user:", formatUser(dev));
`,
    sampleStdin: '',
    metaTitle: 'Online TypeScript Compiler — Run TS Code Free (Deno) | RunCode',
    metaDescription:
      'Run TypeScript online with Deno. Free browser-based TS compiler featuring Monaco IntelliSense, interfaces, generics, union types, and fast output.',
    h1: 'Online TypeScript Compiler',
    intro:
      'Write and run type-safe TypeScript directly in the browser with Deno. Test interfaces, generics, discriminated unions, and utility types with Monaco Editor syntax checking and zero tsconfig setup.',
    useCases: [
      'Prototyping strongly typed API contracts and DTO interfaces',
      'Learning generics, union types, and type narrowing',
      'Testing complex data transformations with compile-time safety',
      'Preparing for full-stack React/Next.js/Node TypeScript interviews',
    ],
    syntaxGuide: [
      { label: 'Interface', code: 'interface Point { x: number; y: number; }', note: 'Shapes object contracts.' },
      { label: 'Union type', code: 'type Status = "idle" | "running" | "done";', note: 'Restricts allowed string values.' },
      { label: 'Generic fn', code: 'function first<T>(arr: T[]): T | undefined { return arr[0]; }', note: 'Preserves element type information.' },
      { label: 'Type guard', code: 'if (typeof val === "string") { val.toUpperCase(); }', note: 'Narrows union types safely.' },
    ],
    commonErrors: [
      {
        error: "Property 'x' does not exist on type ...",
        cause: 'Accessing a property not declared in the interface or narrowed union branch.',
        fix: 'Add the field to the interface or narrow the type before reading.',
      },
      {
        error: "Type 'string' is not assignable to type 'number'",
        cause: 'Passing or assigning a value that violates the declared type.',
        fix: 'Parse explicitly (e.g., Number(str)) or update the annotation.',
      },
    ],
    faqs: [
      {
        question: 'How does RunCode execute TypeScript?',
        answer: 'It runs TypeScript via Deno in an isolated sandbox, so modern ES modules and TypeScript types work out of the box.',
      },
      {
        question: 'Do I need a tsconfig.json file?',
        answer: 'No. Paste your TypeScript snippet and click Run immediately.',
      },
    ],
    relatedLanguages: ['javascript', 'java', 'csharp'],
    relatedVisualizers: ['arrays', 'trees', 'sorting'],
  },
  {
    id: 'php',
    name: 'PHP',
    shortName: 'PHP',
    slug: 'online-php-compiler',
    monacoLanguage: 'php',
    extension: '.php',
    filename: 'index.php',
    runtimeLabel: 'PHP 8.5',
    onlineCompilerId: 'php-8.5',
    executionMode: 'server',
    supportsStdin: true,
    accentColor: '#6366f1',
    badgeBg: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20',
    tagline: 'Modern server-side scripting with PHP 8.5.',
    defaultCode: `<?php

$languages = ["C", "Python", "PHP", "SQL"];
echo "Hello from PHP " . PHP_VERSION . "!\\n";
echo "Count: " . count($languages) . "\\n";
echo "List: " . implode(", ", $languages) . "\\n";
`,
    sampleStdin: '',
    metaTitle: 'Online PHP Compiler — Run PHP 8.5 Code Free | RunCode',
    metaDescription:
      'Execute PHP 8.5 scripts online directly in your browser. Free PHP sandbox with stdin support, array helpers, error reporting, and zero Apache/XAMPP setup.',
    h1: 'Online PHP Compiler',
    intro:
      'Run PHP 8.5 scripts right in your browser without setting up XAMPP, MAMP, or a local web server. Ideal for testing string functions, associative arrays, OOP classes, and backend snippets.',
    useCases: [
      'Testing associative arrays, array_map, and array_filter pipelines',
      'Practicing modern PHP 8+ features (enums, match, typed properties)',
      'Debugging regex patterns and JSON encoding/decoding',
      'Learning server-side programming without installing Apache/PHP',
    ],
    syntaxGuide: [
      { label: 'Opening tag', code: '<?php', note: 'Start PHP scripts with <?php.' },
      { label: 'Associative array', code: '$user = ["name" => "Ada", "age" => 28];', note: 'Use => for key-value pairs.' },
      { label: 'Match expression', code: '$label = match($code) { 200 => "OK", default => "Other" };', note: 'Strict comparison replacement for switch.' },
      { label: 'String concat', code: 'echo "Hi, " . $name . "\\n";', note: 'PHP uses . (dot) for concatenation.' },
    ],
    commonErrors: [
      {
        error: 'syntax error, unexpected token',
        cause: 'Missing semicolon, unmatched brace, or forgetting the leading $ on a variable.',
        fix: 'Check every variable starts with $ and every statement ends with ;.',
      },
      {
        error: 'Undefined array key',
        cause: 'Reading a key that does not exist in an associative array.',
        fix: 'Use null coalescing ($arr["key"] ?? "default") or array_key_exists().',
      },
    ],
    faqs: [
      {
        question: 'Which PHP version does RunCode run?',
        answer: 'RunCode runs PHP 8.5 CLI in an isolated sandbox.',
      },
      {
        question: 'Do I need the <?php tag?',
        answer: 'Yes. Start your script with <?php so PHP parses the code instead of echoing it as raw text.',
      },
    ],
    relatedLanguages: ['javascript', 'python', 'sql'],
    relatedVisualizers: ['arrays', 'searching', 'stack'],
  },
  {
    id: 'sql',
    name: 'SQL',
    shortName: 'SQL',
    slug: 'online-sql-compiler',
    monacoLanguage: 'sql',
    extension: '.sql',
    filename: 'query.sql',
    runtimeLabel: 'SQLite 3 (Local WASM)',
    onlineCompilerId: null,
    executionMode: 'browser_sql',
    supportsStdin: false,
    accentColor: '#10b981',
    badgeBg: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20',
    tagline: 'Instant in-browser SQLite 3 sandbox — runs 100% locally.',
    defaultCode: `-- Sample tables preloaded: students, employees, orders
-- Runs 100% locally in your browser using SQLite 3 (WASM)!

SELECT
  department,
  COUNT(*) AS headcount,
  ROUND(AVG(salary), 0) AS avg_salary
FROM employees
GROUP BY department
ORDER BY avg_salary DESC;

SELECT s.name, o.product, o.amount
FROM orders o
JOIN students s ON s.id = o.student_id
ORDER BY o.amount DESC;
`,
    sampleStdin: '',
    metaTitle: 'Online SQL Compiler & Editor — Free SQLite 3 Sandbox | RunCode',
    metaDescription:
      'Practice SQL queries online with zero latency. Free in-browser SQLite 3 WASM sandbox preloaded with sample tables for SELECT, JOIN, GROUP BY, and CTEs.',
    h1: 'Online SQL Compiler',
    intro:
      'Run SQL queries instantly inside your browser using SQLite 3 compiled to WebAssembly (sql.js). Preloaded with realistic practice tables (students, employees, orders) so you can test JOINs, GROUP BY, CTEs, and window functions with zero server delay and complete privacy.',
    useCases: [
      'Practicing SQL interview questions (JOIN, GROUP BY, HAVING, subqueries)',
      'Testing CREATE TABLE, INSERT, UPDATE, and DELETE safely in memory',
      'Learning relational schema design and window functions',
      'Instant offline-friendly SQL querying with no backend latency',
    ],
    syntaxGuide: [
      { label: 'Basic SELECT', code: 'SELECT name, salary FROM employees WHERE salary > 70000;', note: 'Filter rows with WHERE.' },
      { label: 'INNER JOIN', code: 'SELECT s.name, o.product FROM students s JOIN orders o ON s.id = o.student_id;', note: 'Combine related tables on keys.' },
      { label: 'Aggregation', code: 'SELECT department, COUNT(*) FROM employees GROUP BY department;', note: 'Use HAVING to filter groups.' },
      { label: 'Inspect schema', code: "SELECT name FROM sqlite_master WHERE type = 'table';", note: 'Lists all available tables.' },
    ],
    commonErrors: [
      {
        error: 'no such table',
        cause: 'Table name misspelled or not yet created in the current database.',
        fix: 'Use preloaded tables (students, employees, orders) or create your table first with CREATE TABLE.',
      },
      {
        error: 'ambiguous column name',
        cause: 'Two joined tables share a column name (like id or name) without a table alias.',
        fix: 'Prefix the column with its table alias (e.g., s.id or o.id).',
      },
      {
        error: 'syntax error near ...',
        cause: 'Missing comma between columns, extra comma before FROM, or MySQL/Postgres-only syntax.',
        fix: 'Remember this sandbox uses SQLite 3 syntax (e.g., LIMIT instead of TOP).',
      },
    ],
    faqs: [
      {
        question: 'Which SQL dialect does RunCode use?',
        answer: 'RunCode runs SQLite 3 locally in your browser via WebAssembly (sql.js). Standard SQL, CTEs, and window functions are fully supported.',
      },
      {
        question: 'Does my SQL query get sent to a server?',
        answer: 'No. Everything executes locally inside your browser memory, making it instant, private, and safe to reset at any time.',
      },
      {
        question: 'Which sample tables are included?',
        answer: 'Three tables are preloaded automatically: students, employees, and orders. Click Reset Database anytime to restore the original rows.',
      },
    ],
    relatedLanguages: ['python', 'php', 'javascript'],
    relatedVisualizers: ['arrays', 'trees', 'searching'],
  },
];
