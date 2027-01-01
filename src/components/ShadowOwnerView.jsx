import React, { useEffect, useState } from 'react';
import { Brain, ShieldAlert, CheckCircle2, AlertTriangle, ArrowUpRight, UserCheck, UserX } from 'lucide-react';
import { api } from '../api.js';

export default function ShadowOwnerView() {
  const [data, setData] = useState({ taskPriorities: [], workerRatings: [], memory: [], topTask: null });
  const [purchaseForm, setPurchaseForm] = useState({ name: '40s Combed Cotton Yarn', boughtKg: 1000, costPerKg: 355 });
  const [purchaseResult, setPurchaseResult] = useState(null);

  const load = () => api.getShadowOwner().then(setData).catch(() => {});
  useEffect(() => { load(); }, []);

  const checkPrice = async (e) => {
    e.preventDefault();
    const res = await api.checkPurchasePrice(purchaseForm);
    setPurchaseResult(res);
    await load();
  };

  return (
    <div className="space-y-5">
      {/* Top Banner */}
      <div className="card-3d p-5 bg-gradient-to-r from-[#141619] to-[#1E293B] text-white flex flex-wrap items-center justify-between gap-4 border-none">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-[#1D4E89] flex items-center justify-center">
            <Brain className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-semibold">AI Shadow Owner — Decision Memory &amp; Advisor</h2>
            <p className="text-xs text-[#CBD5E1]">Guards overpriced purchases, ranks task priority by profit/deadline, and rates every worker.</p>
          </div>
        </div>
        {data.topTask && (
          <div className="px-3.5 py-2 rounded-lg bg-white/10 border border-white/20 text-xs">
            <div className="text-[10px] uppercase tracking-wider text-[#93C5FD]">#1 Priority Task Now</div>
            <div className="font-semibold flex items-center gap-1">{data.topTask.title} <ArrowUpRight className="w-3.5 h-3.5" /></div>
          </div>
        )}
      </div>

      {/* Purchase Price Guard */}
      <div className="card-3d p-5 space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b border-[#ECEAE3]">
          <ShieldAlert className="w-4 h-4 text-[#1D4E89]" />
          <h3 className="text-sm font-semibold text-[#141619]">Raw Material Purchase Price Guard</h3>
        </div>
        <form onSubmit={checkPrice} className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs items-end">
          <div>
            <label className="block text-[#6B7076] mb-1">Material Name</label>
            <input value={purchaseForm.name} onChange={(e) => setPurchaseForm({ ...purchaseForm, name: e.target.value })} className="w-full px-3 py-2 border border-[#D4D1C7] rounded-md bg-white" />
          </div>
          <div>
            <label className="block text-[#6B7076] mb-1">Quantity (kg)</label>
            <input type="number" value={purchaseForm.boughtKg} onChange={(e) => setPurchaseForm({ ...purchaseForm, boughtKg: Number(e.target.value) })} className="w-full px-3 py-2 font-mono-tech border border-[#D4D1C7] rounded-md bg-white" />
          </div>
          <div>
            <label className="block text-[#6B7076] mb-1">Quoted Price / kg (₹)</label>
            <input type="number" value={purchaseForm.costPerKg} onChange={(e) => setPurchaseForm({ ...purchaseForm, costPerKg: Number(e.target.value) })} className="w-full px-3 py-2 font-mono-tech border border-[#D4D1C7] rounded-md bg-white" />
          </div>
          <button type="submit" className="py-2.5 px-4 rounded-md bg-[#1D4E89] hover:bg-[#163D6B] text-white font-semibold">
            Check Price with AI
          </button>
        </form>
        {purchaseResult && (
          <div className={`p-3.5 rounded-lg border text-xs flex items-start gap-2.5 ${
            purchaseResult.verdict === 'DO NOT PURCHASE'
              ? 'bg-red-50 border-red-200 text-red-900'
              : purchaseResult.verdict === 'NEGOTIATE'
              ? 'bg-amber-50 border-amber-200 text-amber-900'
              : 'bg-emerald-50 border-emerald-200 text-emerald-900'
          }`}>
            {purchaseResult.verdict === 'APPROVE' ? <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" /> : <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />}
            <div>
              <div className="font-bold">{purchaseResult.verdict}</div>
              <div>{purchaseResult.message}</div>
            </div>
          </div>
        )}
      </div>

      {/* Task Priority Queue */}
      <div className="card-3d overflow-hidden">
        <div className="px-5 py-3 border-b border-[#ECEAE3] font-semibold text-sm">AI Production Task Priority Queue (Profit + Deadline)</div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#F7F6F2] text-[#6B7076] uppercase font-mono-tech text-[11px]">
              <tr>
                <th className="px-4 py-2">Rank</th>
                <th className="px-4 py-2">Task</th>
                <th className="px-4 py-2 text-right">Pending</th>
                <th className="px-4 py-2 text-right">Est. Profit</th>
                <th className="px-4 py-2 text-right">Days Left</th>
                <th className="px-4 py-2">AI Advice</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECEAE3]">
              {data.taskPriorities.map((t, i) => (
                <tr key={t.taskId}>
                  <td className="px-4 py-2.5 font-mono-tech font-bold text-[#1D4E89]">#{i + 1}</td>
                  <td className="px-4 py-2.5 font-semibold">{t.title}</td>
                  <td className="px-4 py-2.5 text-right font-mono-tech">{t.pendingMeters.toLocaleString('en-IN')} m</td>
                  <td className="px-4 py-2.5 text-right font-mono-tech text-emerald-700">₹{t.estProfit.toLocaleString('en-IN')}</td>
                  <td className="px-4 py-2.5 text-right font-mono-tech">{t.daysLeft}d</td>
                  <td className="px-4 py-2.5 text-[#454A50]">{t.recommendation}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Worker Performance Ratings */}
      <div className="card-3d overflow-hidden">
        <div className="px-5 py-3 border-b border-[#ECEAE3] font-semibold text-sm">Worker Performance Ratings (Retain vs. Replace Advisor)</div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#F7F6F2] text-[#6B7076] uppercase font-mono-tech text-[11px]">
              <tr>
                <th className="px-4 py-2">Worker</th>
                <th className="px-4 py-2 text-right">Score</th>
                <th className="px-4 py-2 text-right">Avg % of Base</th>
                <th className="px-4 py-2 text-right">Avg Downtime</th>
                <th className="px-4 py-2">AI Recommendation</th>
                <th className="px-4 py-2">Reason</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECEAE3]">
              {data.workerRatings.map((w) => (
                <tr key={w.workerId}>
                  <td className="px-4 py-2.5 font-semibold">{w.workerName}</td>
                  <td className="px-4 py-2.5 text-right font-mono-tech font-bold">{w.score}/100</td>
                  <td className="px-4 py-2.5 text-right font-mono-tech">{w.avgPct}%</td>
                  <td className="px-4 py-2.5 text-right font-mono-tech">{w.avgDowntime}m</td>
                  <td className="px-4 py-2.5">
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                      w.decision === 'RETAIN & REWARD'
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : w.decision === 'CONSIDER REPLACING'
                        ? 'bg-red-50 text-red-800 border-red-200'
                        : 'bg-amber-50 text-amber-800 border-amber-200'
                    }`}>
                      {w.decision === 'RETAIN & REWARD' ? <UserCheck className="w-3 h-3" /> : <UserX className="w-3 h-3" />}
                      {w.decision}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-[#6B7076]">{w.reason}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Decision Memory Ledger */}
      <div className="card-3d overflow-hidden">
        <div className="px-5 py-3 border-b border-[#ECEAE3] font-semibold text-sm">Decision Memory Ledger</div>
        <div className="divide-y divide-[#ECEAE3] text-xs">
          {data.memory.map((m) => (
            <div key={m.id} className="px-5 py-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="font-semibold text-[#141619]">{m.decision}</div>
                <div className="text-[#6B7076]">{m.date} · {m.category} · Predicted: {m.predicted}</div>
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono-tech font-semibold bg-[#F4F3EF] border border-[#DFDDD4]">{m.outcome}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
