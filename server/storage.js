import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { hashPassword } from './auth.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, 'data');
const DB_PATH = path.join(DATA_DIR, 'db_v2.json');

function createInitialDb() {
  const demoPass = hashPassword('demo123');
  return {
    users: [
      {
        id: 'usr_interviewer_1',
        name: 'Dr. Meera Kulkarni',
        email: 'interviewer@hiremind.io',
        passwordHash: demoPass,
        role: 'interviewer',
        title: 'Engineering Hiring Manager',
        department: 'Platform & Core Engineering',
      },
      {
        id: 'usr_candidate_1',
        name: 'Karan Mehta',
        email: 'candidate@hiremind.io',
        passwordHash: demoPass,
        role: 'candidate',
        title: 'B.Tech CS Final Year',
        skills: ['React', 'Node.js', 'PostgreSQL', 'Redis', 'Docker'],
      },
      {
        id: 'usr_candidate_2',
        name: 'Aarav Sharma',
        email: 'aarav.sharma@college.edu',
        passwordHash: demoPass,
        role: 'candidate',
        title: 'Software Engineer',
        skills: ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'AWS'],
      },
      {
        id: 'usr_candidate_3',
        name: 'Priya Nair',
        email: 'priya.nair@college.edu',
        passwordHash: demoPass,
        role: 'candidate',
        title: 'ML Engineer',
        skills: ['Python', 'PyTorch', 'Scikit-learn', 'SQL', 'RAG'],
      },
      {
        id: 'usr_candidate_4',
        name: 'Rohan Verma',
        email: 'rohan.verma@college.edu',
        passwordHash: demoPass,
        role: 'candidate',
        title: 'Backend Developer',
        skills: ['Node.js', 'MongoDB', 'Express'],
      },
    ],
    sessions: {},
    requisitions: [
      {
        id: 'req_fs_1',
        title: 'Full Stack Developer',
        department: 'Product Engineering',
        level: 'Junior (1-2 yrs)',
        location: 'Bengaluru / Hybrid',
        passingThreshold: 70,
        requiredSkills: ['React', 'Node.js', 'SQL', 'Redis', 'REST APIs'],
        description: 'Build scalable React web applications and resilient Node.js/PostgreSQL microservices.',
        createdBy: 'usr_interviewer_1',
        createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
        status: 'OPEN',
      },
      {
        id: 'req_be_1',
        title: 'Backend Engineer',
        department: 'Core Infrastructure',
        level: 'Mid-Level (3-5 yrs)',
        location: 'Remote',
        passingThreshold: 72,
        requiredSkills: ['PostgreSQL', 'Redis', 'Distributed Systems', 'Rate Limiting', 'Docker'],
        description: 'Design high-throughput API gateways, distributed rate limiters, and fault-tolerant data pipelines.',
        createdBy: 'usr_interviewer_1',
        createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
        status: 'OPEN',
      },
      {
        id: 'req_ml_1',
        title: 'Data Scientist / ML Engineer',
        department: 'Applied AI',
        level: 'Intern / Fresher',
        location: 'Hyderabad / Hybrid',
        passingThreshold: 68,
        requiredSkills: ['Python', 'PyTorch', 'Scikit-learn', 'RAG', 'Evaluation Metrics'],
        description: 'Develop predictive ML models and RAG pipelines with rigorous offline & online evaluation.',
        createdBy: 'usr_interviewer_1',
        createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
        status: 'OPEN',
      },
    ],
    applications: [
      {
        id: 'app_seed_1',
        candidateId: 'usr_candidate_2',
        candidateName: 'Aarav Sharma',
        candidateEmail: 'aarav.sharma@college.edu',
        requisitionId: 'req_fs_1',
        role: 'Full Stack Developer',
        experienceLevel: 'Junior (1-2 yrs)',
        resumeText: 'React, TypeScript, Node.js, PostgreSQL, Redis, AWS',
        extractedSkills: ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'Redis', 'AWS'],
        status: 'COMPLETED',
        createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
        updatedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
        rounds: {
          mcq: { status: 'COMPLETED', scorePct: 80, correctCount: 4, totalCount: 5, completedAt: new Date(Date.now() - 86400000 * 2).toISOString() },
          coding: {
            status: 'COMPLETED',
            scorePct: 100,
            passedCount: 4,
            totalCount: 4,
            code: `function twoSum(nums, target) {\n  const seen = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    const comp = target - nums[i];\n    if (seen.has(comp)) return [seen.get(comp), i];\n    seen.set(nums[i], i);\n  }\n  return [];\n}`,
            results: [
              { label: 'Standard pair', passed: true, expected: '[0,1]', actual: '[0,1]' },
              { label: 'Unordered array', passed: true, expected: '[1,2]', actual: '[1,2]' },
              { label: 'Duplicate values', passed: true, expected: '[0,1]', actual: '[0,1]' },
              { label: 'Negative numbers', passed: true, expected: '[2,3]', actual: '[2,3]' },
            ],
            completedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
          },
          technicalAi: {
            status: 'COMPLETED',
            scorePct: 86,
            qaPairs: [
              {
                id: 'q_1',
                round: 'Core Technical',
                category: 'technical',
                question: 'Explain how the browser renders a web page and how React Virtual DOM fits in.',
                answer: 'Browser parses HTML to DOM and CSS to CSSOM, builds Render Tree, computes Layout and Paints. React diffs Virtual DOM nodes to batch minimal updates.',
                evaluation: { score: 8.6, technicalAccuracy: 8.8, depth: 8.4, clarity: 8.6, matchedConcepts: ['dom', 'cssom', 'render tree', 'layout', 'virtual dom'], missedConcepts: [], feedback: 'Strong structured explanation.' },
              },
            ],
            completedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
          },
          behavioralAi: {
            status: 'COMPLETED',
            scorePct: 84,
            qaPairs: [
              {
                id: 'q_beh_1',
                round: 'Behavioral (STAR)',
                category: 'behavioral',
                question: 'Tell me about a time you faced a difficult bug or tight deadline.',
                answer: 'During our capstone project, our auth service had a token race condition. I reproduced it with concurrent tests, added an atomic lock, and we launched on time.',
                evaluation: { score: 8.4, technicalAccuracy: 8.2, depth: 8.4, clarity: 8.6, matchedConcepts: ['action', 'result', 'tested'], missedConcepts: [], feedback: 'Clear STAR structure and ownership.' },
              },
            ],
            completedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
          },
        },
        report: {
          overallScore: 89,
          decision: 'STRONG HIRE',
          badgeColor: 'emerald',
          confidence: 91,
          competencies: [
            { subject: 'MCQ Fundamentals', score: 80, fullMark: 100 },
            { subject: 'Coding & Algorithms', score: 100, fullMark: 100 },
            { subject: 'Technical AI', score: 86, fullMark: 100 },
            { subject: 'Behavioral (STAR)', score: 84, fullMark: 100 },
            { subject: 'Communication', score: 86, fullMark: 100 },
          ],
          strengths: [
            'Round 1 (MCQ Screening): Strong core fundamentals (80%).',
            'Round 2 (Coding Challenge): Passed 4/4 automated test cases (100%).',
            'Core Technical: Strong command of DOM, CSSOM, Virtual DOM (8.6/10).',
          ],
          improvements: ['Continue practicing large-scale distributed system edge cases.'],
          summary: 'Aarav Sharma completed all 4 rounds for Full Stack Developer with a composite score of 89/100 (Hiring Bar: 70/100). Recommendation: STRONG HIRE.',
          nextSteps: 'Strongly recommend extending an offer or fast-tracking Aarav Sharma to VP/CTO sign-off.',
        },
        interviewerReview: {
          decisionOverride: 'APPROVED_HIRE',
          notes: 'Clean O(n) Two Sum implementation and clear explanation of React reconciliation. Approved for offer.',
          reviewedBy: 'Dr. Meera Kulkarni',
          reviewedAt: new Date(Date.now() - 86400000).toISOString(),
        },
      },
      {
        id: 'app_seed_2',
        candidateId: 'usr_candidate_3',
        candidateName: 'Priya Nair',
        candidateEmail: 'priya.nair@college.edu',
        requisitionId: 'req_ml_1',
        role: 'Data Scientist / ML Engineer',
        experienceLevel: 'Intern / Fresher',
        resumeText: 'Python, PyTorch, Pandas, Scikit-learn, SQL, RAG',
        extractedSkills: ['Python', 'PyTorch', 'Pandas', 'Scikit-learn', 'SQL', 'RAG'],
        status: 'COMPLETED',
        createdAt: new Date(Date.now() - 86400000).toISOString(),
        updatedAt: new Date(Date.now() - 86400000).toISOString(),
        rounds: {
          mcq: { status: 'COMPLETED', scorePct: 80, correctCount: 4, totalCount: 5, completedAt: new Date(Date.now() - 86400000).toISOString() },
          coding: {
            status: 'COMPLETED',
            scorePct: 100,
            passedCount: 3,
            totalCount: 3,
            code: `function computeF1(yTrue, yPred) {\n  let tp = 0, fp = 0, fn = 0;\n  for (let i = 0; i < yTrue.length; i++) {\n    if (yTrue[i] === 1 && yPred[i] === 1) tp++;\n    else if (yTrue[i] === 0 && yPred[i] === 1) fp++;\n    else if (yTrue[i] === 1 && yPred[i] === 0) fn++;\n  }\n  if (!tp) return 0;\n  const p = tp / (tp + fp), r = tp / (tp + fn);\n  return Number(((2 * p * r) / (p + r)).toFixed(4));\n}`,
            results: [
              { label: 'Balanced case', passed: true, expected: '0.6667', actual: '0.6667' },
              { label: 'Perfect prediction', passed: true, expected: '1', actual: '1' },
              { label: 'Zero true positives', passed: true, expected: '0', actual: '0' },
            ],
            completedAt: new Date(Date.now() - 86400000).toISOString(),
          },
          technicalAi: {
            status: 'COMPLETED',
            scorePct: 77,
            qaPairs: [
              {
                id: 'q_ml_1',
                round: 'Core ML Theory',
                category: 'technical',
                question: 'Explain the bias-variance tradeoff and how to fix overfitting vs underfitting.',
                answer: 'High bias is underfitting fixed by model complexity; high variance is overfitting fixed with L1/L2 regularization, dropout, and cross-validation.',
                evaluation: { score: 7.7, technicalAccuracy: 8.0, depth: 7.4, clarity: 7.7, matchedConcepts: ['bias', 'variance', 'regularization', 'dropout'], missedConcepts: [], feedback: 'Solid foundational answer.' },
              },
            ],
            completedAt: new Date(Date.now() - 86400000).toISOString(),
          },
          behavioralAi: {
            status: 'COMPLETED',
            scorePct: 74,
            qaPairs: [
              {
                id: 'q_ml_beh',
                round: 'Behavioral (STAR)',
                category: 'behavioral',
                question: 'Tell me about a time a model did not perform as expected.',
                answer: 'Our churn model had data leakage from a future timestamp column. I audited the feature pipeline, removed the leaky feature, and re-evaluated with time-based splits.',
                evaluation: { score: 7.4, technicalAccuracy: 7.6, depth: 7.2, clarity: 7.5, matchedConcepts: ['data', 'debug', 'result'], missedConcepts: [], feedback: 'Good root-cause awareness.' },
              },
            ],
            completedAt: new Date(Date.now() - 86400000).toISOString(),
          },
        },
        report: {
          overallScore: 84,
          decision: 'STRONG HIRE',
          badgeColor: 'emerald',
          confidence: 88,
          competencies: [
            { subject: 'MCQ Fundamentals', score: 80, fullMark: 100 },
            { subject: 'Coding & Algorithms', score: 100, fullMark: 100 },
            { subject: 'Technical AI', score: 77, fullMark: 100 },
            { subject: 'Behavioral (STAR)', score: 74, fullMark: 100 },
            { subject: 'Communication', score: 76, fullMark: 100 },
          ],
          strengths: [
            'Round 1 (MCQ Screening): Strong core fundamentals (80%).',
            'Round 2 (Coding Challenge): Passed 3/3 automated test cases (100%).',
            'Core ML Theory: Clear grasp of bias-variance tradeoff (7.7/10).',
          ],
          improvements: ['Elaborate more on production ML monitoring & drift detection.'],
          summary: 'Priya Nair completed all 4 rounds for Data Scientist / ML Engineer with a composite score of 84/100 (Hiring Bar: 68/100). Recommendation: STRONG HIRE.',
          nextSteps: 'Strongly recommend extending an internship/fresher offer to Priya Nair.',
        },
        interviewerReview: null,
      },
      {
        id: 'app_seed_3',
        candidateId: 'usr_candidate_4',
        candidateName: 'Rohan Verma',
        candidateEmail: 'rohan.verma@college.edu',
        requisitionId: 'req_be_1',
        role: 'Backend Engineer',
        experienceLevel: 'Mid-Level (3-5 yrs)',
        resumeText: 'Node.js, MongoDB, Express',
        extractedSkills: ['Node.js', 'MongoDB', 'Express'],
        status: 'COMPLETED',
        createdAt: new Date(Date.now() - 3600000 * 10).toISOString(),
        updatedAt: new Date(Date.now() - 3600000 * 10).toISOString(),
        rounds: {
          mcq: { status: 'COMPLETED', scorePct: 40, correctCount: 2, totalCount: 5, completedAt: new Date(Date.now() - 3600000 * 10).toISOString() },
          coding: {
            status: 'COMPLETED',
            scorePct: 33,
            passedCount: 1,
            totalCount: 3,
            code: `function allowRequests(timestamps, windowMs, limit) {\n  return timestamps.map((_, i) => i < limit);\n}`,
            results: [
              { label: 'Burst then window reset', passed: false, expected: '[true,true,false,true]', actual: '[true,true,false,false]' },
              { label: 'Exact boundary', passed: false, expected: '[true,true,true]', actual: '[true,true,false]' },
              { label: 'Limit of 1', passed: false, expected: '[true,false,false,true]', actual: '[true,false,false,false]' },
            ],
            completedAt: new Date(Date.now() - 3600000 * 10).toISOString(),
          },
          technicalAi: {
            status: 'COMPLETED',
            scorePct: 45,
            qaPairs: [
              {
                id: 'q_be_1',
                round: 'Core Technical',
                category: 'technical',
                question: 'Compare SQL and NoSQL databases and explain ACID properties.',
                answer: 'SQL uses tables and NoSQL uses JSON. NoSQL is faster.',
                evaluation: { score: 4.5, technicalAccuracy: 4.2, depth: 3.8, clarity: 5.5, matchedConcepts: [], missedConcepts: ['acid', 'isolation', 'sharding'], feedback: 'Lacks depth on ACID transactions and trade-offs.' },
              },
            ],
            completedAt: new Date(Date.now() - 3600000 * 10).toISOString(),
          },
          behavioralAi: {
            status: 'COMPLETED',
            scorePct: 52,
            qaPairs: [
              {
                id: 'q_be_beh',
                round: 'Behavioral (STAR)',
                category: 'behavioral',
                question: 'Describe a technical disagreement you resolved.',
                answer: 'We discussed it in a meeting and went with the senior engineer’s idea.',
                evaluation: { score: 5.2, technicalAccuracy: 5.0, depth: 4.8, clarity: 5.8, matchedConcepts: ['team'], missedConcepts: ['data', 'trade-off'], feedback: 'Needs concrete data/trade-off reasoning.' },
              },
            ],
            completedAt: new Date(Date.now() - 3600000 * 10).toISOString(),
          },
        },
        report: {
          overallScore: 42,
          decision: 'NO HIRE',
          badgeColor: 'red',
          confidence: 92,
          competencies: [
            { subject: 'MCQ Fundamentals', score: 40, fullMark: 100 },
            { subject: 'Coding & Algorithms', score: 33, fullMark: 100 },
            { subject: 'Technical AI', score: 45, fullMark: 100 },
            { subject: 'Behavioral (STAR)', score: 52, fullMark: 100 },
            { subject: 'Communication', score: 56, fullMark: 100 },
          ],
          strengths: ['Completed all assigned assessment stages.'],
          improvements: [
            'Round 1 (MCQ Screening): Scored 40%; review database & distributed systems fundamentals.',
            'Round 2 (Coding Challenge): Sliding window logic failed boundary test cases.',
            'Core Technical: Missed ACID isolation and sharding trade-offs.',
          ],
          summary: 'Rohan Verma completed all 4 rounds for Backend Engineer with a composite score of 42/100 (Hiring Bar: 72/100). Recommendation: NO HIRE.',
          nextSteps: 'Do not advance to final offer. Share structured feedback on technical gaps.',
        },
        interviewerReview: null,
      },
    ],
  };
}

export function readDb() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    const initial = createInitialDb();
    fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2), 'utf-8');
    return initial;
  }
  return JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'));
}

export function writeDb(db) {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf-8');
}
