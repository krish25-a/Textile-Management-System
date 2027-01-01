import React, { useState } from 'react';
import {
  User, Mail, Briefcase, Layers, FileText, Play, Sparkles,
  Upload, CheckCircle2, Code2, Cpu, Database, Cloud, Terminal
} from 'lucide-react';

const ROLES = [
  { name: 'Full Stack Developer', icon: Layers, desc: 'React, APIs, Databases, System Design' },
  { name: 'Backend Engineer', icon: Database, desc: 'SQL/NoSQL, Concurrency, Rate Limiting' },
  { name: 'Frontend Engineer', icon: Code2, desc: 'JS Internals, React, Web Vitals, A11y' },
  { name: 'Data Scientist / ML Engineer', icon: Cpu, desc: 'ML Theory, Metrics, Pipelines, RAG' },
  { name: 'DevOps & Cloud Engineer', icon: Cloud, desc: 'Docker, K8s, Terraform, Observability' },
];

const LEVELS = ['Intern / Fresher', 'Junior (1-2 yrs)', 'Mid-Level (3-5 yrs)'];
const MODES = ['Technical + Behavioral', 'Technical Deep-Dive', 'HR & Behavioral'];

const SAMPLE_RESUME = `Karan Mehta — B.Tech Computer Science (2026)
Skills: React, TypeScript, Node.js, Express, PostgreSQL, Redis, Docker, AWS, Tailwind CSS, Git
Projects:
1. Real-Time Code Collaboration Platform: Built using React, WebSockets, Node.js, and Redis Pub/Sub supporting 500+ concurrent editors.
2. E-Commerce Microservices API: Designed REST APIs with JWT + HttpOnly refresh token auth, PostgreSQL indexing, and Docker Compose.`;

export default function SetupInterview({ onStartInterview, loading }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('Full Stack Developer');
  const [experienceLevel, setExperienceLevel] = useState('Intern / Fresher');
  const [interviewMode, setInterviewMode] = useState('Technical + Behavioral');
  const [resumeText, setResumeText] = useState('');
  const [error, setError] = useState('');

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setResumeText(String(ev.target?.result || '').slice(0, 6000));
    };
    reader.readAsText(file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter the candidate name.');
      return;
    }
    setError('');
    onStartInterview({
      name: name.trim(),
      email: email.trim() || `${name.trim().toLowerCase().replace(/\s+/g, '.')}@candidate.edu`,
      role,
      experienceLevel,
      interviewMode,
      resumeText,
    });
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      {/* Header */}
      <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-300 border border-indigo-500/20 mb-3">
            <Sparkles className="h-3.5 w-3.5" />
            AI-Powered Adaptive Assessment
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-white">Configure New Interview</h1>
          <p className="mt-1 text-sm text-slate-400">
            The AI agent will tailor questions to the target role, experience level, and extracted resume skills.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setName('Karan Mehta');
            setEmail('karan.mehta@college.edu');
            setRole('Full Stack Developer');
            setExperienceLevel('Intern / Fresher');
            setInterviewMode('Technical + Behavioral');
            setResumeText(SAMPLE_RESUME);
          }}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-300 transition hover:border-indigo-500/50 hover:text-white self-start sm:self-auto"
        >
          <Terminal className="h-3.5 w-3.5 text-cyan-400" />
          Auto-Fill Demo Candidate
        </button>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left 2 Columns */}
        <div className="space-y-6 lg:col-span-2">
          {/* Candidate Info Card */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 backdrop-blur-sm">
            <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-white">
              <User className="h-4 w-4 text-indigo-400" />
              Candidate Details
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-400">Full Name *</label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Ananya Gupta"
                    className="w-full rounded-xl border border-slate-700/80 bg-slate-950/80 py-2.5 pl-10 pr-3 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-400">Email Address</label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="ananya@college.edu"
                    className="w-full rounded-xl border border-slate-700/80 bg-slate-950/80 py-2.5 pl-10 pr-3 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Target Role Selection */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 backdrop-blur-sm">
            <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-white">
              <Briefcase className="h-4 w-4 text-indigo-400" />
              Target Role
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {ROLES.map((r) => {
                const Icon = r.icon;
                const selected = role === r.name;
                return (
                  <button
                    key={r.name}
                    type="button"
                    onClick={() => setRole(r.name)}
                    className={`flex items-start gap-3 rounded-xl border p-3.5 text-left transition-all ${
                      selected
                        ? 'border-indigo-500 bg-indigo-500/10 shadow-md shadow-indigo-500/10'
                        : 'border-slate-800 bg-slate-950/50 hover:border-slate-700'
                    }`}
                  >
                    <div className={`mt-0.5 rounded-lg p-2 ${selected ? 'bg-indigo-500 text-white' : 'bg-slate-800 text-slate-400'}`}>
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-semibold text-white">{r.name}</div>
                      <div className="mt-0.5 text-xs text-slate-400">{r.desc}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Resume / Skills Context */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 backdrop-blur-sm">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-base font-semibold text-white">
                <FileText className="h-4 w-4 text-indigo-400" />
                Resume / Skills Context <span className="text-xs font-normal text-slate-400">(Optional)</span>
              </h2>
              <label className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:bg-slate-800 hover:text-white">
                <Upload className="h-3.5 w-3.5" />
                Upload .txt / .md
                <input type="file" accept=".txt,.md" onChange={handleFileUpload} className="hidden" />
              </label>
            </div>
            <textarea
              rows={4}
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
              placeholder="Paste candidate resume or key skills (e.g., React, Node.js, Python, Docker, SQL). The AI agent will automatically extract skills and inject a tailored Resume Deep-Dive question..."
              className="w-full rounded-xl border border-slate-700/80 bg-slate-950/80 p-3 text-sm text-slate-200 placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>
        </div>

        {/* Right Column: Level, Mode & Launch */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 backdrop-blur-sm space-y-5">
            <div>
              <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-400">
                Experience Level
              </label>
              <div className="space-y-2">
                {LEVELS.map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setExperienceLevel(lvl)}
                    className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-sm font-medium transition ${
                      experienceLevel === lvl
                        ? 'border-indigo-500 bg-indigo-500/15 text-white'
                        : 'border-slate-800 bg-slate-950/50 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                    }`}
                  >
                    <span>{lvl}</span>
                    {experienceLevel === lvl && <CheckCircle2 className="h-4 w-4 text-indigo-400" />}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-400">
                Interview Mode
              </label>
              <div className="space-y-2">
                {MODES.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setInterviewMode(m)}
                    className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-sm font-medium transition ${
                      interviewMode === m
                        ? 'border-cyan-500 bg-cyan-500/10 text-white'
                        : 'border-slate-800 bg-slate-950/50 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                    }`}
                  >
                    <span>{m}</span>
                    {interviewMode === m && <CheckCircle2 className="h-4 w-4 text-cyan-400" />}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-xl bg-slate-950/80 p-4 border border-slate-800/80 text-xs text-slate-400 space-y-1.5">
              <div className="font-semibold text-slate-200">What the AI Agent will do:</div>
              <p>• Conduct 4–5 adaptive multi-round questions</p>
              <p>• Probe deeper with follow-ups if answers lack depth</p>
              <p>• Support live Voice (TTS + Mic) & Text input</p>
              <p>• Generate Radar Chart & Hire / No-Hire Report</p>
            </div>

            {error && (
              <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-300">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:from-indigo-500 hover:to-violet-500 disabled:opacity-60"
            >
              <Play className="h-4 w-4 fill-current" />
              {loading ? 'Preparing AI Agent...' : 'Start Live AI Interview'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
