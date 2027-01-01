import React, { useState } from 'react';
import {
  Award, CheckCircle2, XCircle, AlertTriangle, Printer, Download,
  ArrowLeft, ChevronDown, ChevronUp, Sparkles, Clock, ShieldCheck, Lightbulb
} from 'lucide-react';
import {
  ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis,
  PolarRadiusAxis, Radar, BarChart, Bar, XAxis, YAxis, Tooltip, Cell
} from 'recharts';

export default function PerformanceReport({ interview, onBack }) {
  const [expandedIdx, setExpandedIdx] = useState(0);
  const { candidate, report, qaPairs, durationSeconds, createdAt } = interview;

  const badgeStyles = {
    emerald: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
    teal: 'bg-teal-500/15 text-teal-300 border-teal-500/40',
    amber: 'bg-amber-500/15 text-amber-300 border-amber-500/40',
    red: 'bg-red-500/15 text-red-300 border-red-500/40',
  };

  const decisionIcon = {
    'STRONG HIRE': <CheckCircle2 className="h-6 w-6 text-emerald-400" />,
    'HIRE': <CheckCircle2 className="h-6 w-6 text-teal-400" />,
    'LEAN HIRE / HOLD': <AlertTriangle className="h-6 w-6 text-amber-400" />,
    'NO HIRE': <XCircle className="h-6 w-6 text-red-400" />,
  };

  const barColors = ['#6366f1', '#06b6d4', '#10b981', '#8b5cf6', '#f59e0b'];

  const handleExportJSON = () => {
    const blob = new Blob([JSON.stringify(interview, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${candidate.name.replace(/\s+/g, '_')}_HireMind_Report.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const mins = Math.floor((durationSeconds || 0) / 60);
  const secs = (durationSeconds || 0) % 60;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-6">
      {/* Top Action Bar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-300 transition hover:border-slate-700 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportJSON}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-300 transition hover:border-indigo-500/50 hover:text-white"
          >
            <Download className="h-4 w-4 text-cyan-400" />
            Export JSON
          </button>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-500"
          >
            <Printer className="h-4 w-4" />
            Print / Save PDF
          </button>
        </div>
      </div>

      {/* Hero Decision Card */}
      <div className="print-card relative overflow-hidden rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950/40 p-6 sm:p-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1 text-xs font-bold tracking-wider ${badgeStyles[report.badgeColor] || badgeStyles.teal}`}>
                {decisionIcon[report.decision]}
                AI RECOMMENDATION: {report.decision}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-800/80 px-2.5 py-1 text-xs text-slate-300 border border-slate-700">
                <ShieldCheck className="h-3.5 w-3.5 text-indigo-400" />
                {report.confidence}% AI Confidence
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold text-white">{candidate.name}</h1>
            <p className="text-sm text-slate-400">
              {candidate.role} • {candidate.experienceLevel} • {candidate.interviewMode}
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5 text-cyan-400" />
                Duration: {mins}m {secs}s
              </span>
              <span>Date: {new Date(createdAt).toLocaleDateString()}</span>
            </div>
          </div>

          {/* Overall Score Circle */}
          <div className="flex items-center gap-5 self-start md:self-auto">
            <div className="relative flex h-28 w-28 flex-col items-center justify-center rounded-2xl border border-indigo-500/30 bg-slate-950/80 shadow-inner">
              <span className="text-4xl font-extrabold text-white">{report.overallScore}</span>
              <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400">out of 100</span>
            </div>
          </div>
        </div>

        {/* Executive Summary & Next Steps */}
        <div className="mt-6 grid grid-cols-1 gap-4 border-t border-slate-800/80 pt-5 md:grid-cols-2">
          <div className="rounded-xl bg-slate-950/60 p-4 border border-slate-800/70">
            <div className="mb-1 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-indigo-300">
              <Sparkles className="h-3.5 w-3.5" />
              Executive Summary
            </div>
            <p className="text-sm leading-relaxed text-slate-300">{report.summary}</p>
          </div>
          <div className="rounded-xl bg-slate-950/60 p-4 border border-slate-800/70">
            <div className="mb-1 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-cyan-300">
              <Award className="h-3.5 w-3.5" />
              Recommended Next Steps
            </div>
            <p className="text-sm leading-relaxed text-slate-300">{report.nextSteps}</p>
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Radar Chart */}
        <div className="print-card rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
          <h2 className="mb-4 text-base font-semibold text-white">Competency Radar</h2>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={report.competencies}>
                <PolarGrid stroke="#334155" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#cbd5e1', fontSize: 11 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 10 }} />
                <Radar
                  name={candidate.name}
                  dataKey="score"
                  stroke="#818cf8"
                  fill="#6366f1"
                  fillOpacity={0.35}
                />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#f8fafc' }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Bar Chart Breakdown */}
        <div className="print-card rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
          <h2 className="mb-4 text-base font-semibold text-white">Dimension Scores (0–100)</h2>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={report.competencies} layout="vertical" margin={{ left: 20, right: 20 }}>
                <XAxis type="number" domain={[0, 100]} tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <YAxis type="category" dataKey="subject" width={115} tick={{ fill: '#cbd5e1', fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#f8fafc' }}
                />
                <Bar dataKey="score" radius={[0, 6, 6, 0]} barSize={22}>
                  {report.competencies.map((_, idx) => (
                    <Cell key={idx} fill={barColors[idx % barColors.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Strengths & Improvements */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="print-card rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-6">
          <h3 className="mb-3 flex items-center gap-2 text-base font-semibold text-emerald-300">
            <CheckCircle2 className="h-4 w-4" />
            Key Strengths Observed
          </h3>
          <ul className="space-y-2.5 text-sm text-slate-300">
            {report.strengths.map((s, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="print-card rounded-2xl border border-amber-500/20 bg-amber-500/5 p-6">
          <h3 className="mb-3 flex items-center gap-2 text-base font-semibold text-amber-300">
            <AlertTriangle className="h-4 w-4" />
            Areas for Improvement
          </h3>
          <ul className="space-y-2.5 text-sm text-slate-300">
            {report.improvements.map((imp, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
                <span>{imp}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Question-by-Question Deep Dive */}
      <div className="print-card rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
        <h2 className="mb-4 text-base font-semibold text-white">Question-by-Question Evaluation</h2>
        <div className="space-y-3">
          {qaPairs.map((qa, idx) => {
            const isOpen = expandedIdx === idx;
            const scoreColor =
              qa.evaluation.score >= 7.5
                ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                : qa.evaluation.score >= 5.5
                ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                : 'bg-red-500/15 text-red-300 border-red-500/30';

            return (
              <div key={qa.id || idx} className="rounded-xl border border-slate-800 bg-slate-950/60 overflow-hidden">
                <button
                  type="button"
                  onClick={() => setExpandedIdx(isOpen ? -1 : idx)}
                  className="flex w-full items-center justify-between gap-4 p-4 text-left transition hover:bg-slate-900/60"
                >
                  <div className="min-w-0 flex-1">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-indigo-400">
                      Q{idx + 1} • {qa.round}
                    </div>
                    <div className="mt-0.5 text-sm font-medium text-white line-clamp-1">{qa.question}</div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className={`rounded-lg border px-2.5 py-1 text-xs font-bold ${scoreColor}`}>
                      {qa.evaluation.score} / 10
                    </span>
                    {isOpen ? <ChevronUp className="h-4 w-4 text-slate-400" /> : <ChevronDown className="h-4 w-4 text-slate-400" />}
                  </div>
                </button>

                {isOpen && (
                  <div className="border-t border-slate-800/80 p-4 space-y-3 text-sm">
                    <div>
                      <div className="text-xs font-semibold text-slate-400">Question:</div>
                      <p className="mt-0.5 text-slate-200">{qa.question}</p>
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-slate-400">Candidate Answer:</div>
                      <p className="mt-0.5 rounded-lg bg-slate-900 p-3 text-slate-300 border border-slate-800">{qa.answer}</p>
                    </div>
                    {qa.followUpQuestion && (
                      <div className="rounded-lg bg-amber-500/5 p-3 border border-amber-500/20 space-y-1.5">
                        <div className="text-xs font-semibold text-amber-300">Adaptive Follow-Up: {qa.followUpQuestion}</div>
                        <p className="text-slate-300">{qa.followUpAnswer}</p>
                      </div>
                    )}
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 pt-1">
                      <div className="rounded-lg bg-indigo-500/10 p-3 border border-indigo-500/20">
                        <div className="text-xs font-semibold text-indigo-300">AI Evaluation Feedback</div>
                        <p className="mt-1 text-xs text-slate-300">{qa.evaluation.feedback}</p>
                      </div>
                      {qa.idealHint && (
                        <div className="rounded-lg bg-slate-900 p-3 border border-slate-800">
                          <div className="flex items-center gap-1 text-xs font-semibold text-cyan-300">
                            <Lightbulb className="h-3.5 w-3.5" />
                            Ideal Rubric Benchmark
                          </div>
                          <p className="mt-1 text-xs text-slate-400">{qa.idealHint}</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
