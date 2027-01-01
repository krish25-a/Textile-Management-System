import React, { useState } from 'react';
import {
  CheckCircle2, Circle, Play, Code2, MessageSquare, Users,
  ClipboardList, Briefcase, MapPin, Award, ArrowRight, FileText
} from 'lucide-react';
import { apiFetch } from '../api';

export default function CandidateHub({
  applications,
  requisitions,
  activeView,
  setActiveView,
  onRefresh,
  onLaunchRound,
  onViewReport,
}) {
  const [applyingReq, setApplyingReq] = useState(null);
  const [resumeText, setResumeText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleApply = async (e) => {
    e.preventDefault();
    if (!applyingReq) return;
    setSubmitting(true);
    try {
      await apiFetch('/api/applications/apply', {
        method: 'POST',
        body: JSON.stringify({ requisitionId: applyingReq.id, resumeText }),
      });
      setApplyingReq(null);
      setResumeText('');
      await onRefresh();
      setActiveView('candidate_hub');
    } catch (err) {
      alert(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (activeView === 'open_roles') {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Open Engineering Positions</h1>
          <p className="mt-1 text-sm text-slate-600">
            Select a role below to start your 4-round assessment pipeline.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {requisitions.map((req) => {
            const alreadyApplied = applications.some((a) => a.requisitionId === req.id);
            return (
              <div key={req.id} className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="inline-block rounded bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700 border border-blue-200">
                        {req.department}
                      </span>
                      <h3 className="mt-2 text-base font-bold text-slate-900">{req.title}</h3>
                    </div>
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 border border-emerald-200">
                      {req.status}
                    </span>
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1"><Briefcase className="h-3.5 w-3.5" />{req.level}</span>
                    <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{req.location}</span>
                  </div>
                  <p className="mt-3 text-xs leading-relaxed text-slate-600">{req.description}</p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {req.requiredSkills.map((s) => (
                      <span key={s} className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-5 border-t border-slate-100 pt-4">
                  {alreadyApplied ? (
                    <button
                      onClick={() => setActiveView('candidate_hub')}
                      className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      View in My Assessments
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  ) : (
                    <button
                      onClick={() => setApplyingReq(req)}
                      className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-blue-600 py-2 text-xs font-semibold text-white hover:bg-blue-700 transition"
                    >
                      Apply & Begin Assessment
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Apply Modal */}
        {applyingReq && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
            <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
              <h2 className="text-lg font-bold text-slate-900">Apply for {applyingReq.title}</h2>
              <p className="mt-1 text-xs text-slate-500">
                Paste your resume or key skills so our assessment engine can personalize your technical round.
              </p>
              <form onSubmit={handleApply} className="mt-4 space-y-4">
                <div>
                  <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                    <FileText className="h-3.5 w-3.5 text-blue-600" />
                    Resume / Skills Summary
                  </label>
                  <textarea
                    rows={5}
                    value={resumeText}
                    onChange={(e) => setResumeText(e.target.value)}
                    placeholder="e.g., React, Node.js, PostgreSQL, Redis, Docker. Built a real-time chat app..."
                    className="w-full rounded-lg border border-slate-300 p-3 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setApplyingReq(null)}
                    className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                  >
                    {submitting ? 'Creating Application...' : 'Confirm & Start'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Default: My Assessments (4-round tracker)
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Assessment Pipeline</h1>
          <p className="mt-1 text-sm text-slate-600">
            Complete all 4 rounds for your active applications to generate your final evaluation report.
          </p>
        </div>
        <button
          onClick={() => setActiveView('open_roles')}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 transition self-start"
        >
          <Briefcase className="h-4 w-4" />
          Browse Open Positions
        </button>
      </div>

      {applications.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <ClipboardList className="mx-auto h-10 w-10 text-slate-400" />
          <h3 className="mt-3 text-base font-semibold text-slate-900">No active assessments yet</h3>
          <p className="mt-1 text-sm text-slate-500">
            Browse open positions and apply to start your 4-round interview journey.
          </p>
          <button
            onClick={() => setActiveView('open_roles')}
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
          >
            Browse Open Positions
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {applications.map((app) => {
            const roundDefs = [
              { key: 'mcq', label: 'Round 1: MCQ Screening', desc: '5 technical & aptitude questions', icon: ClipboardList },
              { key: 'coding', label: 'Round 2: Coding Challenge', desc: 'Live algorithm & test runner', icon: Code2 },
              { key: 'technicalAi', label: 'Round 3: AI Technical', desc: 'Architecture & depth interview', icon: MessageSquare },
              { key: 'behavioralAi', label: 'Round 4: Behavioral (STAR)', desc: 'Leadership & cultural fit', icon: Users },
            ];

            const completedCount = roundDefs.filter((r) => app.rounds[r.key]?.status === 'COMPLETED').length;

            return (
              <div key={app.id} className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <h2 className="text-lg font-bold text-slate-900">{app.role}</h2>
                      <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold border ${
                        completedCount === 4
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-blue-50 text-blue-700 border-blue-200'
                      }`}>
                        {completedCount}/4 Rounds Completed
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {app.experienceLevel} • Applied {new Date(app.createdAt).toLocaleDateString()}
                    </p>
                  </div>

                  {app.report && completedCount > 0 && (
                    <button
                      onClick={() => onViewReport(app)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <Award className="h-4 w-4 text-blue-600" />
                      View Performance Summary ({app.report.overallScore}/100)
                    </button>
                  )}
                </div>

                {/* 4-Round Cards */}
                <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {roundDefs.map((rd) => {
                    const Icon = rd.icon;
                    const state = app.rounds[rd.key];
                    const isDone = state?.status === 'COMPLETED';
                    return (
                      <div
                        key={rd.key}
                        className={`flex flex-col justify-between rounded-lg border p-4 ${
                          isDone ? 'border-emerald-200 bg-emerald-50/40' : 'border-slate-200 bg-slate-50/60'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between">
                            <Icon className={`h-4 w-4 ${isDone ? 'text-emerald-600' : 'text-slate-500'}`} />
                            {isDone ? (
                              <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                {state.scorePct}%
                              </span>
                            ) : (
                              <Circle className="h-3.5 w-3.5 text-slate-300" />
                            )}
                          </div>
                          <div className="mt-2.5 text-sm font-semibold text-slate-900">{rd.label}</div>
                          <div className="mt-0.5 text-xs text-slate-500">{rd.desc}</div>
                        </div>

                        <button
                          onClick={() => onLaunchRound(app, rd.key)}
                          className={`mt-4 flex w-full items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition ${
                            isDone
                              ? 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                              : 'bg-blue-600 text-white hover:bg-blue-700'
                          }`}
                        >
                          <Play className="h-3 w-3 fill-current" />
                          {isDone ? 'Retake Round' : 'Start Round'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
