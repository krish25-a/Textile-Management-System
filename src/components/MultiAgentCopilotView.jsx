import React, { useState } from 'react';
import { Bot, Send, CheckCircle2, Sparkles, AlertTriangle } from 'lucide-react';
import { api } from '../api.js';

const PROMPTS = [
  'Compare Day vs Night shift picks by machine',
  'Which machine has the worst downtime?',
  'Show worker net salary breakdown',
  'Give me a full factory picks summary'
];

export default function MultiAgentCopilotView({ proposals = [], agentRuns = [], onApprove, onHighlightMachines }) {
  const [question, setQuestion] = useState('');
  const [response, setResponse] = useState(null);
  const [loading, setLoading] = useState(false);

  const ask = async (q) => {
    const query = (q || question).trim();
    if (!query) return;
    setLoading(true);
    try {
      const res = await api.askCopilot(query);
      setResponse(res);
      if (onHighlightMachines && res.highlightMachines) {
        onHighlightMachines(res.highlightMachines);
      }
      setQuestion('');
    } finally {
      setLoading(false);
    }
  };

  const agentOrder = ['Integrity Agent', 'Performance Agent', 'Payroll Agent', 'Strategist Agent'];
  const displayProposals = agentOrder.map((agent) => ({ agent, proposal: proposals.find((p) => p.agent === agent) }));

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
      {/* Left: Agentic NL-to-Analytics Copilot */}
      <div className="xl:col-span-7 card-3d p-5 space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-[#ECEAE3]">
          <Sparkles className="w-4 h-4 text-[#1D4E89]" />
          <div>
            <h2 className="text-sm font-semibold text-[#141619]">Agentic NL-to-Analytics Copilot</h2>
            <p className="text-xs text-[#6B7076]">Executes multi-step live queries, renders charts &amp; highlights looms in the 3D Twin.</p>
          </div>
        </div>

        <form onSubmit={(e) => { e.preventDefault(); ask(); }} className="flex gap-2">
          <input
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask about shifts, salaries, downtime, or top machines..."
            className="flex-1 px-3 py-2 text-xs border border-[#D4D1C7] rounded-md bg-white focus:outline-none focus:border-[#1D4E89]"
          />
          <button type="submit" disabled={loading} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#1D4E89] hover:bg-[#163D6B] text-white text-xs font-semibold">
            <Send className="w-3.5 h-3.5" /> {loading ? 'Thinking...' : 'Run'}
          </button>
        </form>

        <div className="flex flex-wrap gap-1.5">
          {PROMPTS.map((p) => (
            <button key={p} onClick={() => ask(p)} className="px-2.5 py-1 rounded-full bg-[#F4F3EF] hover:bg-[#E7E5DC] border border-[#DFDDD4] text-[11px] text-[#454A50]">
              {p}
            </button>
          ))}
        </div>

        {response && (
          <div className="space-y-3 pt-2 border-t border-[#ECEAE3]">
            <div className="text-[11px] font-mono-tech text-[#6B7076]">
              Query Plan: {response.queryPlan.join(' → ')}
            </div>
            <div className="p-3.5 rounded-lg bg-[#F7F6F2] border border-[#E5E3DA] text-xs text-[#141619] leading-relaxed">
              {response.answer}
            </div>
            {response.chartData?.length > 0 && (
              <div>
                <div className="text-xs font-semibold text-[#141619] mb-2">{response.chartTitle}</div>
                <div className="space-y-3">
                  {(() => {
                    const dual = response.chartType === 'dual';
                    const maxValue = Math.max(1, ...response.chartData.flatMap((item) => dual ? [Number(item.day) || 0, Number(item.night) || 0] : [Number(item.value) || 0]));
                    return (
                      <>
                        {dual && <div className="flex gap-4 text-[11px] text-[#6B7076]"><span className="flex items-center gap-1"><i className="w-2.5 h-2.5 rounded-sm bg-[#1D4E89]" /> Day shift</span><span className="flex items-center gap-1"><i className="w-2.5 h-2.5 rounded-sm bg-[#B45309]" /> Night shift</span></div>}
                        <div className="space-y-3">
                          {response.chartData.map((item) => {
                            const values = dual ? [{ key: 'day', label: 'Day', color: '#1D4E89' }, { key: 'night', label: 'Night', color: '#B45309' }] : [{ key: 'value', label: '', color: '#1D4E89' }];
                            return <div key={item.name} className="grid grid-cols-[76px_minmax(0,1fr)] gap-2 items-center text-[11px]">
                              <span className="font-medium text-[#454A50] truncate">{item.name}</span>
                              <div className="space-y-1.5">
                                {values.map((v) => {
                                  const amount = Number(item[v.key]) || 0;
                                  return <div key={v.key} className="flex items-center gap-2"><div className="h-3 flex-1 rounded bg-[#F0EFEA] overflow-hidden"><div className="h-full rounded" style={{ width: `${Math.max(0, amount / maxValue * 100)}%`, background: v.color }} /></div><span className="w-[94px] text-right font-mono-tech text-[#454A50]">{amount.toLocaleString('en-IN')}</span></div>;
                                })}
                              </div>
                            </div>;
                          })}
                        </div>
                      </>
                    );
                  })()}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Right: Autonomous Multi-Agent Action Proposals & Live Runs */}
      <div className="xl:col-span-5 space-y-4">
        <div className="card-3d p-5 space-y-3">
          <div className="flex items-center gap-2 pb-2 border-b border-[#ECEAE3]">
            <Bot className="w-4 h-4 text-[#1D4E89]" />
            <h3 className="text-sm font-semibold text-[#141619]">Multi-Agent Action Proposals</h3>
          </div>
          {displayProposals.map(({ agent, proposal: p }) => (
            <div key={agent} className="p-3 rounded-lg border border-[#DFDDD4] bg-[#FAF9F6] space-y-1.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono-tech text-[11px] font-bold text-[#1D4E89]">{agent}</span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                  p?.status === 'approved' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : p?.status === 'pending' ? 'bg-amber-50 text-amber-800 border-amber-200' : 'bg-slate-100 text-slate-700 border-slate-200'
                }`}>
                  {p?.status || 'No active proposal'}
                </span>
              </div>
              <div className="font-semibold text-[#141619]">{p?.title || 'No current action proposed'}</div>
              <div className="text-[#454A50]">{p?.reason || 'This agent is available and will display its next finding when the factory data triggers an action.'}</div>
              {p?.status === 'pending' && (
                <button onClick={() => onApprove?.(p.id)} className="mt-1 inline-flex items-center gap-1 px-3 py-1 rounded bg-[#141619] hover:bg-[#2B2F36] text-white font-medium">
                  <CheckCircle2 className="w-3 h-3" /> 1-Click Approve
                </button>
              )}
            </div>
          ))}
        </div>

        {agentRuns.length > 0 && (
          <div className="card-3d p-4 space-y-2">
            <div className="text-xs font-semibold text-[#141619] flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-[#1D4E89]" /> Latest 4-Agent Run
            </div>
            {agentRuns[0].findings.map((f) => (
              <div key={f.agent} className="text-[11px] flex justify-between gap-2 py-1 border-b border-[#F2F0EA]">
                <span className="font-medium text-[#141619]">{f.agent}</span>
                <span className="font-mono-tech text-[#1D4E89]">{f.status}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
