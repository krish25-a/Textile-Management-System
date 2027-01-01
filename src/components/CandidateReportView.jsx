import React, { useState } from 'react';
import {
  ArrowLeft, Printer, Download, CheckCircle2, AlertTriangle, XCircle,
  Code2, ShieldCheck, MessageSquare, Sparkles
} from 'lucide-react';
import {
  ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis,
  PolarRadiusAxis, Radar, BarChart, Bar, XAxis, YAxis, Tooltip, Cell
} from 'recharts';
import { apiFetch } from '../api';

export default function CandidateReportView({ application, userRole, onBack, onUpdated }) {
  const { report, rounds, candidateName, role, experienceLevel, interviewerReview } = application;

  const [decisionOverride, setDecisionOverride] = useState(
    interviewerReview?.decisionOverride || 'APPROVED_HIRE'
  );
  const [notes, setNotes] = useState(interviewerReview?.notes || '');
  const [savingReview, setSavingReview] = useState(false);
  const [savedBanner, setSavedBanner] = useState(false);

  const badgeStyles = {
    emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    teal: 'bg-teal-50 text-teal-700 border-teal-200',
    amber: 'bg-amber-50 text-amber-700 border-amber-200',
    red: 'bg-red-50 text-red-700 border-red-200',
  };

  const handleSaveReview = async (e) => {
    e.preventDefault();
    setSavingReview(true);
    setSavedBanner(false);
    try {
      const data = await apiFetch(`/api/applications/${application.id}/review`, {
        method: 'POST',
        body: JSON.stringify({ decisionOverride, notes }),
      });
      setSavedBanner(true);
      if (onUpdated) onUpdated(data.application);
    } catch (err) {
      alert(err.message);
    } finally {
      setSavingReview(false);
    }
  };

  const handleExportJSON = () => {
    const blob = new Blob([JSON.stringify(application, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${candidateName.replace(/\s+/g, '_')}_Assessment_Report.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const allAiPairs = [
    ...(rounds.technicalAi?.qaPairs || []),
    ...(rounds.behavioralAi?.qaPairs || []),
  ];

  const barColors = ['#2563eb', '#0891b2', '#059669', '#7c3aed', '#d97706'];

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportJSON}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Download className="h-4 w-4 text-slate-600" />
            Export JSON
          </button>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
          >
            <Printer className="h-4 w-4" />
            Print / Save PDF
          </button>
        </div>
      </div>

      {/* Summary Banner */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${badgeStyles[report.badgeColor] || badgeStyles.teal}`}>
                {report.decision === 'NO HIRE' ? <XCircle className="h-4 w-4" /> : report.decision === 'LEAN HIRE / HOLD' ? <AlertTriangle className="h-4 w-4" /> : <CheckCircle2 className="h-4 w-4" />}
                AI RECOMMENDATION: {report.decision}
              </span>
              <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 border border-slate-200">
                {report.confidence}% Confidence
              </span>
              {interviewerReview && (
                <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 border border-blue-200">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Human Decision: {interviewerReview.decisionOverride.replace(/_/g, ' ')}
                </span>
              )}
            </div>
            <h1 className="mt-3 text-2xl font-bold text-slate-900">{candidateName}</h1>
            <p className="text-sm text-slate-600">{role} • {experienceLevel}</p>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex h-24 w-24 flex-col items-center justify-center rounded-xl border border-slate-200 bg-slate-50">
              <span className="text-3xl font-extrabold text-slate-900">{report.overallScore}</span>
              <span className="text-[11px] font-medium text-slate-500">out of 100</span>
            </div>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 border-t border-slate-100 pt-5 md:grid-cols-2">
          <div className="rounded-lg bg-slate-50 p-4 border border-slate-200">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Executive Summary</div>
            <p className="text-sm text-slate-700 leading-relaxed">{report.summary}</p>
          </div>
          <div className="rounded-lg bg-slate-50 p-4 border border-slate-200">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Recommended Next Steps</div>
            <p className="text-sm text-slate-700 leading-relaxed">{report.nextSteps}</p>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="mb-4 text-sm font-bold text-slate-900">5-Dimension Competency Profile</h2>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={report.competencies}>
                <PolarGrid stroke="#e2e8f0" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#334155', fontSize: 11 }} />
                <PolarRadiusAxis domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 10 }} />
                <Radar name={candidateName} dataKey="score" stroke="#2563eb" fill="#2563eb" fillOpacity={0.25} />
                <Tooltip />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="mb-4 text-sm font-bold text-slate-900">Round-by-Round Breakdown (0–100)</h2>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={report.competencies} layout="vertical" margin={{ left: 25, right: 20 }}>
                <XAxis type="number" domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 11 }} />
                <YAxis type="category" dataKey="subject" width={120} tick={{ fill: '#334155', fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="score" radius={[0, 6, 6, 0]} barSize={20}>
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
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-5">
          <h3 className="mb-2.5 flex items-center gap-2 text-sm font-bold text-emerald-800">
            <CheckCircle2 className="h-4 w-4" />
            Key Strengths
          </h3>
          <ul className="space-y-2 text-xs text-slate-700">
            {report.strengths.map((s, i) => <li key={i}>• {s}</li>)}
          </ul>
        </div>
        <div className="rounded-xl border border-amber-200 bg-amber-50/40 p-5">
          <h3 className="mb-2.5 flex items-center gap-2 text-sm font-bold text-amber-800">
            <AlertTriangle className="h-4 w-4" />
            Areas for Growth
          </h3>
          <ul className="space-y-2 text-xs text-slate-700">
            {report.improvements.map((imp, i) => <li key={i}>• {imp}</li>)}
          </ul>
        </div>
      </div>

      {/* Round 2 Code Inspector */}
      {rounds.coding?.status === 'COMPLETED' && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Code2 className="h-4 w-4 text-blue-600" />
              Round 2: Submitted Code & Test Cases ({rounds.coding.passedCount}/{rounds.coding.totalCount} Passed)
            </h2>
          </div>
          <pre className="overflow-x-auto rounded-lg bg-slate-950 p-4 font-mono text-xs text-slate-100">
            {rounds.coding.code}
          </pre>
        </div>
      )}

      {/* Round 3 & 4 Transcripts */}
      {allAiPairs.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
          <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <MessageSquare className="h-4 w-4 text-blue-600" />
            AI Interview Transcript & Rubric Evaluation
          </h2>
          <div className="space-y-3">
            {allAiPairs.map((qa, i) => (
              <div key={i} className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 text-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold uppercase tracking-wider text-blue-700">{qa.round}</span>
                  <span className="rounded bg-white px-2 py-0.5 font-bold text-slate-800 border border-slate-200">
                    {qa.evaluation.score} / 10
                  </span>
                </div>
                <div className="font-semibold text-slate-900">{qa.question}</div>
                <div className="rounded bg-white p-2.5 text-slate-700 border border-slate-200">{qa.answer}</div>
                <div className="text-slate-600"><strong>AI Feedback:</strong> {qa.evaluation.feedback}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Interviewer Human Override Panel */}
      {userRole === 'interviewer' && (
        <div className="no-print rounded-xl border border-blue-200 bg-blue-50/40 p-6">
          <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <ShieldCheck className="h-4 w-4 text-blue-600" />
            Hiring Manager Decision & Calibration Notes
          </h2>
          <form onSubmit={handleSaveReview} className="mt-4 space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {[
                { id: 'APPROVED_HIRE', label: 'Approve Hire' },
                { id: 'SCHEDULE_FINAL', label: 'Schedule Final Round' },
                { id: 'REJECTED', label: 'Reject Candidate' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setDecisionOverride(opt.id)}
                  className={`rounded-lg border py-2.5 text-xs font-semibold transition ${
                    decisionOverride === opt.id
                      ? 'border-blue-600 bg-blue-600 text-white'
                      : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add interviewer calibration notes, offer band thoughts, or next steps..."
              className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
            <div className="flex items-center justify-between">
              {savedBanner ? (
                <span className="text-xs font-semibold text-emerald-700">Hiring review saved to candidate record.</span>
              ) : <span />}
              <button
                type="submit"
                disabled={savingReview}
                className="rounded-lg bg-slate-900 px-5 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
              >
                {savingReview ? 'Saving...' : 'Save Final Decision'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
