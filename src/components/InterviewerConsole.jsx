import React, { useState } from 'react';
import {
  Users, TrendingUp, Award, Briefcase, Search, Plus,
  Eye, Trash2, CheckCircle2, AlertTriangle, XCircle, MapPin, ShieldCheck
} from 'lucide-react';
import { apiFetch } from '../api';

export default function InterviewerConsole({
  applications,
  requisitions,
  activeView,
  onViewReport,
  onRefresh,
}) {
  const [search, setSearch] = useState('');
  const [decisionFilter, setDecisionFilter] = useState('ALL');
  const [showNewReq, setShowNewReq] = useState(false);

  // New Requisition form
  const [title, setTitle] = useState('Full Stack Developer');
  const [department, setDepartment] = useState('Product Engineering');
  const [level, setLevel] = useState('Junior (1-2 yrs)');
  const [location, setLocation] = useState('Remote');
  const [passingThreshold, setPassingThreshold] = useState(70);
  const [requiredSkills, setRequiredSkills] = useState('React, Node.js, PostgreSQL, Redis');
  const [description, setDescription] = useState('');
  const [creating, setCreating] = useState(false);

  const handleCreateReq = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      await apiFetch('/api/requisitions', {
        method: 'POST',
        body: JSON.stringify({
          title, department, level, location, passingThreshold, requiredSkills, description,
        }),
      });
      setShowNewReq(false);
      await onRefresh();
    } catch (err) {
      alert(err.message);
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Remove this candidate application?')) return;
    await apiFetch(`/api/applications/${id}`, { method: 'DELETE' });
    await onRefresh();
  };

  if (activeView === 'requisitions') {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Job Requisitions</h1>
            <p className="mt-1 text-sm text-slate-600">
              Manage open roles and passing score thresholds. Requisitions appear immediately in the Candidate Portal.
            </p>
          </div>
          <button
            onClick={() => setShowNewReq(true)}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" />
            New Requisition
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {requisitions.map((req) => {
            const count = applications.filter((a) => a.requisitionId === req.id).length;
            return (
              <div key={req.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="rounded bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700 border border-blue-200">
                      {req.department}
                    </span>
                    <span className="text-xs font-semibold text-slate-500">Bar: {req.passingThreshold}%</span>
                  </div>
                  <h3 className="mt-2.5 text-base font-bold text-slate-900">{req.title}</h3>
                  <div className="mt-1 flex items-center gap-3 text-xs text-slate-500">
                    <span>{req.level}</span>
                    <span>•</span>
                    <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" />{req.location}</span>
                  </div>
                  <p className="mt-3 text-xs text-slate-600">{req.description}</p>
                  <div className="mt-3 flex flex-wrap gap-1">
                    {req.requiredSkills.map((s) => (
                      <span key={s} className="rounded bg-slate-100 px-2 py-0.5 text-[11px] text-slate-700">{s}</span>
                    ))}
                  </div>
                </div>
                <div className="mt-4 border-t border-slate-100 pt-3 flex items-center justify-between text-xs text-slate-500">
                  <span>{count} candidate(s) in pipeline</span>
                  <span className="font-semibold text-emerald-700">{req.status}</span>
                </div>
              </div>
            );
          })}
        </div>

        {showNewReq && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
            <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
              <h2 className="text-lg font-bold text-slate-900">Create Job Requisition</h2>
              <form onSubmit={handleCreateReq} className="mt-4 space-y-3.5">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">Role Track</label>
                    <select
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                    >
                      <option>Full Stack Developer</option>
                      <option>Backend Engineer</option>
                      <option>Data Scientist / ML Engineer</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">Experience Level</label>
                    <select
                      value={level}
                      onChange={(e) => setLevel(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                    >
                      <option>Intern / Fresher</option>
                      <option>Junior (1-2 yrs)</option>
                      <option>Mid-Level (3-5 yrs)</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">Department</label>
                    <input value={department} onChange={(e) => setDepartment(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">Location</label>
                    <input value={location} onChange={(e) => setLocation(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">Passing Bar (%)</label>
                    <input type="number" min="40" max="95" value={passingThreshold} onChange={(e) => setPassingThreshold(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">Required Skills (comma-separated)</label>
                  <input value={requiredSkills} onChange={(e) => setRequiredSkills(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">Role Description</label>
                  <textarea rows={2} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Key responsibilities..." className="w-full rounded-lg border border-slate-300 p-2.5 text-sm" />
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button type="button" onClick={() => setShowNewReq(false)} className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-medium text-slate-700">Cancel</button>
                  <button type="submit" disabled={creating} className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700">
                    {creating ? 'Publishing...' : 'Publish Requisition'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Overview: Hiring Pipeline
  const completedApps = applications.filter((a) => a.report);
  const hiredCount = completedApps.filter(
    (a) => a.report.decision === 'STRONG HIRE' || a.report.decision === 'HIRE'
  ).length;
  const hireRate = completedApps.length ? Math.round((hiredCount / completedApps.length) * 100) : 0;
  const avgScore = completedApps.length
    ? Math.round(completedApps.reduce((s, a) => s + a.report.overallScore, 0) / completedApps.length)
    : 0;

  const filtered = applications.filter((a) => {
    const matchSearch =
      a.candidateName.toLowerCase().includes(search.toLowerCase()) ||
      a.role.toLowerCase().includes(search.toLowerCase());
    const matchDecision = decisionFilter === 'ALL' || a.report?.decision === decisionFilter;
    return matchSearch && matchDecision;
  });

  const decisionBadge = (decision) => {
    if (!decision) return 'bg-slate-100 text-slate-600 border-slate-200';
    if (decision === 'STRONG HIRE') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    if (decision === 'HIRE') return 'bg-teal-50 text-teal-700 border-teal-200';
    if (decision === 'LEAN HIRE / HOLD') return 'bg-amber-50 text-amber-700 border-amber-200';
    return 'bg-red-50 text-red-700 border-red-200';
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Hiring Pipeline & Evaluations</h1>
        <p className="mt-1 text-sm text-slate-600">
          Review multi-round candidate performance, inspect submitted code & transcripts, and finalize hiring decisions.
        </p>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Candidates in Pipeline</span>
            <Users className="h-4 w-4 text-blue-600" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">{applications.length}</div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>AI Hire Rate</span>
            <TrendingUp className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="mt-2 text-2xl font-bold text-emerald-700">{hireRate}%</div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Mean Composite Score</span>
            <Award className="h-4 w-4 text-amber-600" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">{avgScore}<span className="text-sm font-normal text-slate-400">/100</span></div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Open Requisitions</span>
            <Briefcase className="h-4 w-4 text-slate-600" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">{requisitions.length}</div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search candidate or role..."
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {['ALL', 'STRONG HIRE', 'HIRE', 'LEAN HIRE / HOLD', 'NO HIRE'].map((f) => (
            <button
              key={f}
              onClick={() => setDecisionFilter(f)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium border transition ${
                decisionFilter === f
                  ? 'border-blue-600 bg-blue-600 text-white'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {f === 'ALL' ? 'All Candidates' : f}
            </button>
          ))}
        </div>
      </div>

      {/* Pipeline Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3.5">Candidate</th>
                <th className="px-4 py-3.5">Role & Level</th>
                <th className="px-4 py-3.5">R1 MCQ</th>
                <th className="px-4 py-3.5">R2 Code</th>
                <th className="px-4 py-3.5">R3 Tech AI</th>
                <th className="px-4 py-3.5">R4 STAR</th>
                <th className="px-4 py-3.5">Composite</th>
                <th className="px-4 py-3.5">AI Decision</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filtered.map((app) => (
                <tr key={app.id} className="hover:bg-slate-50/80 transition">
                  <td className="px-4 py-3.5">
                    <div className="font-semibold text-slate-900">{app.candidateName}</div>
                    <div className="text-[11px] text-slate-500">{app.candidateEmail}</div>
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="font-medium text-slate-800">{app.role}</div>
                    <div className="text-[11px] text-slate-500">{app.experienceLevel}</div>
                  </td>
                  <td className="px-4 py-3.5 font-mono text-slate-700">
                    {app.rounds.mcq?.scorePct != null ? `${app.rounds.mcq.scorePct}%` : '—'}
                  </td>
                  <td className="px-4 py-3.5 font-mono text-slate-700">
                    {app.rounds.coding?.scorePct != null ? `${app.rounds.coding.scorePct}%` : '—'}
                  </td>
                  <td className="px-4 py-3.5 font-mono text-slate-700">
                    {app.rounds.technicalAi?.scorePct != null ? `${app.rounds.technicalAi.scorePct}%` : '—'}
                  </td>
                  <td className="px-4 py-3.5 font-mono text-slate-700">
                    {app.rounds.behavioralAi?.scorePct != null ? `${app.rounds.behavioralAi.scorePct}%` : '—'}
                  </td>
                  <td className="px-4 py-3.5 font-bold text-slate-900">
                    {app.report ? `${app.report.overallScore}/100` : 'Pending'}
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex flex-col gap-1 items-start">
                      <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${decisionBadge(app.report?.decision)}`}>
                        {app.report?.decision || 'IN PROGRESS'}
                      </span>
                      {app.interviewerReview && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-medium text-blue-700">
                          <ShieldCheck className="h-3 w-3" />
                          {app.interviewerReview.decisionOverride.replace(/_/g, ' ')}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      {app.report && (
                        <button
                          onClick={() => onViewReport(app)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          <Eye className="h-3.5 w-3.5 text-blue-600" />
                          Review
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(app.id)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                        title="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
