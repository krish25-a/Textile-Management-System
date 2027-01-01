import React, { useState } from 'react';
import { GitCompare, Check } from 'lucide-react';
import {
  ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis,
  PolarRadiusAxis, Radar, Legend, Tooltip
} from 'recharts';

const COLORS = ['#6366f1', '#06b6d4', '#10b981'];

export default function CompareView({ interviews, onViewReport }) {
  const [selectedIds, setSelectedIds] = useState(() => interviews.slice(0, 2).map((i) => i.id));

  const toggleCandidate = (id) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) return [...prev.slice(1), id];
      return [...prev, id];
    });
  };

  const selected = interviews.filter((i) => selectedIds.includes(i.id));

  // Merge competencies for RadarChart
  const subjects = ['Technical Depth', 'Problem Solving', 'Communication', 'System Thinking', 'Behavioral Fit'];
  const radarData = subjects.map((subj) => {
    const row = { subject: subj };
    selected.forEach((cand) => {
      const comp = cand.report.competencies.find((c) => c.subject === subj);
      row[cand.candidate.name] = comp ? comp.score : 0;
    });
    return row;
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold text-white">
          <GitCompare className="h-6 w-6 text-indigo-400" />
          Compare Candidates Side-by-Side
        </h1>
        <p className="mt-1 text-sm text-slate-400">Select up to 3 candidates to compare their competency profiles and hiring recommendations.</p>
      </div>

      {/* Candidate Selector Chips */}
      <div className="flex flex-wrap gap-2">
        {interviews.map((item) => {
          const isSelected = selectedIds.includes(item.id);
          return (
            <button
              key={item.id}
              onClick={() => toggleCandidate(item.id)}
              className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium transition ${
                isSelected
                  ? 'border-indigo-500 bg-indigo-500/15 text-white'
                  : 'border-slate-800 bg-slate-900 text-slate-400 hover:border-slate-700 hover:text-slate-200'
              }`}
            >
              {isSelected && <Check className="h-3.5 w-3.5 text-indigo-400" />}
              <span>{item.candidate.name}</span>
              <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-300">
                {item.report.overallScore}
              </span>
            </button>
          );
        })}
      </div>

      {selected.length < 2 ? (
        <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 p-12 text-center text-sm text-slate-400">
          Select at least 2 candidates above to compare them.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Radar Overlay */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 lg:col-span-5">
            <h2 className="mb-3 text-base font-semibold text-white">Competency Overlay</h2>
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData}>
                  <PolarGrid stroke="#334155" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: '#cbd5e1', fontSize: 11 }} />
                  <PolarRadiusAxis domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 10 }} />
                  {selected.map((cand, idx) => (
                    <Radar
                      key={cand.id}
                      name={cand.candidate.name}
                      dataKey={cand.candidate.name}
                      stroke={COLORS[idx % COLORS.length]}
                      fill={COLORS[idx % COLORS.length]}
                      fillOpacity={0.2}
                    />
                  ))}
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px' }} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Comparison Table */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 overflow-x-auto lg:col-span-7">
            <h2 className="mb-4 text-base font-semibold text-white">Scorecard Matrix</h2>
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-800 text-xs text-slate-400">
                  <th className="pb-3 font-medium">Metric</th>
                  {selected.map((cand) => (
                    <th key={cand.id} className="pb-3 font-semibold text-white">
                      {cand.candidate.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 text-xs">
                <tr>
                  <td className="py-3 text-slate-400">Target Role</td>
                  {selected.map((c) => (
                    <td key={c.id} className="py-3 text-slate-200">{c.candidate.role}</td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 text-slate-400">Overall Score</td>
                  {selected.map((c) => (
                    <td key={c.id} className="py-3 font-bold text-indigo-300 text-sm">{c.report.overallScore}/100</td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 text-slate-400">AI Decision</td>
                  {selected.map((c) => (
                    <td key={c.id} className="py-3 font-semibold text-white">{c.report.decision}</td>
                  ))}
                </tr>
                {subjects.map((subj) => (
                  <tr key={subj}>
                    <td className="py-2.5 text-slate-400">{subj}</td>
                    {selected.map((c) => {
                      const val = c.report.competencies.find((x) => x.subject === subj)?.score ?? '—';
                      return (
                        <td key={c.id} className="py-2.5 text-slate-200">{val}%</td>
                      );
                    })}
                  </tr>
                ))}
                <tr>
                  <td className="pt-4 text-slate-400">Full Report</td>
                  {selected.map((c) => (
                    <td key={c.id} className="pt-4">
                      <button
                        onClick={() => onViewReport(c)}
                        className="rounded-lg bg-indigo-600/20 px-2.5 py-1 text-xs font-medium text-indigo-300 hover:bg-indigo-600 hover:text-white transition"
                      >
                        Open
                      </button>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
