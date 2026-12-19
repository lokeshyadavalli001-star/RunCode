import type { SupportedLanguage } from '@/types/compiler';

export interface VisualizerSample {
  id: string;
  label: string;
  language: SupportedLanguage;
  code: string;
  stdin?: string;
}

export const VISUALIZER_SAMPLES: VisualizerSample[] = [
  {
    id: 'js-linked-list',
    label: 'Linked List (JS)',
    language: 'javascript',
    code: `let head = null;

function prepend(value) {
  let node = { data: value, next: head };
  head = node;
}

prepend(20);
prepend(10);
prepend(5);

let current = head;
let output = [];
while (current !== null) {
  output.push(current.data);
  current = current.next;
}
console.log(output.join(" -> ") + " -> null");
`,
  },
  {
    id: 'js-loop-sum',
    label: 'Loop & Sum (JS)',
    language: 'javascript',
    code: `let nums = [3, 7, 2, 9, 4];
let total = 0;

for (let i = 0; i < nums.length; i++) {
  let value = nums[i];
  total = total + value;
  console.log("Step " + i + ": total = " + total);
}

console.log("Final sum:", total);
`,
  },
  {
    id: 'js-bubble-sort',
    label: 'Bubble Sort (JS)',
    language: 'javascript',
    code: `let arr = [5, 2, 8, 1, 4];

for (let i = 0; i < arr.length; i++) {
  for (let j = 0; j < arr.length - i - 1; j++) {
    if (arr[j] > arr[j + 1]) {
      let temp = arr[j];
      arr[j] = arr[j + 1];
      arr[j + 1] = temp;
    }
  }
}

console.log("Sorted:", arr);
`,
  },
  {
    id: 'py-linked-list',
    label: 'Linked List (Python)',
    language: 'python',
    code: `class Node:
    def __init__(self, data):
        self.data = data
        self.next = None

class LinkedList:
    def __init__(self):
        self.head = None

    def prepend(self, data):
        new_node = Node(data)
        new_node.next = self.head
        self.head = new_node

    def display(self):
        items = []
        current = self.head
        while current:
            items.append(str(current.data))
            current = current.next
        print(" -> ".join(items) + " -> None")

ll = LinkedList()
ll.prepend(20)
ll.prepend(10)
ll.prepend(5)
ll.display()
`,
  },
  {
    id: 'py-recursion',
    label: 'Recursion Factorial (Python)',
    language: 'python',
    code: `def factorial(n):
    if n <= 1:
        return 1
    sub = factorial(n - 1)
    result = n * sub
    return result

ans = factorial(4)
print("4! =", ans)
`,
  },
  {
    id: 'py-loop-dict',
    label: 'Word Frequency Dict (Python)',
    language: 'python',
    code: `words = ["code", "run", "code", "viz", "run", "code"]
counts = {}

for word in words:
    if word in counts:
        counts[word] = counts[word] + 1
    else:
        counts[word] = 1

print("Counts:", counts)
`,
  },
];

export function getSamplesForLanguage(language: SupportedLanguage): VisualizerSample[] {
  const exact = VISUALIZER_SAMPLES.filter((s) => s.language === language);
  return exact.length > 0 ? exact : VISUALIZER_SAMPLES.slice(0, 3);
}
