import { PrismaClient } from '../src/generated/client/client';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';
import * as bcrypt from 'bcryptjs';

const databaseUrl = process.env.DATABASE_URL || 'file:./dev.db';
const adapter = new PrismaBetterSqlite3({
  url: databaseUrl,
});
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('Seeding database...');

  // Clean existing data
  await prisma.progress.deleteMany({});
  await prisma.quiz.deleteMany({});
  await prisma.lesson.deleteMany({});
  await prisma.path.deleteMany({});
  await prisma.user.deleteMany({});

  // Hash passwords
  const salt = await bcrypt.genSalt(10);
  const hashedPasswordStudent = await bcrypt.hash('student123', salt);
  const hashedPasswordAdmin = await bcrypt.hash('admin123', salt);

  // Create Users
  const student = await prisma.user.create({
    data: {
      email: 'student@edu.com',
      name: 'Jane Student',
      password: hashedPasswordStudent,
      xp: 320,
      level: 2,
      role: 'USER',
    },
  });

  const admin = await prisma.user.create({
    data: {
      email: 'admin@edu.com',
      name: 'Alex Admin',
      password: hashedPasswordAdmin,
      xp: 1500,
      level: 10,
      role: 'ADMIN',
    },
  });

  // Create standard user leaderboard entries
  const usersToSeed = [
    { name: 'Dev Prodigy', email: 'prodigy@edu.com', xp: 2450, level: 12 },
    { name: 'Alice Coder', email: 'alice@edu.com', xp: 1890, level: 9 },
    { name: 'Binary Wizard', email: 'wizard@edu.com', xp: 1250, level: 6 },
    { name: 'StackOverflow Fan', email: 'fan@edu.com', xp: 750, level: 4 },
    { name: 'Code Noob', email: 'noob@edu.com', xp: 90, level: 1 },
  ];

  for (const u of usersToSeed) {
    const pw = await bcrypt.hash('password123', salt);
    await prisma.user.create({
      data: {
        email: u.email,
        name: u.name,
        password: pw,
        xp: u.xp,
        level: u.level,
        role: 'USER',
      },
    });
  }

  // Define Paths
  const beginnerPath = await prisma.path.create({
    data: {
      title: 'Beginner Path',
      slug: 'beginner',
      description: 'Master the absolute fundamentals of computer programming. Build a rock-solid base with variables, control flow, functions, and lexical scope.',
      order: 1,
    },
  });

  const intermediatePath = await prisma.path.create({
    data: {
      title: 'Intermediate Path',
      slug: 'intermediate',
      description: 'Bridge the gap to software engineering. Understand computational efficiency with Big O notation, deep-dive into OOP, and master core data structures.',
      order: 2,
    },
  });

  const advancedPath = await prisma.path.create({
    data: {
      title: 'Advanced Path',
      slug: 'advanced',
      description: 'Conquer complex computer science engineering. Master low-level memory pointers, multi-threaded concurrency, and deep algorithmic recursion.',
      order: 3,
    },
  });

  // ----------------------------------------------------
  // BEGINNER LESSONS
  // ----------------------------------------------------
  const b1 = await prisma.lesson.create({
    data: {
      pathId: beginnerPath.id,
      title: 'Variables & Memory Allocation',
      slug: 'variables-and-memory',
      description: 'Explore how computers allocate space on the Stack and the Heap when you declare variables.',
      difficulty: 'Beginner',
      order: 1,
      xpReward: 50,
      content: `## What is a Variable?
At its core, a **variable** is NOT just a box holding a value. It is a user-friendly label mapped to a specific **memory address** in your computer's RAM. When you run \`let age = 25\`, the operating system reserves a small slot of memory and notes down that "age" refers to that address.

---

## The Stack vs. The Heap
To write high-performance programs, you must understand how computer memory is organized into two primary regions: **The Stack** and **The Heap**.

### 1. The Stack: Fast, Fixed-Size, Structured
The Stack is a "Last In, First Out" (LIFO) structure managed directly by the CPU.
* **What goes here:** Primitive data types (integers, booleans, floating points, individual characters) and memory pointers.
* **Speed:** Extremely fast! The CPU simply shifts the "Stack Pointer" register up or down.
* **Size:** Small and fixed limit (often a few megabytes per thread). Exceeding it results in a \`Stack Overflow\` error.
* **Lifespan:** Automatically cleaned up as soon as the function that declared them returns.

### 2. The Heap: Flexible, Dynamic, Large
The Heap is a large, unstructured pool of memory used for variables whose sizes can change dynamically at runtime.
* **What goes here:** Complex structures (Objects, Arrays, Class instances, Hash Maps, Strings).
* **Speed:** Slower than the Stack. The operating system must search for a free slot large enough to fit the data and allocate a reference pointer.
* **Size:** Huge, bounded only by the physical RAM of the computer.
* **Lifespan:** Managed by a **Garbage Collector** (like in JavaScript/Go) or manually freed by the programmer (like in C/C++).

---

## Visualizing Stack & Heap Reference Allocation
Let's see what happens in memory when you declare this JavaScript code:
\`\`\`javascript
let x = 42;
let user = { name: "Bob", age: 30 };
\`\`\`
1. **\`x\`**: Since \`42\` is a primitive integer, the variable name \`x\` is bound directly to a Stack slot containing the binary representation of \`42\`.
2. **\`user\`**: Since \`user\` is an Object, a dynamic block of space is allocated in the **Heap** to hold \`{ name: "Bob", age: 30 }\`. The **Stack** only stores a memory address (e.g., \`0x7ffe\`) that *points* to that location in the Heap!

If you then declare:
\`\`\`javascript
let admin = user;
admin.age = 31;
\`\`\`
Both \`user\` and \`admin\` point to the **exact same Heap memory address**! Changing \`admin.age\` to \`31\` will immediately reflect in \`user.age\` as well, because you are modifying the shared object in the Heap!`,
    },
  });

  await prisma.quiz.createMany({
    data: [
      {
        lessonId: b1.id,
        question: 'Which of the following is stored directly on the Stack rather than the Heap?',
        options: JSON.stringify([
          'A dynamically sized list of numbers',
          'A basic primitive boolean value (true/false)',
          'An instance of a custom User class',
          'A multi-field key-value dictionary object',
        ]),
        correctAnswer: 1,
        explanation: 'Primitive types like booleans, integers, and characters have fixed sizes and are stored directly on the Stack. Objects, arrays, and classes are stored on the Heap, with their reference pointers stored on the Stack.',
      },
      {
        lessonId: b1.id,
        question: 'If "let a = { val: 5 }" and "let b = a", what happens when you modify "b.val = 10"?',
        options: JSON.stringify([
          '"a.val" remains 5, because b is a deep independent copy of a.',
          '"a.val" becomes 10, because both pointers a and b reference the exact same object in the Heap.',
          'An execution crash occurs, as objects in heap memory are read-only.',
          '"a" is automatically deleted from memory by the garbage collector.',
        ]),
        correctAnswer: 1,
        explanation: 'In JavaScript and similar languages, assigning an object to another variable copies the memory reference (pointer) from the stack, not the actual object content in the Heap. Thus, both variables point to the same object, and modifying one affects the other.',
      },
    ],
  });

  const b2 = await prisma.lesson.create({
    data: {
      pathId: beginnerPath.id,
      title: 'Control Flow & Conditionals',
      slug: 'control-flow',
      description: 'Learn how conditional branches and loops direct the path of computer execution.',
      difficulty: 'Beginner',
      order: 2,
      xpReward: 50,
      content: `## Directing the CPU: Control Flow
Computers execute code sequentially, line-by-line, from top to bottom. However, code would be useless if it couldn't make decisions. **Control Flow** is the mechanism by which we alter this linear execution path using conditionals and loops.

---

## 1. Conditionals: Making Decisions
Conditionals assess **Boolean expressions** (statements that evaluate to either \`true\` or \`false\`) to determine which block of code to run.

### The If / Else Structure
Think of an \`if/else\` block as a fork in the road:
\`\`\`javascript
let temperature = 32;

if (temperature > 30) {
  console.log("Wear sunglasses and stay hydrated."); // Branch A
} else if (temperature > 15) {
  console.log("Perfect weather for a walk.");        // Branch B
} else {
  console.log("Put on a warm jacket.");             // Branch C
}
\`\`\`
The CPU evaluates the expressions in order. The *moment* one evaluates to \`true\`, it executes that specific branch's instructions and **skips all subsequent branches** in that block.

---

## 2. Loops: Automating Repetitive Tasks
Loops instruct the CPU to repeat a block of code until a specific condition is met.

### The Danger of the Infinite Loop
For a loop to terminate, it must have a **terminating condition** that will eventually evaluate to \`false\`. Without it, you get an **infinite loop**, which locks up a thread, causing high CPU usage and browser hangs.

\`\`\`javascript
// DANGER: Infinite loop
while (true) {
  // This will lock your browser!
}
\`\`\`

### A Proper Loop Lifecycle
Every healthy loop contains three primary components:
1. **Initialization:** Set up a counter (e.g. \`let i = 0\`).
2. **Evaluation:** Check the conditional guard before each iteration (e.g. \`i < 5\`).
3. **Update:** Modify the counter to move closer to termination (e.g. \`i++\`).

\`\`\`javascript
for (let i = 0; i < 5; i++) {
  console.log("Iteration number: " + i);
}
\`\`\`
The loop executes precisely 5 times (where \`i\` takes values 0, 1, 2, 3, and 4) and terminates when \`i\` becomes 5.`,
    },
  });

  await prisma.quiz.createMany({
    data: [
      {
        lessonId: b2.id,
        question: 'What is the absolute core requirement to prevent a loop from executing infinitely?',
        options: JSON.stringify([
          'The loop must be written inside an async function.',
          'The loop must use a "for" keyword instead of a "while" keyword.',
          'The body of the loop must modify state so that the loop condition eventually becomes false.',
          'The browser must have at least 8GB of RAM available.',
        ]),
        correctAnswer: 2,
        explanation: 'A loop evaluates its condition before (or after) every iteration. If the state never changes to make that conditional expression false, the loop will run forever, locking up the CPU thread.',
      },
    ],
  });

  const b3 = await prisma.lesson.create({
    data: {
      pathId: beginnerPath.id,
      title: 'Functions & Lexical Scope',
      slug: 'functions-and-scope',
      description: 'Understand reusable blocks of code, parameters passing, and variable scopes.',
      difficulty: 'Beginner',
      order: 3,
      xpReward: 50,
      content: `## Reusability and Abstraction
In programming, we follow the **DRY (Don't Repeat Yourself)** principle. If you find yourself writing the exact same code twice, you should abstract it into a **Function**.

A function is a packaged block of code designed to perform a specific calculation or action. It acts as a black box: it accepts inputs (**arguments**), processes them, and returns an output (**return value**).

---

## Function Parameters: Pass-by-Value vs. Pass-by-Reference
How do arguments get passed into functions? The behavior differs dramatically depending on the data type:

### 1. Pass-by-Value (Primitives)
When you pass a primitive variable (like a number) into a function, the computer creates a **copy** of the variable's value and passes that copy into the function.
\`\`\`javascript
function addOne(num) {
  num = num + 1;
}
let score = 10;
addOne(score);
console.log(score); // Prints 10! The original score was NOT modified.
\`\`\`

### 2. Pass-by-Reference (Objects & Arrays)
When you pass an object or array, the computer passes a copy of the **reference pointer** to the heap. Because they point to the exact same object, modifying fields inside the function **will affect the original object**!
\`\`\`javascript
function completeUser(u) {
  u.isVerified = true;
}
let student = { name: "John", isVerified: false };
completeUser(student);
console.log(student.isVerified); // Prints true! The object was modified.
\`\`\`

---

## Lexical Scope & Closures
**Scope** refers to the visibility and lifetime of variables in your code.
* **Global Scope:** Variables declared outside any function are accessible anywhere.
* **Local/Function Scope:** Variables declared *inside* a function are only accessible within that function.
* **Lexical Scope:** Nested functions have access to variables declared in their outer (parent) scopes.

### What is a Closure?
A **closure** is a powerful feature where a nested function "remembers" its lexical parent scope variables even after the parent function has finished executing!

\`\`\`javascript
function createCounter() {
  let count = 0; // Private outer scope variable
  return function() {
    count++; // Closure access to 'count'
    return count;
  };
}

const increment = createCounter();
console.log(increment()); // 1
console.log(increment()); // 2
\`\`\`
The variable \`count\` is protected from external modifications. It can only be changed by calling the returned nested function!`,
    },
  });

  await prisma.quiz.createMany({
    data: [
      {
        lessonId: b3.id,
        question: 'What is a closure in computer science?',
        options: JSON.stringify([
          'A tool used to close the connection to a database.',
          'An outer function that terminates the execution of all inner processes.',
          'An inner function that retains access to variables from its outer lexical scope even after the outer function has returned.',
          'A syntax error caused by forgetting a closing curly brace "}".',
        ]),
        correctAnswer: 2,
        explanation: 'A closure is created when an inner function is defined inside an outer function, maintaining a reference link back to the variables of the enclosing environment even if the outer function completes execution.',
      },
    ],
  });

  // ----------------------------------------------------
  // INTERMEDIATE LESSONS
  // ----------------------------------------------------
  const i1 = await prisma.lesson.create({
    data: {
      pathId: intermediatePath.id,
      title: 'Understanding Algorithms & Big O Notation',
      slug: 'big-o-notation',
      description: 'Analyze time and space complexity to write highly efficient software code.',
      difficulty: 'Intermediate',
      order: 1,
      xpReward: 60,
      content: `## Computational Efficiency
An **algorithm** is simply a step-by-step set of instructions to solve a problem. But how do we measure if one algorithm is "better" than another?
Comparing their raw running time in seconds is inaccurate, because a fast supercomputer will run bad code faster than a slow phone can run optimal code.

To solve this, computer scientists use **Big O Notation**. Big O measures how the execution time (or memory space) of an algorithm scales as the size of the input (represented by **N**) grows toward infinity.

---

## Common Big O Complexity Classes

Let's explore the most frequent efficiency profiles from fastest to slowest:

### 1. Constant Time: $O(1)$
The runtime is completely independent of the input size. It takes the same time to process 1 item or 1 billion items.
* **Example:** Checking if an array is empty, accessing an item in an array by its index, or checking a key in a hash table.
\`\`\`javascript
function getFirstElement(arr) {
  return arr[0]; // Always 1 CPU operation
}
\`\`\`

### 2. Logarithmic Time: $O(\\log N)$
The runtime grows logarithmically with the input size. Each step of the algorithm cuts the remaining work in half!
* **Example:** Binary Search in a sorted array.
* **Visual Scaling:** Searching an item in 1,024 elements takes only 10 operations!

### 3. Linear Time: $O(N)$
The execution time scales in direct proportion to the size of the input. If the input triples, the time taken triples.
* **Example:** Finding the maximum number in an unsorted array or counting items.
\`\`\`javascript
function searchUnsortedArray(arr, target) {
  for (let val of arr) {
    if (val === target) return true;
  }
  return false;
}
\`\`\`

### 4. Quadratic Time: $O(N^2)$
The runtime scales quadratically. This occurs when you have nested loops iterating over the same input.
* **Example:** Bubble Sort, Selection Sort, or finding duplicates by comparing every pair.
\`\`\`javascript
function printAllPairs(arr) {
  for (let i = 0; i < arr.length; i++) {
    for (let j = 0; j < arr.length; j++) {
      console.log(arr[i], arr[j]);
    }
  }
}
\`\`\`
* **Warning:** If $N = 10,000$, an $O(N)$ algorithm runs 10,000 operations, whereas an $O(N^2)$ algorithm runs **100,000,000 operations**! Avoid nested loops on large data sets!`,
    },
  });

  await prisma.quiz.createMany({
    data: [
      {
        lessonId: i1.id,
        question: 'Which algorithmic complexity represents the most efficient performance scaling for large datasets?',
        options: JSON.stringify([
          'O(N²)',
          'O(N)',
          'O(log N)',
          'O(2^N)',
        ]),
        correctAnswer: 2,
        explanation: 'O(log N) is highly efficient. As N grows, the rate of increase in operations slows down dramatically because the problem size is halved at each step (e.g., Binary Search).',
      },
      {
        lessonId: i1.id,
        question: 'What is the Big O runtime complexity of a loop nested inside another loop, both iterating from 0 to N?',
        options: JSON.stringify([
          'O(N)',
          'O(1)',
          'O(log N)',
          'O(N²)',
        ]),
        correctAnswer: 3,
        explanation: 'A nested loop where both loops scale with N will execute the inner operations N * N times, resulting in a quadratic complexity class of O(N²).',
      },
    ],
  });

  const i2 = await prisma.lesson.create({
    data: {
      pathId: intermediatePath.id,
      title: 'Object-Oriented Programming (OOP) Deep Dive',
      slug: 'oop-principles',
      description: 'Model real-world objects using the four cornerstone pillars of OOP.',
      difficulty: 'Intermediate',
      order: 2,
      xpReward: 60,
      content: `## Real-world Modeling
**Object-Oriented Programming (OOP)** is a paradigm that structures programs by grouping related variables and functions into containers called **Objects**. An object is an instance of a blueprint called a **Class**.

OOP is anchored on **Four Key Pillars**:

---

## The Four Pillars of OOP

### 1. Encapsulation: Hiding State
Encapsulation is the bundling of data (properties) and methods (functions) inside a class, while restricting direct access to the internal state.
* **Why it matters:** Prevents external code from accidentally corrupting an object's variables.
* **How it's done:** Declare properties as \`private\` and expose safe, controlled \`public\` methods like getters and setters to interact with them.
\`\`\`typescript
class BankAccount {
  private balance: number = 0; // Private state

  public deposit(amount: number) {
    if (amount > 0) this.balance += amount; // Protected update
  }
}
\`\`\`

### 2. Abstraction: Simple Interfaces
Abstraction hiding complex implementation details and showing only the essential features of an object.
* **Real-world analogy:** You press the accelerator pedal to drive a car. You do not need to understand combustion engines or fuel injection under the hood!
* **How it's done:** Expose simple public methods, while keeping support methods private.

### 3. Inheritance: Reusability
Inheritance allows a new class (**Child**) to inherit the properties and methods of an existing class (**Parent**).
* **Why it matters:** Eliminates redundant duplicate code.
* **Example:** A \`Dog\` class and a \`Cat\` class can both inherit from an \`Animal\` parent class, gaining shared attributes like \`age\` and methods like \`sleep()\`.

### 4. Polymorphism: "Many Forms"
Polymorphism allows different classes to respond to the **same method signature** in their own unique ways.
* **Example:** If both \`Dog\` and \`Cat\` inherit from \`Animal\`, they can override the generic \`speak()\` method. A \`Dog\` object bark, while a \`Cat\` object meows, using the exact same call signature!`,
    },
  });

  await prisma.quiz.createMany({
    data: [
      {
        lessonId: i2.id,
        question: 'Which OOP pillar is demonstrated when a "CheckingAccount" and "SavingsAccount" override a parent "calculateInterest" method in their own unique ways?',
        options: JSON.stringify([
          'Encapsulation',
          'Polymorphism',
          'Inheritance',
          'Abstraction',
        ]),
        correctAnswer: 1,
        explanation: 'Polymorphism allows subclasses of a parent class to provide their own distinct implementations for a shared method name, allowing uniform treatment of different object types.',
      },
    ],
  });

  const i3 = await prisma.lesson.create({
    data: {
      pathId: intermediatePath.id,
      title: 'Core Data Structures: Arrays, Lists & Tables',
      slug: 'data-structures-base',
      description: 'Understand how computers organize and store data under the hood.',
      difficulty: 'Intermediate',
      order: 3,
      xpReward: 60,
      content: `## Data Structures: Organizing Memory
A **Data Structure** is a specialized format for organizing, storing, and manipulating data in a computer's memory. Choosing the wrong data structure can make your code grind to a halt.

Let's examine three of the most essential data structures used in modern software:

---

## 1. Arrays: Contiguous Memory Blocks
An Array is a collection of elements stored in **contiguous** (sequential, back-to-back) memory addresses.
* **Address Calculation:** Because memory is contiguous, calculating the address of element index $i$ is basic math: $\\text{Address} = \\text{Start} + (i \\times \\text{ElementSize})$.
* **Pros:** Instantly access any element in constant time ($O(1)$) if you know its index!
* **Cons:** Inserting or deleting elements in the middle requires shifting all subsequent elements in memory, which is slow ($O(N)$). Also, scaling dynamic arrays requires allocating a completely new, larger block of contiguous RAM and copying over the old elements.

---

## 2. Linked Lists: Connected Nodes
Unlike arrays, a Linked List does not store elements in contiguous memory. Instead, each element is a separate **Node** containing two components: the data value and a **pointer address link** to the next node in the list.
* **Pros:** Easy to insert or delete elements in constant time ($O(1)$) by simply updating the pointer links. No copying or shifting required!
* **Cons:** Random access is slow ($O(N)$). To find the 100th element, you cannot calculate its address; you must start at the "Head" node and walk step-by-step through 99 reference links!

---

## 3. Hash Tables: Key-Value Speed
A Hash Table (or Hash Map) is a structure that maps key strings to values using a mathematical **Hash Function**.
* **How it works:** The hash function accepts a key string (e.g. \`"usernameBob"\`) and maps it to a specific integer index in an underlying array.
* **Speed:** Insertion, deletion, and lookup all execute in lightning-fast constant time ($O(1)$) on average!
* **Hash Collisions:** Occasionally, two different keys hash to the exact same index. High-performance hash maps resolve this using linked-list chains or probing algorithms.`,
    },
  });

  await prisma.quiz.createMany({
    data: [
      {
        lessonId: i3.id,
        question: 'Why is accessing an arbitrary index inside a standard Array faster than traversing a Linked List?',
        options: JSON.stringify([
          'Array values are compressed using specialized zip algorithms.',
          'Arrays are stored in contiguous memory, allowing constant-time O(1) mathematical calculation of any element\'s memory address.',
          'Linked Lists are deprecated and run on slower legacy browser threads.',
          'Arrays reside on the CPU cache whereas linked lists are always cached to the local SSD.',
        ]),
        correctAnswer: 1,
        explanation: 'Because array elements are stored contiguously, the computer can instantly jump to any element index by calculating its address mathematically, whereas a Linked List must be traversed step-by-step from the head.',
      },
    ],
  });

  // ----------------------------------------------------
  // ADVANCED LESSONS
  // ----------------------------------------------------
  const a1 = await prisma.lesson.create({
    data: {
      pathId: advancedPath.id,
      title: 'The Magic of Recursion',
      slug: 'recursion-deep-dive',
      description: 'Master the technique of functions calling themselves and winding up the call stack.',
      difficulty: 'Advanced',
      order: 1,
      xpReward: 80,
      content: `## Thinking Recursively
In computer science, **Recursion** is a programming technique where a function solves a problem by **calling itself** with a smaller sub-problem. 

Every recursive function is split into two mandatory parts:
1. **The Base Case:** The simplest, smallest form of the problem that can be solved instantly *without* another recursive call. This acts as the anchor that terminates the recursion.
2. **The Recursive Step:** The core logic where the function breaks the problem down and calls itself to solve the smaller chunk.

---

## The Call Stack & Call Frames
When a function is called, the runtime pushes a **Call Frame** onto the thread's **Call Stack**. This frame holds the function's arguments, local variables, and return address.

In recursion, each recursive call adds a *new* frame to the stack. If your base case is missing or incorrect, the stack will grow until it runs out of memory, causing the feared **Stack Overflow** crash.

---

## Code Example: Tracing Factorial
Let's analyze the classic Factorial function: $N! = N \\times (N-1) \\times (N-2) \\dots$
\`\`\`javascript
function factorial(n) {
  if (n <= 1) return 1;        // Base Case
  return n * factorial(n - 1); // Recursive Step
}
\`\`\`

If we execute \`factorial(3)\`, watch how the Call Stack winds and unwinds:

### Phase 1: Winding (Pushing calls)
1. \`factorial(3)\` begins. Since $3 > 1$, it triggers \`3 * factorial(2)\`. It waits.
2. \`factorial(2)\` begins. Since $2 > 1$, it triggers \`2 * factorial(1)\`. It waits.
3. \`factorial(1)\` begins. Since $1 \\le 1$, the Base Case fires! It returns \`1\`.

### Phase 2: Unwinding (Resolving returns)
4. \`factorial(2)\` resumes, receives \`1\` from \`factorial(1)\`, computes \`2 * 1 = 2\`, and returns \`2\`.
5. \`factorial(3)\` resumes, receives \`2\` from \`factorial(2)\`, computes \`3 * 2 = 6\`, and returns \`6\` as the final answer!`,
    },
  });

  await prisma.quiz.createMany({
    data: [
      {
        lessonId: a1.id,
        question: 'What immediate system error occurs if a recursive function is triggered without a valid base case?',
        options: JSON.stringify([
          'Memory leak, draining system storage space.',
          'Database injection attack.',
          'Stack Overflow crash, due to exceeding the stack memory size limit with infinite recursive call frames.',
          'The function executes once and silently returns undefined.',
        ]),
        correctAnswer: 2,
        explanation: 'Each recursive call adds a frame to the Call Stack. Without a base case to halt the cycle, the recursion winds infinitely until it exceeds the memory ceiling, causing a Stack Overflow.',
      },
    ],
  });

  const a2 = await prisma.lesson.create({
    data: {
      pathId: advancedPath.id,
      title: 'Concurrency vs. Parallelism',
      slug: 'concurrency-vs-parallelism',
      description: 'Differentiate single-threaded event loops, multi-threading, and concurrent paradigms.',
      difficulty: 'Advanced',
      order: 2,
      xpReward: 80,
      content: `## De-jargoning Concurrency
Many developers use the terms "Concurrency" and "Parallelism" interchangeably, but they are radically different concepts.

Computer scientist Rob Pike famously defined them:
> **"Concurrency is about structure. Parallelism is about execution."**

---

## 1. Concurrency: Dealing with lots of things
Concurrency is the composition of independently executing processes. It is the ability to *structure* a program to handle multiple tasks at the same time.
* **Mental Model:** A single chef juggling cooking multiple dishes. The chef alternates between chopping onions, stirring sauce, and checking the oven. Only *one* action happens at any given millisecond, but overall progress is made concurrently on all dishes!
* **Implementation:** JavaScript's **Event Loop** is a single-threaded concurrent system. It handles asynchronous operations (like network requests) by delegating them to the browser APIs and picking up the callbacks when ready.

---

## 2. Parallelism: Doing lots of things
Parallelism is the simultaneous execution of multiple processes. This requires **multiple physical CPU cores**.
* **Mental Model:** Multiple chefs working in a kitchen, each dedicated to cooking one specific dish at the same time.
* **Implementation:** Multi-threaded languages like C++, Java, or Rust spawn operating system threads that run in parallel across CPU cores.

---

## Pitfalls of Multi-threading
While parallelism speeds up heavy computations, sharing state across multiple parallel threads introduces complex bugs:

### 1. Race Conditions
Occurs when two threads read and write to the same memory location simultaneously. If thread A and B read a bank balance of $100 and both deposit $50 at the same instant, the final balance might incorrectly be written as $150 instead of $200!

### 2. Deadlocks
Occurs when thread A holds resource 1 and waits for resource 2, while thread B holds resource 2 and waits for resource 1. Both threads freeze indefinitely, waiting for the other to let go. We resolve these issues using synchronization primitives like **Mutexes (Mutual Exclusion)** and **Locks**.`,
    },
  });

  await prisma.quiz.createMany({
    data: [
      {
        lessonId: a2.id,
        question: 'Which of the following describes Concurrency correctly compared to Parallelism?',
        options: JSON.stringify([
          'Concurrency requires multiple CPU cores to exist, while Parallelism only needs one.',
          'Concurrency is about structuring a program to handle multiple tasks concurrently (like an event loop), whereas Parallelism executes tasks physically at the same instant on multiple CPU cores.',
          'Concurrency is slower and has been completely phased out in modern languages.',
          'Concurrency only applies to backend database queries.',
        ]),
        correctAnswer: 1,
        explanation: 'Concurrency refers to the logical layout of a program to handle overlapping tasks by switching execution focus (often on a single thread). Parallelism is a hardware-driven execution where tasks physically run at the same instant on multiple cores.',
      },
    ],
  });

  const a3 = await prisma.lesson.create({
    data: {
      pathId: advancedPath.id,
      title: 'Pointers & Low-level Memory',
      slug: 'pointers-memory-management',
      description: 'Understand direct memory addresses, pointers, and automated vs manual garbage collection.',
      difficulty: 'Advanced',
      order: 3,
      xpReward: 80,
      content: `## Under the Hood: Pointers
In high-level languages like JavaScript or Python, memory is abstracted away. In low-level languages like C, C++, or Go, we have direct access to computer memory using **Pointers**.

Every variable in a running program has a physical address in the RAM (represented in hexadecimal, e.g., \`0x7ffd\`). A **Pointer** is simply a special variable that *stores the memory address* of another variable as its value.

\`\`\`c
int x = 42;
int* p = &x; // 'p' is a pointer storing the address of 'x'
\`\`\`
* **The Reference Operator (\`&\`):** Retrieves the memory address of a variable.
* **The Dereference Operator (\`*\`):** Accesses the value stored at the address a pointer is pointing to. Changing \`*p = 100\` will immediately modify \`x\` to 100!

---

## Memory Allocation: Manual vs. Automatic

Programs must request memory to store variables. How that memory is freed is a fundamental architecture decision:

### 1. Manual Memory Management (C, C++)
The programmer is fully responsible for allocating heap memory (\`malloc\`) and releasing it (\`free\`) when it is no longer needed.
* **Pros:** Unmatched, highly deterministic performance. Zero garbage collector pauses.
* **Cons:** Prone to bugs. Forgetting to free memory leads to **Memory Leaks**. Freeing memory twice leads to **Double Free crashes**. Accessing memory after it was freed leads to **Dangling Pointer security vulnerabilities**.

### 2. Automated Garbage Collection (JavaScript, Java, Go)
The language runtime has a built-in background process called the **Garbage Collector (GC)** that automatically finds heap allocations that are no longer referenced in code and reclaims their memory.
* **Pros:** Highly secure and convenient for developers.
* **Cons:** Performance cost. Periodic "Stop-the-World" pauses occur when the GC halts code execution to clean up memory, which can cause lag spikes.`,
    },
  });

  await prisma.quiz.createMany({
    data: [
      {
        lessonId: a3.id,
        question: 'What is a pointer in programming?',
        options: JSON.stringify([
          'A UI graphic representing the mouse cursor.',
          'An index representing an element in an array.',
          'A special variable that stores the physical memory address of another variable.',
          'A link inside HTML code pointing to an external website.',
        ]),
        correctAnswer: 2,
        explanation: 'A pointer is a variable whose value is the hexadecimal memory address of another variable in RAM, allowing direct read/write manipulation of that memory location.',
      },
    ],
  });

  console.log('Database seeded successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
