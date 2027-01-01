// Autonomous AI Interviewer & Evaluation Engine
// Supports Built-in Smart Rubric Engine (100% Free, Offline-Ready)
// + Optional Free-tier Gemini / Groq / Local Ollama LLM integration

const ROLE_QUESTION_BANK = {
  'Full Stack Developer': [
    {
      round: 'Core Technical',
      category: 'technical',
      question:
        'Explain how the browser renders a web page from receiving HTML/CSS/JS to pixels on screen, and how React’s Virtual DOM or reconciliation fits into updating the UI efficiently.',
      expectedConcepts: ['dom', 'cssom', 'render tree', 'layout', 'paint', 'reconciliation', 'virtual dom', 'diffing', 'reflow', 'repaint', 'state'],
      idealHint: 'Discuss DOM + CSSOM -> Render Tree -> Layout -> Paint/Composite, and how React batches state updates and diffs Virtual DOM nodes using keys to minimize expensive DOM reflows.',
    },
    {
      round: 'Backend & APIs',
      category: 'technical',
      question:
        'How would you design a secure authentication system using JWT and Refresh Tokens? What are the security risks of storing tokens in localStorage vs HttpOnly cookies?',
      expectedConcepts: ['jwt', 'refresh token', 'httponly', 'cookie', 'xss', 'csrf', 'expiration', 'rotation', 'localstorage', 'stateless', 'signature'],
      idealHint: 'Short-lived access JWT in memory, long-lived refresh token in HttpOnly Secure SameSite cookie, token rotation/revocation, and XSS vs CSRF trade-offs.',
    },
    {
      round: 'Problem Solving',
      category: 'problem_solving',
      question:
        'Suppose an API endpoint that fetches a user dashboard is taking 4 seconds under load. Walk me through how you would diagnose and optimize it end-to-end.',
      expectedConcepts: ['index', 'n+1', 'cache', 'redis', 'profiling', 'query', 'pagination', 'cdn', 'async', 'parallel', 'explain', 'latency'],
      idealHint: 'Profile DB queries (EXPLAIN, missing indexes, N+1), add Redis/in-memory caching, parallelize independent calls, paginate payloads, and check network/payload size.',
    },
    {
      round: 'System Thinking',
      category: 'system',
      question:
        'If you were building a real-time collaborative or notification feature for 50,000 concurrent users, how would you architect it?',
      expectedConcepts: ['websocket', 'sse', 'pub/sub', 'redis', 'load balancer', 'sticky', 'horizontal', 'queue', 'heartbeat', 'scaling'],
      idealHint: 'Use WebSockets or SSE, Redis Pub/Sub or Kafka to fan out events across stateless servers behind a load balancer, with heartbeat/reconnect logic.',
    },
    {
      round: 'Behavioral (STAR)',
      category: 'behavioral',
      question:
        'Tell me about a time you faced a difficult bug or tight deadline in a project. How did you handle it and what was the outcome?',
      expectedConcepts: ['situation', 'task', 'action', 'result', 'debug', 'team', 'learned', 'fixed', 'deadline', 'tested', 'communicated'],
      idealHint: 'Look for clear Situation, Task, Action, and measurable Result, ownership, and collaboration.',
    },
  ],
  'Backend Engineer': [
    {
      round: 'Core Technical',
      category: 'technical',
      question:
        'Compare SQL (relational) and NoSQL databases. When would you choose PostgreSQL over MongoDB, and how do ACID properties affect scalability?',
      expectedConcepts: ['acid', 'atomicity', 'consistency', 'isolation', 'durability', 'schema', 'join', 'transaction', 'sharding', 'horizontal', 'relations'],
      idealHint: 'Explain ACID transactions, joins, strict schemas in SQL vs flexible schema/horizontal sharding in NoSQL, and CAP theorem trade-offs.',
    },
    {
      round: 'Concurrency & Performance',
      category: 'technical',
      question:
        'How does asynchronous I/O (or an event loop / thread pool) handle high concurrency, and how do you prevent race conditions when updating shared database records?',
      expectedConcepts: ['event loop', 'async', 'non-blocking', 'lock', 'optimistic', 'pessimistic', 'transaction', 'isolation', 'race condition', 'mutex', 'idempotent'],
      idealHint: 'Discuss non-blocking I/O, optimistic locking (version column) vs pessimistic locking (SELECT FOR UPDATE), and idempotency keys.',
    },
    {
      round: 'Problem Solving',
      category: 'problem_solving',
      question:
        'Design a rate limiter for an API gateway that allows 100 requests per minute per user. Which algorithm and data store would you use?',
      expectedConcepts: ['token bucket', 'sliding window', 'fixed window', 'redis', 'ttl', 'atomic', 'lua', '429', 'distributed', 'leaky bucket'],
      idealHint: 'Token Bucket or Sliding Window Log/Counter backed by Redis atomic operations (INCR + EXPIRE or Lua script), returning HTTP 429.',
    },
    {
      round: 'System Thinking',
      category: 'system',
      question:
        'How do you ensure reliability and zero-downtime when deploying a breaking database schema migration in production?',
      expectedConcepts: ['backward', 'expand', 'contract', 'migration', 'rollback', 'blue-green', 'canary', 'dual write', 'nullable', 'index'],
      idealHint: 'Expand-and-contract pattern: add nullable column, dual-write, backfill, switch reads, then drop old column; use concurrent index creation.',
    },
    {
      round: 'Behavioral (STAR)',
      category: 'behavioral',
      question:
        'Describe a situation where you disagreed with a technical decision on your team. How did you resolve it?',
      expectedConcepts: ['data', 'trade-off', 'listen', 'compromise', 'team', 'outcome', 'benchmark', 'learned', 'respect'],
      idealHint: 'Evidence-based discussion, listening to other perspectives, prototyping/benchmarking, and aligning on team goals.',
    },
  ],
  'Frontend Engineer': [
    {
      round: 'Core Technical',
      category: 'technical',
      question:
        'Explain closures, event delegation, and the JavaScript event loop (microtasks vs macrotasks) with a practical example.',
      expectedConcepts: ['closure', 'lexical', 'scope', 'event loop', 'microtask', 'macrotask', 'promise', 'settimeout', 'delegation', 'bubbling'],
      idealHint: 'Closures retain lexical scope; event delegation attaches one listener to a parent via bubbling; microtasks (Promises) drain before next macrotask (setTimeout).',
    },
    {
      round: 'React & State',
      category: 'technical',
      question:
        'What causes unnecessary re-renders in React, and when should you actually use useMemo, useCallback, or React.memo?',
      expectedConcepts: ['reference', 'props', 'state', 'context', 'memo', 'usememo', 'usecallback', 'profiler', 'overhead', 'children'],
      idealHint: 'New object/function references, context value changes, parent re-renders; measure with Profiler first because memoization has memory/comparison overhead.',
    },
    {
      round: 'Problem Solving',
      category: 'problem_solving',
      question:
        'A web app has a sluggish Core Web Vitals score (high LCP and CLS). What concrete steps would you take to fix both?',
      expectedConcepts: ['lcp', 'cls', 'lazy', 'code splitting', 'preload', 'image', 'dimensions', 'aspect', 'font', 'bundle', 'ssr'],
      idealHint: 'LCP: preload hero image/fonts, code-split bundles, SSR/CDN. CLS: explicit width/height on media, reserve space for dynamic content, font-display.',
    },
    {
      round: 'Accessibility & UX',
      category: 'system',
      question:
        'How do you build an accessible custom modal or dropdown component from scratch?',
      expectedConcepts: ['aria', 'focus', 'trap', 'keyboard', 'escape', 'tabindex', 'screen reader', 'role', 'semantic', 'return focus'],
      idealHint: 'Semantic roles (role="dialog", aria-modal), focus trap inside modal, Escape to close, arrow-key navigation, and restoring focus on close.',
    },
    {
      round: 'Behavioral (STAR)',
      category: 'behavioral',
      question:
        'Tell me about a time you received critical feedback on your UI or code. How did you respond?',
      expectedConcepts: ['feedback', 'improve', 'user', 'iterate', 'action', 'result', 'open', 'learned'],
      idealHint: 'Receptiveness, empathy for users/reviewers, concrete changes made, and positive outcome.',
    },
  ],
  'Data Scientist / ML Engineer': [
    {
      round: 'Core ML Theory',
      category: 'technical',
      question:
        'Explain the bias-variance tradeoff. How do you diagnose overfitting vs underfitting and what techniques fix each?',
      expectedConcepts: ['bias', 'variance', 'overfitting', 'underfitting', 'regularization', 'l1', 'l2', 'dropout', 'cross-validation', 'complexity', 'data'],
      idealHint: 'High bias = underfitting (increase model complexity, add features); High variance = overfitting (more data, L1/L2 regularization, dropout, pruning).',
    },
    {
      round: 'Evaluation & Data',
      category: 'technical',
      question:
        'Why is accuracy a misleading metric for imbalanced datasets (like fraud detection)? Which metrics would you use instead?',
      expectedConcepts: ['precision', 'recall', 'f1', 'roc', 'auc', 'pr-auc', 'confusion matrix', 'false negative', 'false positive', 'smote', 'threshold'],
      idealHint: 'Explain Precision, Recall, F1-score, PR-AUC, cost-sensitive thresholds, and handling imbalance via class weights or resampling.',
    },
    {
      round: 'Problem Solving',
      category: 'problem_solving',
      question:
        'Walk me through how you would build and deploy a churn prediction model from raw messy data to production monitoring.',
      expectedConcepts: ['eda', 'missing', 'leakage', 'feature', 'split', 'baseline', 'pipeline', 'drift', 'latency', 'retrain'],
      idealHint: 'EDA, prevent data leakage, time-based/stratified split, baseline model, feature engineering, serving API, and monitoring data/concept drift.',
    },
    {
      round: 'Deep Learning / LLMs',
      category: 'system',
      question:
        'How does RAG (Retrieval-Augmented Generation) reduce hallucinations in LLMs, and what are its main failure modes?',
      expectedConcepts: ['embedding', 'vector', 'retrieval', 'chunk', 'context', 'hallucination', 'rerank', 'grounding', 'latency'],
      idealHint: 'Embeds documents into a vector DB, retrieves top-k chunks as grounded context; failure modes include poor chunking, bad retrieval recall, and context window limits.',
    },
    {
      round: 'Behavioral (STAR)',
      category: 'behavioral',
      question:
        'Tell me about a time a model or analysis you built didn’t perform as expected in the real world. What did you do?',
      expectedConcepts: ['hypothesis', 'debug', 'data', 'stakeholder', 'action', 'result', 'learned', 'iterate'],
      idealHint: 'Structured root-cause investigation, stakeholder communication, and iterative improvement.',
    },
  ],
  'DevOps & Cloud Engineer': [
    {
      round: 'Containers & Orchestration',
      category: 'technical',
      question:
        'Explain the difference between a Docker image, container, and Kubernetes Pod/Deployment. How does Kubernetes handle self-healing?',
      expectedConcepts: ['image', 'container', 'pod', 'deployment', 'replicaset', 'liveness', 'readiness', 'probe', 'scheduler', 'layer'],
      idealHint: 'Immutable layered image -> running container; Pod wraps containers, Deployment manages ReplicaSets, and kubelet uses liveness/readiness probes for self-healing.',
    },
    {
      round: 'CI/CD & Infrastructure',
      category: 'technical',
      question:
        'How do you design a secure CI/CD pipeline with Infrastructure as Code (Terraform) so secrets never leak and rollbacks are safe?',
      expectedConcepts: ['terraform', 'state', 'secret', 'vault', 'oidc', 'pipeline', 'test', 'canary', 'blue-green', 'plan'],
      idealHint: 'Remote encrypted state with locking, OIDC/short-lived credentials instead of static keys, terraform plan in PRs, automated tests, and canary/blue-green rollouts.',
    },
    {
      round: 'Problem Solving',
      category: 'problem_solving',
      question:
        'A production service suddenly starts returning 502 Bad Gateway errors after a traffic spike. How do you troubleshoot it systematically?',
      expectedConcepts: ['logs', 'metrics', 'load balancer', 'health check', 'cpu', 'memory', 'oom', 'connection pool', 'timeout', 'autoscale'],
      idealHint: 'Check LB health checks & upstream logs, inspect pod/instance CPU/OOMKills, DB connection pool exhaustion, and upstream timeouts.',
    },
    {
      round: 'Observability & Security',
      category: 'system',
      question:
        'Explain the three pillars of observability and how you set up meaningful alerts without causing alert fatigue.',
      expectedConcepts: ['logs', 'metrics', 'traces', 'slo', 'sli', 'prometheus', 'grafana', 'actionable', 'latency', 'error rate'],
      idealHint: 'Metrics, Logs, Distributed Traces; alert on symptoms/SLO burn rate (latency, error rate) rather than noisy infrastructure causes.',
    },
    {
      round: 'Behavioral (STAR)',
      category: 'behavioral',
      question:
        'Describe a production incident or outage you helped resolve. How did you communicate and prevent it from happening again?',
      expectedConcepts: ['incident', 'postmortem', 'blameless', 'root cause', 'mitigate', 'action', 'result', 'alert'],
      idealHint: 'Calm mitigation first, clear stakeholder updates, and blameless postmortem with concrete action items.',
    },
  ],
};

const KNOWN_SKILLS = [
  'react', 'next.js', 'nextjs', 'angular', 'vue', 'typescript', 'javascript',
  'node.js', 'nodejs', 'express', 'python', 'django', 'fastapi', 'flask',
  'java', 'spring', 'go', 'rust', 'sql', 'postgresql', 'mysql', 'mongodb',
  'redis', 'docker', 'kubernetes', 'aws', 'gcp', 'azure', 'terraform',
  'graphql', 'rest', 'pytorch', 'tensorflow', 'scikit-learn', 'pandas',
  'langchain', 'rag', 'llm', 'tailwind', 'git', 'ci/cd', 'linux'
];

export function extractResumeSkills(resumeText = '') {
  if (!resumeText || !resumeText.trim()) return [];
  const lower = resumeText.toLowerCase();
  const found = [];
  for (const skill of KNOWN_SKILLS) {
    const escaped = skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, 'i');
    if (regex.test(lower)) {
      found.push(skill.toUpperCase() === 'SQL' || skill.toUpperCase() === 'AWS' || skill.toUpperCase() === 'GCP' || skill.toUpperCase() === 'LLM' || skill.toUpperCase() === 'RAG'
        ? skill.toUpperCase()
        : skill.charAt(0).toUpperCase() + skill.slice(1));
    }
  }
  return [...new Set(found)].slice(0, 12);
}

export function buildQuestionPlan({ role, experienceLevel, interviewMode, resumeText }) {
  const baseBank = ROLE_QUESTION_BANK[role] || ROLE_QUESTION_BANK['Full Stack Developer'];
  const extractedSkills = extractResumeSkills(resumeText);

  let selected = [...baseBank];
  if (interviewMode === 'Technical Deep-Dive') {
    selected = baseBank.filter((q) => q.category !== 'behavioral');
  } else if (interviewMode === 'HR & Behavioral') {
    selected = [
      baseBank[baseBank.length - 1],
      {
        round: 'Teamwork & Conflict',
        category: 'behavioral',
        question: 'Tell me about a time you had to collaborate closely with someone whose working style was very different from yours.',
        expectedConcepts: ['communication', 'empathy', 'align', 'goal', 'compromise', 'result', 'team'],
        idealHint: 'Demonstrates adaptability, active listening, and shared goal focus.',
      },
      {
        round: 'Ownership & Growth',
        category: 'behavioral',
        question: 'Describe a mistake or failure you made in a project. How did you take ownership and what changed afterward?',
        expectedConcepts: ['ownership', 'mistake', 'fix', 'process', 'learned', 'prevent', 'result'],
        idealHint: 'Accountability without blaming others, concrete remediation, and lasting lesson.',
      },
      {
        round: 'Leadership & Initiative',
        category: 'behavioral',
        question: 'Give an example of when you went beyond your assigned tasks to improve a product, codebase, or team process.',
        expectedConcepts: ['initiative', 'impact', 'metric', 'improve', 'team', 'action', 'result'],
        idealHint: 'Proactive problem spotting, execution, and measurable positive impact.',
      },
    ];
  }

  // Inject a personalized resume question if skills were detected
  if (extractedSkills.length > 0 && interviewMode !== 'HR & Behavioral') {
    const topSkills = extractedSkills.slice(0, 3).join(', ');
    const resumeQ = {
      round: 'Resume Deep-Dive',
      category: 'technical',
      question: `I noticed ${topSkills} on your resume. Pick the most challenging project where you used ${extractedSkills[0]} — what architectural trade-offs did you make and what would you do differently today?`,
      expectedConcepts: ['architecture', 'trade-off', 'scale', 'performance', 'database', 'api', 'state', 'testing', 'bottleneck', 'refactor', ...extractedSkills.map((s) => s.toLowerCase())],
      idealHint: `Specific project context using ${topSkills}, concrete technical trade-offs, bottlenecks faced, and thoughtful reflection.`,
    };
    selected.splice(1, 0, resumeQ);
  }

  // Adjust framing for experience level
  const levelPrefix =
    experienceLevel === 'Mid-Level (3-5 yrs)'
      ? 'At a production scale, '
      : experienceLevel === 'Intern / Fresher'
      ? 'From your coursework or projects, '
      : '';

  return {
    extractedSkills,
    questions: selected.slice(0, 5).map((q, idx) => ({
      id: `q_${idx + 1}`,
      index: idx,
      round: q.round,
      category: q.category,
      question: idx === 0 && levelPrefix ? `${levelPrefix}${q.question.charAt(0).toLowerCase()}${q.question.slice(1)}` : q.question,
      expectedConcepts: q.expectedConcepts,
      idealHint: q.idealHint,
    })),
  };
}

export function evaluateAnswerLocally({ questionObj, answerText, experienceLevel }) {
  const clean = (answerText || '').trim();
  const words = clean.split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  const lower = clean.toLowerCase();

  if (wordCount < 4) {
    return {
      score: 1.5,
      technicalAccuracy: 1.5,
      depth: 1.0,
      clarity: 2.0,
      matchedConcepts: [],
      missedConcepts: questionObj.expectedConcepts.slice(0, 4),
      needsFollowUp: true,
      followUpPrompt: `Your response was quite brief. Could you walk me through your reasoning in more detail—specifically touching on ${questionObj.expectedConcepts.slice(0, 2).join(' and ')}?`,
      feedback: 'Response is too brief to demonstrate competency. Needs concrete technical explanation or examples.',
    };
  }

  // 1. Concept coverage
  const matchedConcepts = questionObj.expectedConcepts.filter((c) => lower.includes(c));
  const missedConcepts = questionObj.expectedConcepts.filter((c) => !lower.includes(c));
  const conceptRatio = Math.min(1, matchedConcepts.length / Math.max(3, Math.min(5, questionObj.expectedConcepts.length * 0.45)));

  // 2. Depth signals (trade-offs, metrics, examples, complexity, causal reasoning)
  const depthMarkers = ['because', 'trade-off', 'tradeoff', 'for example', 'such as', 'however', 'whereas', 'complexity', 'latency', 'throughput', 'scale', 'memory', 'avoid', 'prevent', 'specifically', 'measured', 'improved', 'reduced', 'o(n)', 'o(1)', 'o(log'];
  const depthHits = depthMarkers.filter((m) => lower.includes(m)).length;

  // 3. Clarity & structure
  const sentences = clean.split(/[.!?]+/).filter((s) => s.trim().length > 5).length;
  const lengthScore = Math.min(1, wordCount / (experienceLevel === 'Mid-Level (3-5 yrs)' ? 85 : 65));
  const structureScore = Math.min(1, sentences / 3);

  const technicalAccuracy = Number((2.5 + conceptRatio * 6.5 + Math.min(1, depthHits * 0.25)).toFixed(1));
  const depth = Number((2.0 + Math.min(5.0, depthHits * 1.1) + lengthScore * 3.0).toFixed(1));
  const clarity = Number((3.0 + structureScore * 4.0 + lengthScore * 3.0).toFixed(1));

  const rawScore = technicalAccuracy * 0.45 + depth * 0.3 + clarity * 0.25;
  const score = Number(Math.min(10, Math.max(1, rawScore)).toFixed(1));

  // Decide if adaptive follow-up is helpful
  const needsFollowUp = score >= 3.0 && score < 6.8 && missedConcepts.length > 0;
  const targetConcept = missedConcepts[0] || 'edge cases';
  const followUpPrompt = needsFollowUp
    ? `Good start. To go a bit deeper—how would you account for ${targetConcept}${missedConcepts[1] ? ` or ${missedConcepts[1]}` : ''} in a real-world scenario?`
    : null;

  let feedback = '';
  if (score >= 8.0) {
    feedback = `Strong, well-structured answer covering key concepts (${matchedConcepts.slice(0, 4).join(', ') || 'core principles'}) with clear practical reasoning.`;
  } else if (score >= 6.0) {
    feedback = `Solid foundational answer. Mentioned ${matchedConcepts.slice(0, 3).join(', ') || 'relevant points'}, though could expand further on ${missedConcepts.slice(0, 2).join(' and ') || 'trade-offs'}.`;
  } else {
    feedback = `Partial answer lacking depth. Key concepts like ${missedConcepts.slice(0, 3).join(', ')} were not addressed clearly.`;
  }

  return {
    score,
    technicalAccuracy: Math.min(10, technicalAccuracy),
    depth: Math.min(10, depth),
    clarity: Math.min(10, clarity),
    matchedConcepts,
    missedConcepts: missedConcepts.slice(0, 4),
    needsFollowUp,
    followUpPrompt,
    feedback,
  };
}

// Optional Free External AI API Call (Gemini / Groq / Ollama)
export async function callExternalAI({ aiConfig, systemPrompt, userPrompt }) {
  if (!aiConfig || aiConfig.provider === 'builtin') return null;

  try {
    if (aiConfig.provider === 'gemini' && aiConfig.apiKey) {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(aiConfig.apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: `${systemPrompt}\n\n${userPrompt}` }] }],
            generationConfig: { temperature: 0.4, maxOutputTokens: 600 },
          }),
        }
      );
      if (!res.ok) return null;
      const data = await res.json();
      return data?.candidates?.[0]?.content?.parts?.[0]?.text || null;
    }

    if (aiConfig.provider === 'groq' && aiConfig.apiKey) {
      const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${aiConfig.apiKey}`,
        },
        body: JSON.stringify({
          model: 'llama-3.3-70b-versatile',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
          temperature: 0.4,
          max_tokens: 600,
        }),
      });
      if (!res.ok) return null;
      const data = await res.json();
      return data?.choices?.[0]?.message?.content || null;
    }

    if (aiConfig.provider === 'ollama') {
      const endpoint = aiConfig.ollamaUrl || 'http://localhost:11434/api/generate';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: aiConfig.ollamaModel || 'llama3.2',
          prompt: `${systemPrompt}\n\n${userPrompt}`,
          stream: false,
        }),
      });
      if (!res.ok) return null;
      const data = await res.json();
      return data?.response || null;
    }
  } catch {
    return null;
  }
  return null;
}

export function generateFinalReport({ candidate, qaPairs }) {
  if (!qaPairs || qaPairs.length === 0) {
    return {
      overallScore: 0,
      decision: 'NO HIRE',
      confidence: 90,
      competencies: [],
      strengths: [],
      improvements: ['No interview responses were recorded.'],
      summary: 'Incomplete interview session.',
      nextSteps: 'Reschedule interview with candidate.',
    };
  }

  const avg = (arr) => (arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0);

  const techPairs = qaPairs.filter((q) => q.category === 'technical');
  const probPairs = qaPairs.filter((q) => q.category === 'problem_solving');
  const sysPairs = qaPairs.filter((q) => q.category === 'system');
  const behPairs = qaPairs.filter((q) => q.category === 'behavioral');

  const techScore = Math.round(avg((techPairs.length ? techPairs : qaPairs).map((q) => q.evaluation.technicalAccuracy)) * 10);
  const probScore = Math.round(avg((probPairs.length ? probPairs : qaPairs).map((q) => q.evaluation.depth)) * 10);
  const commScore = Math.round(avg(qaPairs.map((q) => q.evaluation.clarity)) * 10);
  const sysScore = Math.round(avg((sysPairs.length ? sysPairs : qaPairs).map((q) => q.evaluation.score)) * 10);
  const behScore = Math.round(avg((behPairs.length ? behPairs : qaPairs).map((q) => q.evaluation.clarity * 0.6 + q.evaluation.depth * 0.4)) * 10);

  const overallScore = Math.round(
    techScore * 0.30 +
    probScore * 0.25 +
    commScore * 0.15 +
    sysScore * 0.15 +
    behScore * 0.15
  );

  let decision = 'NO HIRE';
  let badgeColor = 'red';
  let nextSteps = 'Do not advance at this time. Share constructive feedback on core fundamentals.';

  if (overallScore >= 82) {
    decision = 'STRONG HIRE';
    badgeColor = 'emerald';
    nextSteps = `Fast-track ${candidate.name} to final hiring manager / offer discussion for the ${candidate.role} role.`;
  } else if (overallScore >= 68) {
    decision = 'HIRE';
    badgeColor = 'teal';
    nextSteps = `Recommend advancing ${candidate.name} to the next round (or extending an offer for ${candidate.experienceLevel}).`;
  } else if (overallScore >= 54) {
    decision = 'LEAN HIRE / HOLD';
    badgeColor = 'amber';
    nextSteps = `Borderline performance. Schedule a targeted 30-minute follow-up round focusing on weaker areas before final decision.`;
  }

  const competencies = [
    { subject: 'Technical Depth', score: techScore, fullMark: 100 },
    { subject: 'Problem Solving', score: probScore, fullMark: 100 },
    { subject: 'Communication', score: commScore, fullMark: 100 },
    { subject: 'System Thinking', score: sysScore, fullMark: 100 },
    { subject: 'Behavioral Fit', score: behScore, fullMark: 100 },
  ];

  const sortedCompetencies = [...competencies].sort((a, b) => b.score - a.score);
  const topComp = sortedCompetencies[0];
  const lowComp = sortedCompetencies[sortedCompetencies.length - 1];

  const strengths = [];
  const improvements = [];

  for (const q of qaPairs) {
    if (q.evaluation.score >= 7.0) {
      strengths.push(`${q.round}: Demonstrated strong command of ${q.evaluation.matchedConcepts.slice(0, 3).join(', ') || 'key concepts'} (${q.evaluation.score}/10).`);
    } else if (q.evaluation.score < 6.0) {
      improvements.push(`${q.round}: Missed key concepts (${q.evaluation.missedConcepts.slice(0, 3).join(', ') || 'depth & examples'}) — scored ${q.evaluation.score}/10.`);
    }
  }

  if (strengths.length === 0) {
    strengths.push(`Highest relative area was ${topComp.subject} (${topComp.score}/100).`);
  }
  if (improvements.length === 0) {
    improvements.push(`Continue sharpening ${lowComp.subject} (${lowComp.score}/100) for senior-level edge cases.`);
  }

  const confidence = Math.min(96, Math.max(68, 72 + Math.abs(overallScore - 60) * 0.6));

  const summary = `${candidate.name} completed a ${qaPairs.length}-question ${candidate.interviewMode} interview for the ${candidate.role} (${candidate.experienceLevel}) position, achieving an overall score of ${overallScore}/100. Strongest dimension: ${topComp.subject} (${topComp.score}%). Primary growth area: ${lowComp.subject} (${lowComp.score}%). Recommendation: ${decision}.`;

  return {
    overallScore,
    decision,
    badgeColor,
    confidence: Math.round(confidence),
    competencies,
    strengths: strengths.slice(0, 4),
    improvements: improvements.slice(0, 4),
    summary,
    nextSteps,
  };
}

export function generateCompositeReport({ candidate, requisition, rounds }) {
  const mcqScore = rounds.mcq?.scorePct ?? null;
  const codingScore = rounds.coding?.scorePct ?? null;

  const techPairs = rounds.technicalAi?.qaPairs || [];
  const behPairs = rounds.behavioralAi?.qaPairs || [];
  const allAiPairs = [...techPairs, ...behPairs];

  const avg = (arr) => (arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0);

  const techAiPct = techPairs.length ? Math.round(avg(techPairs.map((q) => q.evaluation.score)) * 10) : 0;
  const behAiPct = behPairs.length ? Math.round(avg(behPairs.map((q) => q.evaluation.score)) * 10) : 0;
  const commPct = allAiPairs.length ? Math.round(avg(allAiPairs.map((q) => q.evaluation.clarity)) * 10) : 0;

  // Weighted composite across completed rounds
  const weights = [];
  if (mcqScore !== null) weights.push({ val: mcqScore, w: 0.20 });
  if (codingScore !== null) weights.push({ val: codingScore, w: 0.30 });
  if (techPairs.length) weights.push({ val: techAiPct, w: 0.30 });
  if (behPairs.length) weights.push({ val: behAiPct, w: 0.20 });

  const totalW = weights.reduce((s, x) => s + x.w, 0) || 1;
  const overallScore = Math.round(weights.reduce((s, x) => s + x.val * (x.w / totalW), 0));

  const threshold = requisition?.passingThreshold || 70;
  let decision = 'NO HIRE';
  let badgeColor = 'red';
  let nextSteps = 'Do not advance to final offer. Share structured feedback on technical gaps.';

  if (overallScore >= Math.max(82, threshold + 12)) {
    decision = 'STRONG HIRE';
    badgeColor = 'emerald';
    nextSteps = `Strongly recommend extending an offer or fast-tracking ${candidate.name} to VP/CTO sign-off.`;
  } else if (overallScore >= threshold) {
    decision = 'HIRE';
    badgeColor = 'teal';
    nextSteps = `Meets hiring bar (${threshold}%+). Recommend advancing ${candidate.name} to offer review.`;
  } else if (overallScore >= threshold - 14) {
    decision = 'LEAN HIRE / HOLD';
    badgeColor = 'amber';
    nextSteps = `Borderline (${overallScore}% vs ${threshold}% bar). Recommend a targeted 30-min calibration call.`;
  }

  const competencies = [
    { subject: 'MCQ Fundamentals', score: mcqScore ?? 0, fullMark: 100 },
    { subject: 'Coding & Algorithms', score: codingScore ?? 0, fullMark: 100 },
    { subject: 'Technical AI', score: techAiPct, fullMark: 100 },
    { subject: 'Behavioral (STAR)', score: behAiPct, fullMark: 100 },
    { subject: 'Communication', score: commPct, fullMark: 100 },
  ];

  const strengths = [];
  const improvements = [];

  if (mcqScore !== null) {
    if (mcqScore >= 75) strengths.push(`Round 1 (MCQ Screening): Strong core fundamentals (${mcqScore}%).`);
    else improvements.push(`Round 1 (MCQ Screening): Scored ${mcqScore}%; review core concepts.`);
  }
  if (codingScore !== null) {
    if (codingScore >= 75) strengths.push(`Round 2 (Coding Challenge): Passed ${rounds.coding.passedCount}/${rounds.coding.totalCount} automated test cases (${codingScore}%).`);
    else improvements.push(`Round 2 (Coding Challenge): Passed ${rounds.coding.passedCount}/${rounds.coding.totalCount} test cases; work on edge cases & complexity.`);
  }
  for (const q of allAiPairs) {
    if (q.evaluation.score >= 7.5) {
      strengths.push(`${q.round}: Strong command of ${q.evaluation.matchedConcepts.slice(0, 3).join(', ') || 'key concepts'} (${q.evaluation.score}/10).`);
    } else if (q.evaluation.score < 6.0) {
      improvements.push(`${q.round}: Needs deeper coverage of ${q.evaluation.missedConcepts.slice(0, 3).join(', ') || 'trade-offs'} (${q.evaluation.score}/10).`);
    }
  }

  if (!strengths.length) strengths.push('Completed all assigned assessment stages.');
  if (!improvements.length) improvements.push('Continue practicing large-scale distributed system edge cases.');

  const confidence = Math.min(97, Math.max(70, 74 + Math.abs(overallScore - threshold) * 0.7));
  const summary = `${candidate.name} completed the multi-round assessment for ${requisition?.title || candidate.role} (${requisition?.level || 'Standard'}) with a composite score of ${overallScore}/100 (Hiring Bar: ${threshold}/100). Recommendation: ${decision}.`;

  return {
    overallScore,
    decision,
    badgeColor,
    confidence: Math.round(confidence),
    competencies,
    strengths: strengths.slice(0, 5),
    improvements: improvements.slice(0, 5),
    summary,
    nextSteps,
  };
}
