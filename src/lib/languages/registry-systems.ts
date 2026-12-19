import type { LanguageConfig } from '@/types/compiler';

export const SYSTEMS_LANGUAGES: LanguageConfig[] = [
  {
    id: 'c',
    name: 'C',
    shortName: 'C',
    slug: 'online-c-compiler',
    monacoLanguage: 'c',
    extension: '.c',
    filename: 'main.c',
    runtimeLabel: 'GCC 15',
    onlineCompilerId: 'gcc-15',
    executionMode: 'server',
    supportsStdin: true,
    accentColor: '#3b82f6',
    badgeBg: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
    tagline: 'Fast, low-level systems programming with GCC 15.',
    defaultCode: `#include <stdio.h>

int main(void) {
    char name[64];
    if (scanf("%63s", name) == 1) {
        printf("Hello, %s! Welcome to RunCode.\\n", name);
    } else {
        printf("Hello, World! Welcome to RunCode.\\n");
    }

    int sum = 0;
    for (int i = 1; i <= 5; i++) {
        sum += i;
    }
    printf("Sum of 1..5 = %d\\n", sum);
    return 0;
}
`,
    sampleStdin: 'Developer',
    metaTitle: 'Online C Compiler — Write, Compile & Run C Code Free | RunCode',
    metaDescription:
      'Run C code online in your browser with GCC 15. Free online C compiler with stdin support, fast execution, error diagnostics, and no installation required.',
    h1: 'Online C Compiler',
    intro:
      'Write, compile, and execute standard C programs directly inside your browser using GCC 15. Ideal for college lab assignments, data structures, pointer practice, and competitive programming — no local MinGW or GCC setup needed.',
    useCases: [
      'Operating systems, kernels, and embedded firmware fundamentals',
      'University coursework in pointers, structs, and manual memory management',
      'Data structures and algorithms practice with predictable performance',
      'Testing quick math, bit-manipulation, and file-format logic',
    ],
    syntaxGuide: [
      { label: 'Print output', code: 'printf("Value: %d\\n", x);', note: 'Include <stdio.h> for printf and scanf.' },
      { label: 'Read input', code: 'scanf("%d", &n);', note: 'Pass the address (&) for scalar variables.' },
      { label: 'For loop', code: 'for (int i = 0; i < n; i++) { }', note: 'C99+ supports declaring loop counters inline.' },
      { label: 'Function', code: 'int add(int a, int b) { return a + b; }', note: 'Declare prototypes before main if defined below.' },
    ],
    commonErrors: [
      {
        error: 'expected ";" before ...',
        cause: 'Missing semicolon at the end of the previous statement.',
        fix: 'Check the line directly above the reported line number for a missing ";".',
      },
      {
        error: 'implicit declaration of function',
        cause: 'Calling a standard library or helper function without including its header or prototype.',
        fix: 'Add #include <stdio.h>, <stdlib.h>, <string.h>, or <math.h> at the top of main.c.',
      },
      {
        error: 'Segmentation fault (SIGSEGV)',
        cause: 'Dereferencing a NULL/uninitialized pointer or writing past array bounds.',
        fix: 'Validate array indices (0 to n - 1) and initialize pointers before use.',
      },
    ],
    faqs: [
      {
        question: 'Which C compiler does RunCode use?',
        answer: 'RunCode targets GCC 15 in an isolated server sandbox with standard input support and safe execution limits.',
      },
      {
        question: 'Can I provide custom input to scanf()?',
        answer: 'Yes. Enter all input lines in the Input (stdin) panel before clicking Run.',
      },
      {
        question: 'Is my C code saved automatically?',
        answer: 'Yes. Your code is stored locally in your browser via localStorage so refreshing the page does not erase your work.',
      },
    ],
    relatedLanguages: ['cpp', 'rust', 'go'],
    relatedVisualizers: ['arrays', 'linked-list', 'stack'],
  },
  {
    id: 'cpp',
    name: 'C++',
    shortName: 'C++',
    slug: 'online-cpp-compiler',
    monacoLanguage: 'cpp',
    extension: '.cpp',
    filename: 'main.cpp',
    runtimeLabel: 'G++ 15 (C++20)',
    onlineCompilerId: 'g++-15-cpp20',
    executionMode: 'server',
    supportsStdin: true,
    accentColor: '#6366f1',
    badgeBg: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20',
    tagline: 'Modern C++20 with STL support powered by G++ 15.',
    defaultCode: `#include <iostream>
#include <vector>
#include <numeric>
#include <string>

int main() {
    std::string name;
    if (!(std::cin >> name)) name = "World";

    std::vector<int> nums = {3, 1, 4, 1, 5, 9};
    int total = std::accumulate(nums.begin(), nums.end(), 0);

    std::cout << "Hello, " << name << "!\\n";
    std::cout << "Sum of vector = " << total << "\\n";
    return 0;
}
`,
    sampleStdin: 'Coder',
    metaTitle: 'Online C++ Compiler (C++20) — Run C++ Code Free | RunCode',
    metaDescription:
      'Compile and run C++20 code online with G++ 15 and full STL support. Free online C++ compiler with stdin, fast error feedback, and local auto-save.',
    h1: 'Online C++ Compiler',
    intro:
      'Write, compile, and run modern C++20 programs online with G++ 15 and the Standard Template Library (STL). Built for competitive programming, DSA interviews, and rapid prototyping without installing bulky toolchains.',
    useCases: [
      'Competitive programming and coding interview preparation with STL',
      'Object-oriented design, templates, and RAII resource management',
      'High-performance simulations, games, and graphics algorithms',
      'Testing modern C++20 features like ranges, concepts, and std::format',
    ],
    syntaxGuide: [
      { label: 'Fast I/O', code: 'std::ios::sync_with_stdio(false); std::cin.tie(nullptr);', note: 'Speeds up cin/cout for large competitive inputs.' },
      { label: 'Dynamic array', code: 'std::vector<int> v = {1, 2, 3}; v.push_back(4);', note: 'Include <vector>.' },
      { label: 'Range loop', code: 'for (int x : v) std::cout << x << " ";', note: 'Use const auto& for non-primitive types.' },
      { label: 'Sorting', code: 'std::sort(v.begin(), v.end());', note: 'Include <algorithm>.' },
    ],
    commonErrors: [
      {
        error: "'vector' was not declared in this scope",
        cause: 'Missing header or missing std:: namespace prefix.',
        fix: 'Add #include <vector> and write std::vector (or using namespace std; for small scripts).',
      },
      {
        error: 'no matching function for call to sort',
        cause: 'Missing <algorithm> or passing incompatible iterators/comparator.',
        fix: 'Include <algorithm> and pass random-access iterators (begin/end).',
      },
      {
        error: 'Time Limit Exceeded',
        cause: 'Infinite loop or an O(n^2) algorithm on large input.',
        fix: 'Check loop termination conditions and consider faster algorithms or containers.',
      },
    ],
    faqs: [
      {
        question: 'Does this online C++ compiler support C++20 and STL?',
        answer: 'Yes. It runs G++ 15 configured for C++20 with standard containers like vector, map, unordered_map, set, and algorithms.',
      },
      {
        question: 'Can I test competitive programming inputs?',
        answer: 'Yes. Paste your full test case into the Input (stdin) panel and press Ctrl+Enter (or Cmd+Enter) to run.',
      },
      {
        question: 'Is registration required?',
        answer: 'No. RunCode works completely free without creating an account.',
      },
    ],
    relatedLanguages: ['c', 'rust', 'java'],
    relatedVisualizers: ['sorting', 'searching', 'trees'],
  },
  {
    id: 'java',
    name: 'Java',
    shortName: 'Java',
    slug: 'online-java-compiler',
    monacoLanguage: 'java',
    extension: '.java',
    filename: 'Main.java',
    runtimeLabel: 'OpenJDK 25',
    onlineCompilerId: 'openjdk-25',
    executionMode: 'server',
    supportsStdin: true,
    accentColor: '#ea580c',
    badgeBg: 'bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20',
    tagline: 'Compile and execute Java programs on OpenJDK 25.',
    defaultCode: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String name = sc.hasNext() ? sc.next() : "World";
        System.out.println("Hello, " + name + " from Java!");

        int[] nums = {2, 4, 6, 8, 10};
        int sum = 0;
        for (int n : nums) {
            sum += n;
        }
        System.out.println("Sum = " + sum);
        sc.close();
    }
}
`,
    sampleStdin: 'Developer',
    metaTitle: 'Online Java Compiler — Run Java Code Free (OpenJDK 25) | RunCode',
    metaDescription:
      'Write, compile, and run Java code online with OpenJDK 25. Free browser-based Java compiler with Scanner stdin support, instant output, and no JDK install.',
    h1: 'Online Java Compiler',
    intro:
      'Compile and run Java programs right inside your browser with OpenJDK 25. Practice object-oriented programming, Collections, Streams, and interview problems without configuring PATH or installing heavy IDEs.',
    useCases: [
      'Learning object-oriented programming (classes, interfaces, inheritance)',
      'Backend engineering practice with Java Collections and Streams API',
      'AP Computer Science and university DSA coursework',
      'Quickly testing regex, string parsing, and date/time logic',
    ],
    syntaxGuide: [
      { label: 'Print line', code: 'System.out.println("Hello");', note: 'Entry point lives inside public class Main.' },
      { label: 'Read input', code: 'Scanner sc = new Scanner(System.in); int n = sc.nextInt();', note: 'Import java.util.Scanner.' },
      { label: 'Dynamic list', code: 'List<String> list = new ArrayList<>();', note: 'Import java.util.*.' },
      { label: 'Enhanced for', code: 'for (int x : arr) { sum += x; }', note: 'Clean iteration over arrays and collections.' },
    ],
    commonErrors: [
      {
        error: 'class Foo is public, should be declared in a file named Foo.java',
        cause: 'Public class name does not match the expected entry class Main.',
        fix: 'Keep the entry class named public class Main (or drop the public modifier on helper classes).',
      },
      {
        error: 'NullPointerException',
        cause: 'Calling a method or reading a field on a null object reference.',
        fix: 'Check for null before dereferencing or initialize collections and fields in constructors.',
      },
      {
        error: 'NoSuchElementException',
        cause: 'Calling sc.next() or sc.nextInt() when stdin has no more tokens.',
        fix: 'Provide matching input in the Input panel or guard reads with sc.hasNext().',
      },
    ],
    faqs: [
      {
        question: 'What should I name my main class?',
        answer: 'Use public class Main with public static void main(String[] args) as your entry point.',
      },
      {
        question: 'Which Java version is supported?',
        answer: 'RunCode targets OpenJDK 25, supporting modern Java syntax including records, switch expressions, and pattern matching.',
      },
      {
        question: 'Can I share my Java snippet with classmates?',
        answer: 'Yes. Click Share to copy a URL containing your compressed code directly in the link hash — no server storage required.',
      },
    ],
    relatedLanguages: ['csharp', 'cpp', 'python'],
    relatedVisualizers: ['linked-list', 'trees', 'sorting'],
  },
  {
    id: 'go',
    name: 'Go',
    shortName: 'Go',
    slug: 'online-go-compiler',
    monacoLanguage: 'go',
    extension: '.go',
    filename: 'main.go',
    runtimeLabel: 'Go 1.26',
    onlineCompilerId: 'go-1.26',
    executionMode: 'server',
    supportsStdin: true,
    accentColor: '#06b6d4',
    badgeBg: 'bg-cyan-500/10 text-cyan-700 dark:text-cyan-400 border-cyan-500/20',
    tagline: 'Simple, concurrent cloud-native programming with Go 1.26.',
    defaultCode: `package main

import "fmt"

func sum(nums []int) int {
	total := 0
	for _, n := range nums {
		total += n
	}
	return total
}

func main() {
	nums := []int{10, 20, 30, 40}
	fmt.Println("Hello from Go on RunCode!")
	fmt.Printf("Sum = %d\\n", sum(nums))
}
`,
    sampleStdin: '',
    metaTitle: 'Online Go Compiler — Run Golang Code Free (Go 1.26) | RunCode',
    metaDescription:
      'Run Go (Golang) programs online with Go 1.26. Free browser-based Go compiler with fast execution, slices, goroutines, and no local installation.',
    h1: 'Online Go Compiler',
    intro:
      'Write and execute Go (Golang) code directly in your browser using Go 1.26. Experiment with slices, maps, structs, interfaces, and goroutines in a fast, zero-setup sandbox.',
    useCases: [
      'Cloud-native APIs, microservices, and CLI tooling practice',
      'Learning concurrency with goroutines and channels',
      'Fast compiled algorithms with simple, readable syntax',
      'Testing JSON encoding, string manipulation, and structs',
    ],
    syntaxGuide: [
      { label: 'Short var', code: 'x := 42', note: 'Declares and infers type inside functions.' },
      { label: 'Slice', code: 'nums := []int{1, 2, 3}; nums = append(nums, 4)', note: 'Dynamic view over an underlying array.' },
      { label: 'Range loop', code: 'for i, v := range nums { fmt.Println(i, v) }', note: 'Use _ to discard unused index or value.' },
      { label: 'Multiple returns', code: 'func div(a, b int) (int, error) { ... }', note: 'Idiomatic Go error handling.' },
    ],
    commonErrors: [
      {
        error: 'imported and not used / declared and not used',
        cause: 'Go treats unused imports and local variables as compile errors.',
        fix: 'Remove unused imports/variables or assign discarded values to _.',
      },
      {
        error: 'missing return at end of function',
        cause: 'A function with a return type can exit without returning a value.',
        fix: 'Ensure every execution path ends with a return statement.',
      },
      {
        error: 'unexpected newline, expecting { after if/for',
        cause: 'Opening brace placed on the next line instead of the same line.',
        fix: 'Keep the opening { on the same line as func, if, and for.',
      },
    ],
    faqs: [
      {
        question: 'Can I run goroutines in this Go playground?',
        answer: 'Yes. Goroutines and channels work normally — use sync.WaitGroup or channels so main waits before exiting.',
      },
      {
        question: 'Which Go version does RunCode target?',
        answer: 'RunCode targets Go 1.26.',
      },
    ],
    relatedLanguages: ['rust', 'c', 'python'],
    relatedVisualizers: ['queue', 'arrays', 'searching'],
  },
  {
    id: 'rust',
    name: 'Rust',
    shortName: 'Rust',
    slug: 'online-rust-compiler',
    monacoLanguage: 'rust',
    extension: '.rs',
    filename: 'main.rs',
    runtimeLabel: 'Rust 1.93',
    onlineCompilerId: 'rust-1.93',
    executionMode: 'server',
    supportsStdin: true,
    accentColor: '#f97316',
    badgeBg: 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20',
    tagline: 'Memory-safe systems programming powered by Rust 1.93.',
    defaultCode: `fn main() {
    let numbers = vec![1, 2, 3, 4, 5];
    let sum: i32 = numbers.iter().sum();

    println!("Hello from Rust on RunCode!");
    println!("Sum of {:?} = {}", numbers, sum);
}
`,
    sampleStdin: '',
    metaTitle: 'Online Rust Compiler — Write & Run Rust Code Free | RunCode',
    metaDescription:
      'Compile and run Rust code online with Rust 1.93. Practice ownership, borrowing, pattern matching, and iterators in your browser with no rustup install.',
    h1: 'Online Rust Compiler',
    intro:
      'Test and learn Rust directly in the browser using Rust 1.93. Explore ownership, borrowing, traits, Result/Option error handling, and zero-cost iterators without installing rustup locally.',
    useCases: [
      'Learning ownership, lifetimes, and borrow-checker rules',
      'Memory-safe systems and WebAssembly programming',
      'Safe concurrency and fearless refactoring with strong types',
      'Practicing pattern matching and functional iterator pipelines',
    ],
    syntaxGuide: [
      { label: 'Immutable vs mutable', code: 'let x = 5; let mut y = 10;', note: 'Bindings are immutable by default.' },
      { label: 'Printing', code: 'println!("x = {}, dbg = {:?}", x, vec);', note: 'Use {:?} for Debug formatting.' },
      { label: 'Match', code: 'match opt { Some(v) => v, None => 0 }', note: 'Exhaustive pattern matching.' },
      { label: 'Vector', code: 'let mut v = vec![1, 2, 3]; v.push(4);', note: 'Heap-allocated growable array.' },
    ],
    commonErrors: [
      {
        error: 'cannot borrow as mutable',
        cause: 'Trying to mutate a variable that was declared without mut.',
        fix: 'Change let x = ... to let mut x = ... where mutation is intended.',
      },
      {
        error: 'borrow of moved value',
        cause: 'Value ownership moved into a function or new binding before reuse.',
        fix: 'Pass a reference (&value) instead of moving, or clone() when appropriate.',
      },
      {
        error: 'mismatched types',
        cause: 'Implicit conversions are not allowed (e.g., i32 vs usize or &str vs String).',
        fix: 'Convert explicitly with as, .to_string(), or .into().',
      },
    ],
    faqs: [
      {
        question: 'Which Rust version is supported?',
        answer: 'RunCode uses Rust 1.93 in an isolated sandbox.',
      },
      {
        question: 'Can I use external crates from crates.io?',
        answer: 'For security and speed, sandboxed execution runs without external network access, so use Rust’s rich standard library (std).',
      },
    ],
    relatedLanguages: ['c', 'cpp', 'go'],
    relatedVisualizers: ['stack', 'arrays', 'recursion'],
  },
  {
    id: 'csharp',
    name: 'C#',
    shortName: 'C#',
    slug: 'online-csharp-compiler',
    monacoLanguage: 'csharp',
    extension: '.cs',
    filename: 'Program.cs',
    runtimeLabel: '.NET 10',
    onlineCompilerId: 'dotnet-csharp-10',
    executionMode: 'server',
    supportsStdin: true,
    accentColor: '#8b5cf6',
    badgeBg: 'bg-violet-500/10 text-violet-600 dark:text-violet-400 border-violet-500/20',
    tagline: 'Modern object-oriented programming on .NET 10.',
    defaultCode: `using System;
using System.Linq;

class Program
{
    static void Main()
    {
        int[] nums = { 5, 10, 15, 20 };
        Console.WriteLine("Hello from C# on RunCode!");
        Console.WriteLine($"Sum = {nums.Sum()}, Avg = {nums.Average()}");
    }
}
`,
    sampleStdin: '',
    metaTitle: 'Online C# Compiler — Run .NET C# Code Free | RunCode',
    metaDescription:
      'Write, compile, and run C# code online with .NET 10. Free browser-based C# compiler supporting LINQ, OOP, generics, and stdin with zero setup.',
    h1: 'Online C# Compiler',
    intro:
      'Compile and run C# code in your browser using .NET 10. Practice LINQ queries, classes, generics, records, and interview problems without installing Visual Studio or the .NET SDK.',
    useCases: [
      'Game development scripting fundamentals (Unity-style C#)',
      'Backend web APIs and enterprise architecture on .NET',
      'Testing LINQ expressions, generics, and pattern matching',
      'University object-oriented programming exercises',
    ],
    syntaxGuide: [
      { label: 'Interpolated string', code: 'Console.WriteLine($"Total: {sum}");', note: 'Prefix strings with $ to embed expressions.' },
      { label: 'List', code: 'var list = new List<int> { 1, 2, 3 };', note: 'Include using System.Collections.Generic;' },
      { label: 'LINQ filter', code: 'var evens = nums.Where(n => n % 2 == 0).ToList();', note: 'Include using System.Linq;' },
      { label: 'Read line', code: 'string? line = Console.ReadLine();', note: 'Returns null when stdin reaches EOF.' },
    ],
    commonErrors: [
      {
        error: "The name 'List' could not be found",
        cause: 'Missing namespace import for generic collections.',
        fix: 'Add using System.Collections.Generic; at the top of Program.cs.',
      },
      {
        error: 'NullReferenceException',
        cause: 'Calling a member on a null reference.',
        fix: 'Use null-conditional (?.) or null-coalescing (??) checks.',
      },
    ],
    faqs: [
      {
        question: 'Does RunCode support LINQ and modern C# features?',
        answer: 'Yes. It targets .NET 10 with System.Linq, generics, records, and string interpolation.',
      },
      {
        question: 'Do I need Visual Studio to run C#?',
        answer: 'No. Everything compiles and executes inside our secure sandbox from any browser.',
      },
    ],
    relatedLanguages: ['java', 'typescript', 'cpp'],
    relatedVisualizers: ['arrays', 'sorting', 'trees'],
  },
];
