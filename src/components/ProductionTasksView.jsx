import React, { useEffect, useState } from 'react';
import { Play, Square, Pause, CheckCircle2 } from 'lucide-react';
import { api } from '../api.js';

export default function ProductionTasksView() {
  const [tasks, setTasks] = useState([]);
  const [priorities, setPriorities] = useState({});
  const load = async () => {
    const [tList, shadow] = await Promise.all([api.getTasks(), api.getShadowOwner()]);
    setTasks(tList);
    const map = {};
    (shadow.taskPriorities || []).forEach((p, idx) => { map[p.taskId] = { ...p, rank: idx + 1 }; });
    setPriorities(map);
  };

  useEffect(() => {
    load();
    const timer = setInterval(load, 4000); // Live auto-refresh every 4s
    return () => clearInterval(timer);
  }, []);

  const toggle = async (task, status) => {
    await api.updateTask(task.id, status);
    await load();
  };

  return (
    <div className="space-y-4">
      <div className="card-3d p-4 text-xs text-[#454A50] flex items-center justify-between gap-2">
        <span>
          <strong className="text-[#141619]">Live Production Tasks:</strong> Only <strong>one task runs at a time</strong>. Meters entered by supervisors are live-added to the running task automatically.
        </span>
        <span className="inline-flex items-center gap-1.5 text-[11px] font-mono-tech text-emerald-700 shrink-0">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /> LIVE
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {tasks.map((t) => {
          const isRunning = t.status === 'active';
          const isPending = t.status === 'pending';
          return (
            <div key={t.id} className={`card-3d p-5 space-y-3 border-l-4 ${
              isRunning ? 'border-l-[#1D4E89]' : isPending ? 'border-l-amber-500' : 'border-l-emerald-600'
            }`}>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[11px] font-mono-tech text-[#6B7076] flex items-center gap-2">
                    <span>{t.id} · {t.orderId} · {t.machineId}</span>
                    {priorities[t.id] && (
                      <span className="px-1.5 py-0.5 rounded bg-[#1D4E89]/10 text-[#1D4E89] font-semibold">
                        Priority #{priorities[t.id].rank}
                      </span>
                    )}
                  </div>
                  <h3 className="text-sm font-semibold text-[#141619] mt-0.5">{t.title}</h3>
                  {priorities[t.id] && (
                    <div className="text-[11px] text-[#6B7076] mt-0.5">{priorities[t.id].recommendation}</div>
                  )}
                </div>
                <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${
                  isRunning
                    ? 'bg-blue-50 text-blue-800 border-blue-200'
                    : isPending
                    ? 'bg-amber-50 text-amber-800 border-amber-200'
                    : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                }`}>
                  {isRunning ? 'Running' : isPending ? 'Pending' : 'Completed'}
                </span>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-mono-tech">
                  <span>Completed: <strong>{t.completedMeters.toLocaleString('en-IN')} m</strong></span>
                  <span>Pending: <strong className="text-amber-700">{t.pendingMeters.toLocaleString('en-IN')} m</strong></span>
                </div>
                <div className="h-2.5 rounded-full bg-[#ECEAE3] overflow-hidden">
                  <div className="h-full rounded-full bg-[#1D4E89] transition-all duration-500" style={{ width: `${t.pct}%` }} />
                </div>
                <div className="text-[11px] text-[#6B7076]">{t.pct}% of {t.targetMeters.toLocaleString('en-IN')} m target completed</div>
              </div>

              <div className="flex flex-wrap justify-end gap-2 pt-2 border-t border-[#ECEAE3]">
                {isRunning && (
                  <>
                    <button
                      onClick={() => toggle(t, 'pending')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold"
                    >
                      <Pause className="w-3 h-3" /> Stop Task
                    </button>
                    <button
                      onClick={() => toggle(t, 'ended')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#141619] hover:bg-[#2B2F36] text-white text-xs font-semibold"
                    >
                      <Square className="w-3 h-3" /> End &amp; Complete
                    </button>
                  </>
                )}
                {isPending && (
                  <button
                    onClick={() => toggle(t, 'active')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-[#1D4E89] hover:bg-[#163D6B] text-white text-xs font-semibold"
                  >
                    <Play className="w-3 h-3" /> Start Task
                  </button>
                )}
                {t.status === 'ended' && (
                  <span className="inline-flex items-center gap-1 text-xs text-emerald-700 font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Completed {t.endedAt}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Dedicated AI Task Priority Table */}
      <div className="card-3d overflow-hidden">
        <div className="px-5 py-3 border-b border-[#ECEAE3] font-semibold text-sm text-[#141619]">
          AI Task Priority Queue (Ranked by Profit &amp; Deadline)
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#F7F6F2] text-[#6B7076] uppercase font-mono-tech text-[11px]">
              <tr>
                <th className="px-4 py-2.5">Rank</th>
                <th className="px-4 py-2.5">Task</th>
                <th className="px-4 py-2.5 text-right">Pending</th>
                <th className="px-4 py-2.5 text-right">Est. Profit</th>
                <th className="px-4 py-2.5 text-right">Days Left</th>
                <th className="px-4 py-2.5">AI Advice</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECEAE3]">
              {Object.values(priorities)
                .sort((a, b) => a.rank - b.rank)
                .map((p) => (
                  <tr key={p.taskId} className="hover:bg-[#FAF9F6]">
                    <td className="px-4 py-2.5 font-mono-tech font-bold text-[#1D4E89]">#{p.rank}</td>
                    <td className="px-4 py-2.5 font-semibold text-[#141619]">{p.title}</td>
                    <td className="px-4 py-2.5 text-right font-mono-tech">{p.pendingMeters.toLocaleString('en-IN')} m</td>
                    <td className="px-4 py-2.5 text-right font-mono-tech text-emerald-700">₹{p.estProfit.toLocaleString('en-IN')}</td>
                    <td className="px-4 py-2.5 text-right font-mono-tech">{p.daysLeft}d</td>
                    <td className="px-4 py-2.5 text-[#454A50]">{p.recommendation}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
