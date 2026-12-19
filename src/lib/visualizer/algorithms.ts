export interface SortStep {
  array: number[];
  comparing: number[];
  swapped: number[];
  sorted: number[];
  explanation: string;
  vars: Record<string, string | number>;
}

export type SortAlgorithm = 'bubble' | 'selection' | 'insertion';

export function generateSortSteps(input: number[], algorithm: SortAlgorithm): SortStep[] {
  const arr = [...input];
  const steps: SortStep[] = [
    {
      array: [...arr],
      comparing: [],
      swapped: [],
      sorted: [],
      explanation: `Initial array: [${arr.join(', ')}]. Ready to run ${algorithm} sort.`,
      vars: { n: arr.length, algorithm },
    },
  ];

  if (algorithm === 'bubble') {
    const sorted: number[] = [];
    for (let i = 0; i < arr.length; i++) {
      let anySwap = false;
      for (let j = 0; j < arr.length - i - 1; j++) {
        steps.push({
          array: [...arr],
          comparing: [j, j + 1],
          swapped: [],
          sorted: [...sorted],
          explanation: `Compare arr[${j}] (${arr[j]}) and arr[${j + 1}] (${arr[j + 1]}).`,
          vars: { i, j, 'arr[j]': arr[j], 'arr[j+1]': arr[j + 1] },
        });
        if (arr[j] > arr[j + 1]) {
          [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
          anySwap = true;
          steps.push({
            array: [...arr],
            comparing: [],
            swapped: [j, j + 1],
            sorted: [...sorted],
            explanation: `Swapped index ${j} and ${j + 1} because ${arr[j + 1]} > ${arr[j]}.`,
            vars: { i, j, swapped: `${arr[j]} ↔ ${arr[j + 1]}` },
          });
        }
      }
      sorted.push(arr.length - i - 1);
      if (!anySwap) {
        for (let k = 0; k < arr.length - i - 1; k++) sorted.push(k);
        break;
      }
    }
    steps.push({
      array: [...arr],
      comparing: [],
      swapped: [],
      sorted: arr.map((_, idx) => idx),
      explanation: `Array is fully sorted: [${arr.join(', ')}].`,
      vars: { status: 'Sorted' },
    });
    return steps;
  }

  if (algorithm === 'selection') {
    const sorted: number[] = [];
    for (let i = 0; i < arr.length; i++) {
      let minIdx = i;
      for (let j = i + 1; j < arr.length; j++) {
        steps.push({
          array: [...arr],
          comparing: [minIdx, j],
          swapped: [],
          sorted: [...sorted],
          explanation: `Check if arr[${j}] (${arr[j]}) < current min arr[${minIdx}] (${arr[minIdx]}).`,
          vars: { i, j, minIdx, minVal: arr[minIdx] },
        });
        if (arr[j] < arr[minIdx]) {
          minIdx = j;
        }
      }
      if (minIdx !== i) {
        [arr[i], arr[minIdx]] = [arr[minIdx], arr[i]];
        steps.push({
          array: [...arr],
          comparing: [],
          swapped: [i, minIdx],
          sorted: [...sorted],
          explanation: `Place minimum ${arr[i]} at position ${i} by swapping with index ${minIdx}.`,
          vars: { i, minIdx, placed: arr[i] },
        });
      }
      sorted.push(i);
    }
    steps.push({
      array: [...arr],
      comparing: [],
      swapped: [],
      sorted: arr.map((_, idx) => idx),
      explanation: `Array is fully sorted: [${arr.join(', ')}].`,
      vars: { status: 'Sorted' },
    });
    return steps;
  }

  // Insertion sort
  for (let i = 1; i < arr.length; i++) {
    const key = arr[i];
    let j = i - 1;
    steps.push({
      array: [...arr],
      comparing: [i],
      swapped: [],
      sorted: Array.from({ length: i }, (_, idx) => idx),
      explanation: `Select key = arr[${i}] (${key}) to insert into sorted left portion.`,
      vars: { i, key, j },
    });
    while (j >= 0 && arr[j] > key) {
      arr[j + 1] = arr[j];
      steps.push({
        array: [...arr],
        comparing: [j],
        swapped: [j, j + 1],
        sorted: Array.from({ length: i }, (_, idx) => idx),
        explanation: `Shift arr[${j}] (${arr[j]}) right to index ${j + 1}.`,
        vars: { i, j, key },
      });
      j--;
    }
    arr[j + 1] = key;
    steps.push({
      array: [...arr],
      comparing: [],
      swapped: [j + 1],
      sorted: Array.from({ length: i + 1 }, (_, idx) => idx),
      explanation: `Inserted key = ${key} at index ${j + 1}.`,
      vars: { i, insertedAt: j + 1, key },
    });
  }
  steps.push({
    array: [...arr],
    comparing: [],
    swapped: [],
    sorted: arr.map((_, idx) => idx),
    explanation: `Array is fully sorted: [${arr.join(', ')}].`,
    vars: { status: 'Sorted' },
  });
  return steps;
}

export interface SearchStep {
  array: number[];
  active: number | null;
  low?: number;
  high?: number;
  eliminated: number[];
  foundIndex: number | null;
  explanation: string;
  vars: Record<string, string | number>;
}

export type SearchAlgorithm = 'linear' | 'binary';

export function generateSearchSteps(
  input: number[],
  target: number,
  algorithm: SearchAlgorithm,
): SearchStep[] {
  const arr = algorithm === 'binary' ? [...input].sort((a, b) => a - b) : [...input];
  const steps: SearchStep[] = [
    {
      array: [...arr],
      active: null,
      eliminated: [],
      foundIndex: null,
      explanation:
        algorithm === 'binary'
          ? `Sorted array for binary search: [${arr.join(', ')}]. Target = ${target}.`
          : `Starting linear search for target = ${target}.`,
      vars: { target, n: arr.length },
    },
  ];

  if (algorithm === 'linear') {
    const eliminated: number[] = [];
    for (let i = 0; i < arr.length; i++) {
      if (arr[i] === target) {
        steps.push({
          array: [...arr],
          active: i,
          eliminated: [...eliminated],
          foundIndex: i,
          explanation: `Found target ${target} at index ${i}!`,
          vars: { i, 'arr[i]': arr[i], target, status: 'Found' },
        });
        return steps;
      }
      steps.push({
        array: [...arr],
        active: i,
        eliminated: [...eliminated],
        foundIndex: null,
        explanation: `arr[${i}] (${arr[i]}) != ${target}. Move to next index.`,
        vars: { i, 'arr[i]': arr[i], target },
      });
      eliminated.push(i);
    }
    steps.push({
      array: [...arr],
      active: null,
      eliminated: arr.map((_, idx) => idx),
      foundIndex: null,
      explanation: `Target ${target} was not found in the array.`,
      vars: { target, status: 'Not Found' },
    });
    return steps;
  }

  let low = 0;
  let high = arr.length - 1;
  const eliminated = new Set<number>();

  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    if (arr[mid] === target) {
      steps.push({
        array: [...arr],
        active: mid,
        low,
        high,
        eliminated: Array.from(eliminated),
        foundIndex: mid,
        explanation: `arr[${mid}] equals target ${target}! Found at index ${mid}.`,
        vars: { low, mid, high, 'arr[mid]': arr[mid], target },
      });
      return steps;
    }

    if (arr[mid] < target) {
      steps.push({
        array: [...arr],
        active: mid,
        low,
        high,
        eliminated: Array.from(eliminated),
        foundIndex: null,
        explanation: `arr[${mid}] (${arr[mid]}) < ${target}, so discard left half [${low}..${mid}].`,
        vars: { low, mid, high, 'arr[mid]': arr[mid], target },
      });
      for (let i = low; i <= mid; i++) eliminated.add(i);
      low = mid + 1;
    } else {
      steps.push({
        array: [...arr],
        active: mid,
        low,
        high,
        eliminated: Array.from(eliminated),
        foundIndex: null,
        explanation: `arr[${mid}] (${arr[mid]}) > ${target}, so discard right half [${mid}..${high}].`,
        vars: { low, mid, high, 'arr[mid]': arr[mid], target },
      });
      for (let i = mid; i <= high; i++) eliminated.add(i);
      high = mid - 1;
    }
  }

  steps.push({
    array: [...arr],
    active: null,
    eliminated: Array.from(eliminated),
    foundIndex: null,
    explanation: `Search range empty (low > high). Target ${target} not found.`,
    vars: { low, high, target, status: 'Not Found' },
  });
  return steps;
}

export interface RecursionFrame {
  id: number;
  label: string;
  arg: number;
  returnValue?: number;
}

export interface RecursionStep {
  stack: RecursionFrame[];
  explanation: string;
  vars: Record<string, string | number>;
}

export function generateFactorialSteps(n: number): RecursionStep[] {
  const safeN = Math.max(0, Math.min(7, Math.floor(n)));
  const steps: RecursionStep[] = [];
  const stack: RecursionFrame[] = [];
  let nextId = 1;

  function recurse(k: number): number {
    const frame: RecursionFrame = { id: nextId++, label: `fact(${k})`, arg: k };
    stack.push(frame);
    steps.push({
      stack: stack.map((f) => ({ ...f })),
      explanation: `Call fact(${k}) — pushed onto call stack.`,
      vars: { current: `fact(${k})`, depth: stack.length },
    });

    if (k <= 1) {
      frame.returnValue = 1;
      steps.push({
        stack: stack.map((f) => ({ ...f })),
        explanation: `Base case reached: fact(${k}) returns 1.`,
        vars: { current: `fact(${k})`, returns: 1, depth: stack.length },
      });
      stack.pop();
      return 1;
    }

    const sub = recurse(k - 1);
    const result = k * sub;
    frame.returnValue = result;
    steps.push({
      stack: stack.map((f) => ({ ...f })),
      explanation: `Unwind fact(${k}): ${k} × ${sub} = ${result}.`,
      vars: { current: `fact(${k})`, sub, returns: result, depth: stack.length },
    });
    stack.pop();
    return result;
  }

  const final = recurse(safeN);
  steps.push({
    stack: [],
    explanation: `Call stack empty. Final result: fact(${safeN}) = ${final}.`,
    vars: { result: final, depth: 0 },
  });
  return steps;
}
