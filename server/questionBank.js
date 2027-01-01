import vm from 'vm';

export const MCQ_BANK = {
  'Full Stack Developer': [
    {
      id: 'mcq_fs_1',
      question: 'Which HTTP status code is most appropriate when a rate limiter rejects excess requests from a client?',
      options: ['403 Forbidden', '429 Too Many Requests', '503 Service Unavailable', '409 Conflict'],
      correctIndex: 1,
      topic: 'HTTP & APIs',
    },
    {
      id: 'mcq_fs_2',
      question: 'Where should a long-lived Refresh Token be stored in a browser-based web app to best mitigate XSS attacks?',
      options: ['localStorage', 'sessionStorage', 'HttpOnly, Secure, SameSite Cookie', 'URL Query Parameter'],
      correctIndex: 2,
      topic: 'Web Security',
    },
    {
      id: 'mcq_fs_3',
      question: 'In React, what is the primary purpose of the `key` prop when rendering lists?',
      options: [
        'To encrypt component props',
        'To help reconciliation identify which items changed, added, or removed',
        'To bind event listeners automatically',
        'To memoize CSS styles',
      ],
      correctIndex: 1,
      topic: 'React Internals',
    },
    {
      id: 'mcq_fs_4',
      question: 'Which SQL clause is used to inspect the query execution plan and detect full table scans?',
      options: ['DESCRIBE', 'EXPLAIN ANALYZE', 'SHOW INDEX', 'PROFILE'],
      correctIndex: 1,
      topic: 'Databases',
    },
    {
      id: 'mcq_fs_5',
      question: 'In the JavaScript Event Loop, which queue executes immediately after the current call stack clears and before the next macrotask?',
      options: ['Callback Queue (setTimeout)', 'Microtask Queue (Promises)', 'Render Queue', 'Worker Thread Queue'],
      correctIndex: 1,
      topic: 'JavaScript Runtime',
    },
  ],
  'Backend Engineer': [
    {
      id: 'mcq_be_1',
      question: 'Which ACID property guarantees that concurrent transactions do not see each other’s uncommitted intermediate state (depending on level)?',
      options: ['Atomicity', 'Consistency', 'Isolation', 'Durability'],
      correctIndex: 2,
      topic: 'Database Transactions',
    },
    {
      id: 'mcq_be_2',
      question: 'Which Redis data structure and command pattern is commonly used for atomic distributed rate limiting?',
      options: ['HSET + HGET', 'INCR + EXPIRE / Lua Script', 'LPUSH + LPOP', 'PUBLISH + SUBSCRIBE'],
      correctIndex: 1,
      topic: 'Caching & Redis',
    },
    {
      id: 'mcq_be_3',
      question: 'What does an "Idempotency Key" prevent in payment or order-creation APIs?',
      options: [
        'SQL Injection',
        'Duplicate side effects when a client retries a timed-out request',
        'Cross-Site Request Forgery',
        'Memory leaks in connection pools',
      ],
      correctIndex: 1,
      topic: 'Distributed Systems',
    },
    {
      id: 'mcq_be_4',
      question: 'In CAP Theorem, during a network partition (P), a distributed system must choose between:',
      options: ['Latency and Throughput', 'Consistency (C) and Availability (A)', 'Sharding and Replication', 'SQL and NoSQL'],
      correctIndex: 1,
      topic: 'System Design',
    },
    {
      id: 'mcq_be_5',
      question: 'What is the N+1 query problem in ORMs?',
      options: [
        'Running 1 query to fetch N parent rows and N additional queries for their children',
        'Adding an extra primary key column',
        'Exceeding max_connections by 1',
        'Using nested subqueries',
      ],
      correctIndex: 0,
      topic: 'ORM & Performance',
    },
  ],
  'Data Scientist / ML Engineer': [
    {
      id: 'mcq_ml_1',
      question: 'Which metric is most informative when evaluating a fraud detection model where only 0.5% of transactions are fraudulent?',
      options: ['Accuracy', 'Precision-Recall AUC (PR-AUC) & F1', 'Mean Squared Error', 'R-Squared'],
      correctIndex: 1,
      topic: 'Model Evaluation',
    },
    {
      id: 'mcq_ml_2',
      question: 'L1 (Lasso) regularization differs from L2 (Ridge) regularization primarily because L1:',
      options: [
        'Tends to produce sparse weights (feature selection)',
        'Always prevents underfitting',
        'Only works on neural networks',
        'Doubles the learning rate',
      ],
      correctIndex: 0,
      topic: 'Regularization',
    },
    {
      id: 'mcq_ml_3',
      question: 'What is "Data Leakage" in a machine learning pipeline?',
      options: [
        'Running out of GPU VRAM',
        'Information from the validation/test set inadvertently influencing training',
        'Missing values in CSV columns',
        'Deploying a model without Docker',
      ],
      correctIndex: 1,
      topic: 'ML Pipelines',
    },
    {
      id: 'mcq_ml_4',
      question: 'In Retrieval-Augmented Generation (RAG), what is the role of the Vector Database?',
      options: [
        'Training the LLM weights from scratch',
        'Storing dense embeddings for fast semantic similarity search',
        'Replacing the tokenizer',
        'Serving static HTML',
      ],
      correctIndex: 1,
      topic: 'LLMs & RAG',
    },
    {
      id: 'mcq_ml_5',
      question: 'High training accuracy combined with poor validation accuracy typically indicates:',
      options: ['High Bias (Underfitting)', 'High Variance (Overfitting)', 'Optimal Regularization', 'Perfect Generalization'],
      correctIndex: 1,
      topic: 'Bias-Variance',
    },
  ],
};

export const CODING_BANK = {
  'Full Stack Developer': {
    id: 'code_fs_1',
    title: 'Two Sum & Index Pair Finder',
    difficulty: 'Intermediate',
    estimatedMinutes: 15,
    description:
      'Given an array of integers `nums` and an integer `target`, return the indices `[i, j]` (with `i < j`) of the two numbers such that they add up to `target`.\n\nYou may assume each input has at least one valid solution, and you may not use the same element twice. Aim for O(n) time complexity using a hash map.',
    examples: [
      { input: 'nums = [2, 7, 11, 15], target = 9', output: '[0, 1]' },
      { input: 'nums = [3, 2, 4], target = 6', output: '[1, 2]' },
    ],
    constraints: ['2 <= nums.length <= 10^4', '-10^9 <= nums[i] <= 10^9', 'Target time complexity: O(n)'],
    functionName: 'twoSum',
    starterCode: `function twoSum(nums, target) {\n  // Write an O(n) solution using a Map or object\n  const seen = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    const complement = target - nums[i];\n    if (seen.has(complement)) {\n      return [seen.get(complement), i];\n    }\n    seen.set(nums[i], i);\n  }\n  return [];\n}`,
    testCases: [
      { label: 'Standard pair', args: [[2, 7, 11, 15], 9], expected: [0, 1] },
      { label: 'Unordered array', args: [[3, 2, 4], 6], expected: [1, 2] },
      { label: 'Duplicate values', args: [[3, 3], 6], expected: [0, 1] },
      { label: 'Negative numbers', args: [[-5, 12, 8, -3], 5], expected: [2, 3] },
    ],
  },
  'Backend Engineer': {
    id: 'code_be_1',
    title: 'Sliding Window Rate Limiter Check',
    difficulty: 'Intermediate',
    estimatedMinutes: 15,
    description:
      'Implement `allowRequests(timestamps, windowMs, limit)` which receives a sorted array of request timestamps (in ms), a `windowMs` duration, and a `limit`.\n\nReturn an array of booleans indicating whether each request is allowed. A request at time `t` is allowed if the number of *previously allowed* requests in `[t - windowMs + 1, t]` is strictly less than `limit`.',
    examples: [
      { input: 'timestamps = [100, 200, 300, 1200], windowMs = 1000, limit = 2', output: '[true, true, false, true]' },
    ],
    constraints: ['0 <= timestamps.length <= 10^4', 'timestamps is sorted ascending', 'limit >= 1'],
    functionName: 'allowRequests',
    starterCode: `function allowRequests(timestamps, windowMs, limit) {\n  const allowedTimes = [];\n  const result = [];\n  for (const t of timestamps) {\n    while (allowedTimes.length && allowedTimes[0] <= t - windowMs) {\n      allowedTimes.shift();\n    }\n    if (allowedTimes.length < limit) {\n      allowedTimes.push(t);\n      result.push(true);\n    } else {\n      result.push(false);\n    }\n  }\n  return result;\n}`,
    testCases: [
      { label: 'Burst then window reset', args: [[100, 200, 300, 1200], 1000, 2], expected: [true, true, false, true] },
      { label: 'Exact boundary', args: [[0, 500, 1000], 1000, 2], expected: [true, true, true] },
      { label: 'Limit of 1', args: [[10, 20, 30, 1010], 1000, 1], expected: [true, false, false, true] },
    ],
  },
  'Data Scientist / ML Engineer': {
    id: 'code_ml_1',
    title: 'Binary Classification F1 Score Calculator',
    difficulty: 'Intermediate',
    estimatedMinutes: 15,
    description:
      'Implement `computeF1(yTrue, yPred)` given two arrays of `0`s and `1`s of equal length.\n\nCompute Precision, Recall, and return the F1 score rounded to 4 decimal places (`Number(f1.toFixed(4))`). If `precision + recall === 0`, return `0`.',
    examples: [
      { input: 'yTrue = [1, 0, 1, 1, 0], yPred = [1, 1, 1, 0, 0]', output: '0.6667' },
    ],
    constraints: ['1 <= yTrue.length <= 10^4', 'Values are 0 or 1'],
    functionName: 'computeF1',
    starterCode: `function computeF1(yTrue, yPred) {\n  let tp = 0, fp = 0, fn = 0;\n  for (let i = 0; i < yTrue.length; i++) {\n    if (yTrue[i] === 1 && yPred[i] === 1) tp++;\n    else if (yTrue[i] === 0 && yPred[i] === 1) fp++;\n    else if (yTrue[i] === 1 && yPred[i] === 0) fn++;\n  }\n  if (tp === 0) return 0;\n  const precision = tp / (tp + fp);\n  const recall = tp / (tp + fn);\n  const f1 = (2 * precision * recall) / (precision + recall);\n  return Number(f1.toFixed(4));\n}`,
    testCases: [
      { label: 'Balanced case', args: [[1, 0, 1, 1, 0], [1, 1, 1, 0, 0]], expected: 0.6667 },
      { label: 'Perfect prediction', args: [[1, 0, 1], [1, 0, 1]], expected: 1 },
      { label: 'Zero true positives', args: [[1, 1, 0], [0, 0, 1]], expected: 0 },
    ],
  },
};

export function runCodeInSandbox(code, challenge) {
  const results = [];
  let syntaxError = null;

  try {
    const context = vm.createContext({});
    const script = new vm.Script(`${code}\n;globalThis.__fn = typeof ${challenge.functionName} === 'function' ? ${challenge.functionName} : null;`);
    script.runInContext(context, { timeout: 1000 });

    if (typeof context.__fn !== 'function') {
      return {
        passedCount: 0,
        totalCount: challenge.testCases.length,
        error: `Function "${challenge.functionName}" was not found. Please keep the function signature intact.`,
        results: [],
      };
    }

    for (const tc of challenge.testCases) {
      try {
        const clonedArgs = JSON.parse(JSON.stringify(tc.args));
        const actual = context.__fn(...clonedArgs);
        const passed = JSON.stringify(actual) === JSON.stringify(tc.expected);
        results.push({
          label: tc.label,
          passed,
          expected: JSON.stringify(tc.expected),
          actual: JSON.stringify(actual),
        });
      } catch (err) {
        results.push({
          label: tc.label,
          passed: false,
          expected: JSON.stringify(tc.expected),
          actual: `Runtime Error: ${err.message}`,
        });
      }
    }
  } catch (err) {
    syntaxError = err.message;
  }

  return {
    passedCount: results.filter((r) => r.passed).length,
    totalCount: challenge.testCases.length,
    error: syntaxError,
    results,
  };
}

export function getMcqsForRole(role) {
  return MCQ_BANK[role] || MCQ_BANK['Full Stack Developer'];
}

export function getCodingForRole(role) {
  return CODING_BANK[role] || CODING_BANK['Full Stack Developer'];
}
