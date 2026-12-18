require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Course = require('../models/Course');
const Quiz = require('../models/Quiz');
const QuizAttempt = require('../models/QuizAttempt');
const ActivityLog = require('../models/ActivityLog');
const seedData = async () => {
  if (
    process.env.NODE_ENV === 'production' ||
    process.env.ALLOW_DESTRUCTIVE_SEED !== 'true'
  ) {
    throw new Error(
      'Seeding blocked. Enable it only for a local demo database.'
    );
  }

  await connectDB();

  console.log('Clearing existing Quizify collections...');
  await Promise.all([
    User.deleteMany({}),
    Course.deleteMany({}),
    Quiz.deleteMany({}),
    QuizAttempt.deleteMany({}),
    ActivityLog.deleteMany({}),
  ]);

  const admin = await User.create({
    name: 'Dr. Kavita Rao',
    email: 'admin@quizify.edu',
    password: 'password123',
    role: 'admin',
    institution: 'Quizify Academic Administration',
    avatarColor: '#3b185f',
  });

  const host1 = await User.create({
    name: 'Prof. Aarav Sharma',
    email: 'host@quizify.edu',
    password: 'password123',
    role: 'host',
    institution: 'Department of Computer Science',
    avatarColor: '#6d28d9',
  });

  const courses = await Course.create([
    {
      title: 'Java',
      slug: 'java',
      description:
        'Master object-oriented programming, JVM internals, collections, exception handling, and multithreading in Java.',
      iconKey: 'java',
      accentColor: '#ea580c',
      createdBy: admin._id,
      levels: [
        { name: 'Beginner', summary: 'JVM basics, data types, loops, methods, and arrays.' },
        { name: 'Intermediate', summary: 'Classes, inheritance, polymorphism, interfaces, and Collections.' },
        { name: 'Advanced', summary: 'Generics, Streams API, concurrency, and JVM memory model.' },
      ],
      topics: [
        {
          title: 'Java Basics & JVM Architecture',
          level: 'Beginner',
          order: 1,
          summary: 'Understand how Java compiles to bytecode and runs across platforms.',
          chapters: [
            { title: 'JDK, JRE & Bytecode Execution', contentSummary: 'Compilation pipeline from .java to .class', durationMinutes: 15 },
            { title: 'Primitive Types, Operators & Control Flow', contentSummary: 'Data types, conditionals, and loops', durationMinutes: 20 },
          ],
        },
        {
          title: 'Object-Oriented Programming in Java',
          level: 'Intermediate',
          order: 2,
          summary: 'Design modular software with classes, inheritance, and polymorphism.',
          chapters: [
            { title: 'Classes, Constructors & Encapsulation', contentSummary: 'Access modifiers and state protection', durationMinutes: 25 },
            { title: 'Interfaces, Abstract Classes & Collections', contentSummary: 'List, Set, Map, and polymorphism', durationMinutes: 30 },
          ],
        },
        {
          title: 'Streams, Lambdas & Multithreading',
          level: 'Advanced',
          order: 3,
          summary: 'Write functional pipelines and thread-safe concurrent Java applications.',
          chapters: [
            { title: 'Functional Interfaces & Stream Pipelines', contentSummary: 'map, filter, collect, and Optional', durationMinutes: 25 },
            { title: 'Threads, Executors & Synchronization', contentSummary: 'Concurrent execution and thread pools', durationMinutes: 35 },
          ],
        },
      ],
    },
    {
      title: 'Python',
      slug: 'python',
      description:
        'Learn expressive Python programming from core syntax and data structures to decorators, generators, and async patterns.',
      iconKey: 'python',
      accentColor: '#2563eb',
      createdBy: admin._id,
      levels: [
        { name: 'Beginner', summary: 'Variables, lists, tuples, dictionaries, and functions.' },
        { name: 'Intermediate', summary: 'Comprehensions, file I/O, modules, OOP, and exceptions.' },
        { name: 'Advanced', summary: 'Decorators, generators, context managers, and asyncio.' },
      ],
      topics: [
        {
          title: 'Python Core Syntax & Built-in Containers',
          level: 'Beginner',
          order: 1,
          summary: 'Master dynamic typing, slicing, lists, tuples, sets, and dicts.',
          chapters: [
            { title: 'Variables, Strings & Slicing', contentSummary: 'Pythonic indexing and string methods', durationMinutes: 15 },
            { title: 'Lists, Tuples, Sets & Dictionaries', contentSummary: 'Mutable vs immutable collections', durationMinutes: 25 },
          ],
        },
        {
          title: 'Functions, Modules & Pythonic OOP',
          level: 'Intermediate',
          order: 2,
          summary: 'Write clean reusable functions, comprehensions, and classes.',
          chapters: [
            { title: 'List & Dict Comprehensions', contentSummary: 'Concise transformations and filtering', durationMinutes: 20 },
            { title: 'Classes, Dunder Methods & Exceptions', contentSummary: '__init__, __repr__, and try/except', durationMinutes: 25 },
          ],
        },
        {
          title: 'Generators, Decorators & Async Python',
          level: 'Advanced',
          order: 3,
          summary: 'Harness lazy evaluation, meta-programming, and concurrent I/O.',
          chapters: [
            { title: 'Yield Generators & Iterators', contentSummary: 'Memory-efficient streaming sequences', durationMinutes: 25 },
            { title: 'Function Decorators & Context Managers', contentSummary: '@wraps and with-statement protocol', durationMinutes: 30 },
          ],
        },
      ],
    },
    {
      title: 'C',
      slug: 'c',
      description:
        'Build rock-solid systems programming foundations with pointers, memory allocation, structs, and low-level file handling in C.',
      iconKey: 'c',
      accentColor: '#0284c7',
      createdBy: admin._id,
      levels: [
        { name: 'Beginner', summary: 'Compilation, variables, loops, functions, and arrays.' },
        { name: 'Intermediate', summary: 'Pointers, strings, structs, and dynamic memory allocation.' },
        { name: 'Advanced', summary: 'Function pointers, bit manipulation, and memory safety.' },
      ],
      topics: [
        {
          title: 'C Fundamentals & Memory Layout',
          level: 'Beginner',
          order: 1,
          summary: 'Understand gcc compilation, headers, printf/scanf, and static arrays.',
          chapters: [
            { title: 'Preprocessor Directives & Compilation Steps', contentSummary: '#include, #define, and linking', durationMinutes: 15 },
            { title: 'Arrays, Loops & Functions', contentSummary: 'Pass-by-value semantics in C', durationMinutes: 20 },
          ],
        },
        {
          title: 'Pointers, Strings & Dynamic Memory',
          level: 'Intermediate',
          order: 2,
          summary: 'Navigate addresses, pointer arithmetic, and heap allocation.',
          chapters: [
            { title: 'Pointer Basics & Dereferencing', contentSummary: '& address-of and * indirection', durationMinutes: 25 },
            { title: 'malloc, calloc, realloc & free', contentSummary: 'Managing heap memory without leaks', durationMinutes: 30 },
          ],
        },
        {
          title: 'Structs, Unions & Bitwise Operations',
          level: 'Advanced',
          order: 3,
          summary: 'Model binary layouts, bit flags, and function-pointer callbacks.',
          chapters: [
            { title: 'Structs, typedef & Memory Alignment', contentSummary: 'Padding and structured records', durationMinutes: 25 },
            { title: 'Bitwise Operators & Function Pointers', contentSummary: 'Low-level flags and callbacks', durationMinutes: 30 },
          ],
        },
      ],
    },
    {
      title: 'C++',
      slug: 'cpp',
      description:
        'Master modern C++ (C++17/20), object-oriented design, templates, RAII smart pointers, and the Standard Template Library (STL).',
      iconKey: 'cpp',
      accentColor: '#7c3aed',
      createdBy: admin._id,
      levels: [
        { name: 'Beginner', summary: 'I/O streams, references, functions, and basic classes.' },
        { name: 'Intermediate', summary: 'STL containers, iterators, inheritance, and virtual functions.' },
        { name: 'Advanced', summary: 'Templates, move semantics, smart pointers, and lambdas.' },
      ],
      topics: [
        {
          title: 'Modern C++ Foundations & References',
          level: 'Beginner',
          order: 1,
          summary: 'Move from C concepts to C++ namespaces, references, and overloading.',
          chapters: [
            { title: 'References vs Pointers & Function Overloading', contentSummary: 'Safe aliasing and compile-time polymorphism', durationMinutes: 20 },
            { title: 'Classes, Constructors & Destructors', contentSummary: 'Object lifetime and encapsulation', durationMinutes: 25 },
          ],
        },
        {
          title: 'STL Containers, Algorithms & Polymorphism',
          level: 'Intermediate',
          order: 2,
          summary: 'Solve problems faster with vector, map, set, sort, and virtual dispatch.',
          chapters: [
            { title: 'std::vector, std::unordered_map & Iterators', contentSummary: 'Core STL complexity guarantees', durationMinutes: 25 },
            { title: 'Virtual Functions & Runtime Polymorphism', contentSummary: 'vtable dispatch and override', durationMinutes: 30 },
          ],
        },
        {
          title: 'Templates, RAII & Smart Pointers',
          level: 'Advanced',
          order: 3,
          summary: 'Write leak-free generic code using unique_ptr, shared_ptr, and move semantics.',
          chapters: [
            { title: 'unique_ptr, shared_ptr & RAII', contentSummary: 'Deterministic resource management', durationMinutes: 25 },
            { title: 'Function/Class Templates & Move Semantics', contentSummary: 'Zero-overhead generic abstractions', durationMinutes: 30 },
          ],
        },
      ],
    },
  ]);

  const [javaCourse, pythonCourse, cCourse, cppCourse] = courses;

  const student1 = await User.create({
    name: 'Ananya Verma',
    email: 'student@quizify.edu',
    password: 'password123',
    role: 'student',
    institution: 'B.Tech CSE - Semester 5',
    avatarColor: '#6d28d9',
    enrolledCourses: [javaCourse._id, pythonCourse._id, cppCourse._id],
  });

  const student2 = await User.create({
    name: 'Rohan Patel',
    email: 'rohan@quizify.edu',
    password: 'password123',
    role: 'student',
    institution: 'B.Tech CSE - Semester 5',
    avatarColor: '#2563eb',
    enrolledCourses: [pythonCourse._id, cCourse._id],
  });

  const student3 = await User.create({
    name: 'Meera Nair',
    email: 'meera@quizify.edu',
    password: 'password123',
    role: 'student',
    institution: 'B.Tech IT - Semester 5',
    avatarColor: '#9333ea',
    enrolledCourses: [javaCourse._id, pythonCourse._id],
  });

  const quizzes = await Quiz.create([
    // Course-linked Quizzes (Java, Python, C, C++)
    {
      title: 'Java Foundations & JVM Quiz',
      description: 'Practice Java syntax, JVM bytecode execution, primitive types, and basic control flow.',
      subject: 'Java',
      category: 'Programming',
      difficulty: 'Easy',
      course: javaCourse._id,
      level: 'Beginner',
      topicTitle: 'Java Basics & JVM Architecture',
      durationMinutes: 10,
      host: host1._id,
      isPublished: true,
      questions: [
        {
          questionText: 'Which component executes Java bytecode (.class files) at runtime?',
          options: ['javac compiler', 'Java Virtual Machine (JVM)', 'Javadoc', 'Maven'],
          correctOptionIndex: 1,
          marks: 2,
          explanation: 'The JVM interprets and JIT-compiles Java bytecode for the host platform.',
        },
        {
          questionText: 'What is the size of an int primitive in Java?',
          options: ['16 bits', '32 bits', '64 bits', 'Depends on OS'],
          correctOptionIndex: 1,
          marks: 2,
          explanation: 'Java guarantees int is always a 32-bit signed two\'s complement integer.',
        },
        {
          questionText: 'Which keyword prevents a variable from being reassigned after initialization?',
          options: ['static', 'const', 'final', 'immutable'],
          correctOptionIndex: 2,
          marks: 2,
          explanation: 'The final keyword makes a primitive value or object reference constant.',
        },
      ],
    },
    {
      title: 'Java OOP & Collections Mastery',
      description: 'Assess your grasp of Java interfaces, polymorphism, HashMap, ArrayList, and exception handling.',
      subject: 'Java',
      category: 'OOP',
      difficulty: 'Medium',
      course: javaCourse._id,
      level: 'Intermediate',
      topicTitle: 'Object-Oriented Programming in Java',
      durationMinutes: 12,
      host: host1._id,
      isPublished: true,
      questions: [
        {
          questionText: 'Which Java collection guarantees unique elements without preserving insertion order?',
          options: ['ArrayList', 'LinkedList', 'HashSet', 'Vector'],
          correctOptionIndex: 2,
          marks: 3,
          explanation: 'HashSet stores unique elements backed by a hash table.',
        },
        {
          questionText: 'Can a Java class implement multiple interfaces?',
          options: ['No, only one interface', 'Yes, separated by commas', 'Only if abstract', 'Only in Java 8'],
          correctOptionIndex: 1,
          marks: 2,
          explanation: 'Java supports multiple interface inheritance via implements A, B.',
        },
        {
          questionText: 'Which exception type must be declared or caught at compile time in Java?',
          options: ['RuntimeException', 'Checked Exception', 'Error', 'NullPointerException'],
          correctOptionIndex: 1,
          marks: 3,
          explanation: 'Checked exceptions (like IOException) are verified at compile time.',
        },
      ],
    },
    {
      title: 'Python Essentials & Data Structures',
      description: 'Test your knowledge of Python lists, dictionaries, slicing, functions, and comprehensions.',
      subject: 'Python',
      category: 'Programming',
      difficulty: 'Easy',
      course: pythonCourse._id,
      level: 'Beginner',
      topicTitle: 'Python Core Syntax & Built-in Containers',
      durationMinutes: 10,
      host: host1._id,
      isPublished: true,
      questions: [
        {
          questionText: 'Which Python data type is immutable?',
          options: ['list', 'dict', 'set', 'tuple'],
          correctOptionIndex: 3,
          marks: 2,
          explanation: 'Tuples cannot be modified after creation, unlike lists, sets, or dicts.',
        },
        {
          questionText: 'What is the output of [x * 2 for x in range(3)]?',
          options: ['[0, 2, 4]', '[2, 4, 6]', '[0, 1, 2]', '(0, 2, 4)'],
          correctOptionIndex: 0,
          marks: 2,
          explanation: 'range(3) yields 0, 1, 2, so doubling each produces [0, 2, 4].',
        },
        {
          questionText: 'Which keyword defines a generator function in Python?',
          options: ['return', 'async', 'yield', 'lambda'],
          correctOptionIndex: 2,
          marks: 2,
          explanation: 'Using yield turns a function into a lazy generator iterator.',
        },
      ],
    },
    {
      title: 'Advanced Python: Decorators & Generators',
      description: 'Deep dive into Python closures, decorators, context managers, and memory-efficient iteration.',
      subject: 'Python',
      category: 'Advanced Python',
      difficulty: 'Hard',
      course: pythonCourse._id,
      level: 'Advanced',
      topicTitle: 'Generators, Decorators & Async Python',
      durationMinutes: 15,
      host: host1._id,
      isPublished: true,
      questions: [
        {
          questionText: 'What are the two magic methods required to implement a synchronous context manager?',
          options: ['__init__ and __del__', '__enter__ and __exit__', '__iter__ and __next__', '__call__ and __repr__'],
          correctOptionIndex: 1,
          marks: 3,
          explanation: 'The with statement invokes __enter__ on entry and __exit__ on exit.',
        },
        {
          questionText: 'Why do we use @functools.wraps(func) inside a Python decorator?',
          options: [
            'To make the function asynchronous',
            'To preserve the wrapped function metadata like __name__ and __doc__',
            'To cache return values',
            'To convert arguments into tuples',
          ],
          correctOptionIndex: 1,
          marks: 3,
          explanation: 'functools.wraps copies original function attributes onto the wrapper.',
        },
      ],
    },
    {
      title: 'C Pointers & Dynamic Memory Quiz',
      description: 'Evaluate your mastery of C pointers, arrays, malloc/free, and structs.',
      subject: 'C',
      category: 'Systems Programming',
      difficulty: 'Medium',
      course: cCourse._id,
      level: 'Intermediate',
      topicTitle: 'Pointers, Strings & Dynamic Memory',
      durationMinutes: 12,
      host: host1._id,
      isPublished: true,
      questions: [
        {
          questionText: 'Which C standard library function allocates memory on the heap and initializes all bytes to zero?',
          options: ['malloc()', 'calloc()', 'realloc()', 'alloca()'],
          correctOptionIndex: 1,
          marks: 2,
          explanation: 'calloc(count, size) allocates and zero-initializes the memory block.',
        },
        {
          questionText: 'What operator retrieves the memory address of a variable in C?',
          options: ['*', '&', '->', '::'],
          correctOptionIndex: 1,
          marks: 2,
          explanation: 'The unary & operator returns the address of its operand.',
        },
        {
          questionText: 'What happens if dynamically allocated memory with malloc() is never passed to free()?',
          options: ['Compile error', 'Automatic garbage collection', 'Memory leak', 'Stack overflow immediately'],
          correctOptionIndex: 2,
          marks: 2,
          explanation: 'C has manual memory management; unfreed heap memory causes a memory leak.',
        },
      ],
    },
    {
      title: 'Modern C++ STL & Smart Pointers',
      description: 'Challenge yourself on C++ references, STL containers, virtual functions, and RAII smart pointers.',
      subject: 'C++',
      category: 'Systems & STL',
      difficulty: 'Hard',
      course: cppCourse._id,
      level: 'Advanced',
      topicTitle: 'Templates, RAII & Smart Pointers',
      durationMinutes: 15,
      host: host1._id,
      isPublished: true,
      questions: [
        {
          questionText: 'Which C++ smart pointer enforces exclusive single ownership of a heap object?',
          options: ['std::shared_ptr', 'std::weak_ptr', 'std::unique_ptr', 'std::auto_ptr'],
          correctOptionIndex: 2,
          marks: 3,
          explanation: 'std::unique_ptr cannot be copied, guaranteeing single ownership and automatic cleanup.',
        },
        {
          questionText: 'What is the average lookup time complexity of std::unordered_map in C++?',
          options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
          correctOptionIndex: 0,
          marks: 3,
          explanation: 'std::unordered_map is hash-table based with O(1) average-case lookup.',
        },
        {
          questionText: 'Why should a base class destructor be declared virtual when using polymorphism?',
          options: [
            'To speed up compilation',
            'To ensure derived class destructors run when deleting through a base pointer',
            'To allow multiple inheritance',
            'To disable copy constructors',
          ],
          correctOptionIndex: 1,
          marks: 3,
          explanation: 'Without a virtual destructor, deleting a derived object via a base pointer causes undefined behavior.',
        },
      ],
    },

    // Existing Core Quizzes Preserved
    {
      title: 'JavaScript & React Fundamentals',
      description:
        'Test your understanding of modern ES6+ JavaScript concepts, React hooks, component lifecycle, and state management.',
      subject: 'Web Development',
      category: 'Frontend',
      difficulty: 'Medium',
      durationMinutes: 10,
      host: host1._id,
      isPublished: true,
      questions: [
        {
          questionText: 'Which React hook is used to perform side effects such as API calls after rendering?',
          options: ['useState', 'useEffect', 'useReducer', 'useMemo'],
          correctOptionIndex: 1,
          marks: 2,
          explanation: 'useEffect runs side effects after React updates the DOM.',
        },
        {
          questionText: 'What does Array.prototype.map() return in JavaScript?',
          options: [
            'The original mutated array',
            'A single reduced value',
            'A new array of the same length',
            'A boolean indicating if all elements match',
          ],
          correctOptionIndex: 2,
          marks: 2,
          explanation: 'map() creates and returns a new array populated with the results of calling a function on every element.',
        },
        {
          questionText: 'Why do we provide a unique "key" prop when rendering lists in React?',
          options: [
            'To apply CSS styling automatically',
            'To help React identify which items changed, added, or removed',
            'To encrypt component props',
            'To allow direct DOM mutation',
          ],
          correctOptionIndex: 1,
          marks: 2,
          explanation: 'Keys give elements a stable identity during React reconciliation.',
        },
        {
          questionText: 'Which HTTP status code indicates a resource was successfully created on a REST API?',
          options: ['200 OK', '201 Created', '204 No Content', '400 Bad Request'],
          correctOptionIndex: 1,
          marks: 2,
          explanation: '201 Created indicates the request succeeded and led to the creation of a resource.',
        },
      ],
    },
    {
      title: 'Data Structures & Algorithms Essentials',
      description:
        'Assess your command over time complexity, stacks, queues, binary search trees, and graph traversal techniques.',
      subject: 'Computer Science',
      category: 'Algorithms',
      difficulty: 'Hard',
      durationMinutes: 15,
      host: host1._id,
      isPublished: true,
      questions: [
        {
          questionText: 'What is the average-case time complexity of searching an element in a balanced Binary Search Tree?',
          options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
          correctOptionIndex: 1,
          marks: 3,
          explanation: 'A balanced BST halves the search space at each comparison, giving O(log n).',
        },
        {
          questionText: 'Which data structure follows the FIFO (First-In, First-Out) principle?',
          options: ['Stack', 'Queue', 'Binary Heap', 'Hash Table'],
          correctOptionIndex: 1,
          marks: 2,
          explanation: 'Queues process elements in the exact order they were added (FIFO).',
        },
        {
          questionText: 'Which traversal algorithm uses a queue to explore nodes level by level?',
          options: ['Depth-First Search (DFS)', 'Breadth-First Search (BFS)', 'Post-order Traversal', 'Topological Sort'],
          correctOptionIndex: 1,
          marks: 3,
          explanation: 'BFS explores all neighbor nodes at the present depth before moving to nodes at the next depth level.',
        },
        {
          questionText: 'What is the worst-case time complexity of QuickSort?',
          options: ['O(n)', 'O(n log n)', 'O(n^2)', 'O(log n)'],
          correctOptionIndex: 2,
          marks: 2,
          explanation: 'When the pivot consistently produces unbalanced partitions, QuickSort degrades to O(n^2).',
        },
      ],
    },
  ]);

  const [javaBeginnerQuiz, , pythonBeginnerQuiz, , , , jsQuiz, dsaQuiz] = quizzes;

  const now = Date.now();
  const dayMs = 24 * 60 * 60 * 1000;

  await QuizAttempt.create([
    {
      quiz: javaBeginnerQuiz._id,
      student: student1._id,
      answers: javaBeginnerQuiz.questions.map((q) => ({
        questionId: q._id,
        selectedOptionIndex: q.correctOptionIndex,
        isCorrect: true,
        marksAwarded: q.marks,
      })),
      totalQuestions: 3,
      correctCount: 3,
      incorrectCount: 0,
      totalMarks: 6,
      obtainedMarks: 6,
      percentage: 100,
      timeTakenSeconds: 112,
      submittedAt: new Date(now),
    },
    {
      quiz: pythonBeginnerQuiz._id,
      student: student1._id,
      answers: pythonBeginnerQuiz.questions.map((q, idx) => ({
        questionId: q._id,
        selectedOptionIndex: idx < 2 ? q.correctOptionIndex : 0,
        isCorrect: idx < 2,
        marksAwarded: idx < 2 ? q.marks : 0,
      })),
      totalQuestions: 3,
      correctCount: 2,
      incorrectCount: 1,
      totalMarks: 6,
      obtainedMarks: 4,
      percentage: 66.7,
      timeTakenSeconds: 148,
      submittedAt: new Date(now - dayMs),
    },
    {
      quiz: jsQuiz._id,
      student: student1._id,
      answers: jsQuiz.questions.map((q) => ({
        questionId: q._id,
        selectedOptionIndex: q.correctOptionIndex,
        isCorrect: true,
        marksAwarded: q.marks,
      })),
      totalQuestions: 4,
      correctCount: 4,
      incorrectCount: 0,
      totalMarks: 8,
      obtainedMarks: 8,
      percentage: 100,
      timeTakenSeconds: 185,
      submittedAt: new Date(now - 2 * dayMs),
    },
    {
      quiz: dsaQuiz._id,
      student: student2._id,
      answers: dsaQuiz.questions.map((q, idx) => ({
        questionId: q._id,
        selectedOptionIndex: idx < 3 ? q.correctOptionIndex : 0,
        isCorrect: idx < 3,
        marksAwarded: idx < 3 ? q.marks : 0,
      })),
      totalQuestions: 4,
      correctCount: 3,
      incorrectCount: 1,
      totalMarks: 10,
      obtainedMarks: 8,
      percentage: 80,
      timeTakenSeconds: 290,
    },
    {
      quiz: javaBeginnerQuiz._id,
      student: student3._id,
      answers: javaBeginnerQuiz.questions.map((q) => ({
        questionId: q._id,
        selectedOptionIndex: q.correctOptionIndex,
        isCorrect: true,
        marksAwarded: q.marks,
      })),
      totalQuestions: 3,
      correctCount: 3,
      incorrectCount: 0,
      totalMarks: 6,
      obtainedMarks: 6,
      percentage: 100,
      timeTakenSeconds: 130,
    },
  ]);

  await Quiz.findByIdAndUpdate(javaBeginnerQuiz._id, { attemptCount: 2 });
  await Quiz.findByIdAndUpdate(pythonBeginnerQuiz._id, { attemptCount: 1 });
  await Quiz.findByIdAndUpdate(jsQuiz._id, { attemptCount: 1 });
  await Quiz.findByIdAndUpdate(dsaQuiz._id, { attemptCount: 1 });

  await ActivityLog.create([
    {
      actor: admin._id,
      actorName: admin.name,
      actorRole: 'admin',
      action: 'COURSES_INITIALIZED',
      details: 'Java, Python, C, and C++ programming courses seeded with topics and quizzes.',
    },
    {
      actor: host1._id,
      actorName: host1.name,
      actorRole: 'host',
      action: 'QUIZ_CREATED',
      details: 'Prof. Aarav Sharma published programming and core CS quizzes.',
    },
    {
      actor: student1._id,
      actorName: student1.name,
      actorRole: 'student',
      action: 'QUIZ_SUBMITTED',
      details: 'Ananya Verma scored 100% on Java Foundations & JVM Quiz.',
    },
  ]);

  console.log('Seed complete! Demo accounts (password: password123):');
  console.log('  Student: student@quizify.edu');
  console.log('  Host:    host@quizify.edu');
  console.log('  Admin:   admin@quizify.edu');

  await mongoose.disconnect();
};

seedData().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
