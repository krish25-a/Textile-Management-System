import React, { useState } from 'react';
import {
  Users, TrendingUp, Award, Briefcase, Search, PlusCircle,
  Eye, Trash2, CheckCircle2, AlertTriangle, XCircle, Sparkles
} from 'lucide-react';

export default function Dashboard({ interviews, onStartNew, onViewReport, onDeleteInterview }) {
  const [search, setSearch] = useState('');
  const [filterDecision, setFilterDecision] = useState('ALL');

  const total = interviews.length;
  const hiredCount = interviews.filter(
    (i) => i.report.decision === 'STRONG HIRE' || i.report.decision === 'HIRE'
  ).length;
  const hireRate = total ? Math.round((hiredCount / total) * 100) : 0;
  const avgScore = total
    ? Math.round(interviews.reduce((sum, i) => sum + i.report.overallScore, 0) / total)
    : 0;

  const roleCounts = interviews.reduce((acc, i) => {
    acc[i.candidate.role] = (acc[i.candidate.role] || 0) + 1;
    return acc;
  }, {});
  const topRole = Object.entries(roleCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || '—';

  const filtered = interviews.filter((i) => {
    const matchesSearch =
      i.candidate.name.toLowerCase().includes(search.toLowerCase()) ||
      i.candidate.role.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filterDecision === 'ALL' || i.report.decision === filterDecision;
    return matchesSearch && matchesFilter;
  });

  const decisionBadge = (decision) => {
    if (decision === 'STRONG HIRE')
      return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30';
    if (decision === 'HIRE')
      return 'bg-teal-500/15 text-teal-300 border-teal-500/30';
    if (decision === 'LEAN HIRE / HOLD')
      return 'bg-amber-500/15 text-amber-300 border-amber-500/30';
    return 'bg-red-500/15 text-red-300 border-red-500/30';
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-8">
      {/* Hero Banner */}
      <div className="flex flex-col gap-4 rounded-2xl border border-indigo-500/20 bg-gradient-to-r from-indigo-950/60 via-slate-900 to-cyan-950/40 p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/15 px-3 py-1 text-xs font-medium text-indigo-300 border border-indigo-500/30 mb-2">
            <Sparkles className="h-3.5 w-3.5" />
            Recruiter & Interviewer Command Center
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">Candidate Assessments</h1>
          <p className="mt-1 text-sm text-slate-400">
            Launch autonomous AI interviews, inspect competency reports, and review hiring recommendations.
          </p>
        </div>
        <button
          onClick={onStartNew}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:from-indigo-500 hover:to-violet-500 self-start sm:self-auto"
        >
          <PlusCircle className="h-4 w-4" />
          Conduct New Interview
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Total Interviews</span>
            <Users className="h-4 w-4 text-indigo-400" />
          </div>
          <div className="mt-2 text-3xl font-bold text-white">{total}</div>
          <div className="mt-1 text-xs text-slate-500">Persisted in local database</div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>AI Hire Rate</span>
            <TrendingUp className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="mt-2 text-3xl font-bold text-emerald-400">{hireRate}%</div>
          <div className="mt-1 text-xs text-slate-500">{hiredCount} recommended for hire</div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Average Score</span>
            <Award className="h-4 w-4 text-cyan-400" />
          </div>
          <div className="mt-2 text-3xl font-bold text-white">{avgScore}<span className="text-base font-normal text-slate-500">/100</span></div>
          <div className="mt-1 text-xs text-slate-500">Across all competency rounds</div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Top Target Role</span>
            <Briefcase className="h-4 w-4 text-violet-400" />
          </div>
          <div className="mt-2 truncate text-lg font-bold text-white">{topRole}</div>
          <div className="mt-1 text-xs text-slate-500">Most interviewed track</div>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search candidate name or role..."
            className="w-full rounded-xl border border-slate-800 bg-slate-900/80 py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {['ALL', 'STRONG HIRE', 'HIRE', 'LEAN HIRE / HOLD', 'NO HIRE'].map((f) => (
            <button
              key={f}
              onClick={() => setFilterDecision(f)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                filterDecision === f
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-white'
              }`}
            >
              {f === 'ALL' ? 'All' : f}
            </button>
          ))}
        </div>
      </div>

      {/* Candidate List */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/30 p-12 text-center">
          <p className="text-sm text-slate-400">No matching candidate interviews found.</p>
          <button
            onClick={onStartNew}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
          >
            <PlusCircle className="h-4 w-4" />
            Start First Interview
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="group flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/60 p-5 transition hover:border-indigo-500/40 hover:bg-slate-900/90"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-bold text-white">{item.candidate.name}</h3>
                    <p className="text-xs text-slate-400">{item.candidate.role}</p>
                    <p className="text-[11px] text-slate-500">{item.candidate.experienceLevel}</p>
                  </div>
                  <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl border border-slate-700 bg-slate-950">
                    <span className="text-base font-extrabold text-white">{item.report.overallScore}</span>
                    <span className="text-[9px] text-slate-500">SCORE</span>
                  </div>
                </div>

                <div className="mt-3">
                  <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${decisionBadge(item.report.decision)}`}>
                    {item.report.decision === 'NO HIRE' ? (
                      <XCircle className="h-3 w-3" />
                    ) : item.report.decision === 'LEAN HIRE / HOLD' ? (
                      <AlertTriangle className="h-3 w-3" />
                    ) : (
                      <CheckCircle2 className="h-3 w-3" />
                    )}
                    {item.report.decision}
                  </span>
                </div>

                {item.candidate.extractedSkills?.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1">
                    {item.candidate.extractedSkills.slice(0, 4).map((s) => (
                      <span key={s} className="rounded bg-slate-800 px-2 py-0.5 text-[10px] text-slate-300">
                        {s}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-slate-800/80 pt-3">
                <span className="text-[11px] text-slate-500">
                  {new Date(item.createdAt).toLocaleDateString()}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => onDeleteInterview(item.id)}
                    className="rounded-lg p-1.5 text-slate-500 transition hover:bg-red-500/10 hover:text-red-400"
                    title="Delete record"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => onViewReport(item)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600/15 px-3 py-1.5 text-xs font-semibold text-indigo-300 border border-indigo-500/30 transition hover:bg-indigo-600 hover:text-white"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    View Report
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
