import React, { useState } from 'react';
import { MessageSquare, Send, ArrowUpRight } from 'lucide-react';
import { textileApi } from '../api.js';

const SUGGESTIONS = [
  'Which orders are at risk of delay this week?',
  'What yarn or dye do we need to buy right now?',
  'Which loom or yarn lot is causing the most defects?',
  'Compare profit margins across our active orders.'
];

export default function CopilotView() {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: 'I am connected directly to your live factory database (orders, yarn stock, machine logs, and defect records). Ask anything about margins, shortages, delays, or quality.',
      metrics: []
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const sendQuestion = async (q) => {
    const query = (q || input).trim();
    if (!query) return;
    setMessages((prev) => [...prev, { role: 'user', text: query }]);
    setInput('');
    setLoading(true);
    try {
      const res = await textileApi.askCopilot(query);
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', text: res.answer, metrics: res.metrics || [], suggestion: res.suggestion }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <div className="lg:col-span-8 card-3d flex flex-col h-[540px] overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#ECEAE3] flex items-center gap-2 bg-white">
          <MessageSquare className="w-4 h-4 text-[#1D4E89]" />
          <div>
            <h2 className="text-sm font-semibold text-[#141619]">Executive Factory Copilot</h2>
            <p className="text-xs text-[#6B7076]">Grounded in live VastraOS production, inventory, and QC data.</p>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-[#FAF9F6]">
          {messages.map((m, idx) => (
            <div key={idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[85%] rounded-xl px-4 py-3 text-xs leading-relaxed border ${
                  m.role === 'user'
                    ? 'bg-[#1D4E89] text-white border-[#1D4E89]'
                    : 'bg-white text-[#141619] border-[#DFDDD4] shadow-sm'
                }`}
              >
                <div className="whitespace-pre-line">{m.text.replace(/\*\*/g, '')}</div>
                {m.metrics?.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-3 pt-2.5 border-t border-[#ECEAE3]">
                    {m.metrics.map((met) => (
                      <div key={met.label} className="px-2.5 py-1 rounded bg-[#F4F3EF] border border-[#DFDDD4]">
                        <span className="text-[10px] text-[#6B7076] block">{met.label}</span>
                        <span className="font-mono-tech text-xs font-semibold text-[#141619]">{met.value}</span>
                      </div>
                    ))}
                  </div>
                )}
                {m.suggestion && (
                  <div className="mt-2.5 text-[11px] font-medium text-[#1D4E89]">
                    Next step: {m.suggestion}
                  </div>
                )}
              </div>
            </div>
          ))}
          {loading && <div className="text-xs text-[#6B7076] font-mono-tech">Querying factory records...</div>}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendQuestion();
          }}
          className="p-3 border-t border-[#ECEAE3] bg-white flex gap-2"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about delayed orders, yarn shortages, loom defects, or margins..."
            className="flex-1 px-3 py-2 text-xs border border-[#D4D1C7] rounded-md focus:outline-none focus:border-[#1D4E89]"
          />
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#1D4E89] hover:bg-[#163D6B] text-white text-xs font-semibold"
          >
            <Send className="w-3.5 h-3.5" /> Ask
          </button>
        </form>
      </div>

      <div className="lg:col-span-4 space-y-4">
        <div className="card-3d p-5 space-y-3">
          <h3 className="text-sm font-semibold text-[#141619]">Quick Executive Prompts</h3>
          <div className="space-y-2">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                onClick={() => sendQuestion(s)}
                className="w-full text-left px-3 py-2.5 rounded-lg bg-[#F7F6F2] hover:bg-[#ECEAE3] border border-[#E5E3DA] text-xs text-[#141619] flex items-center justify-between gap-2 transition-colors"
              >
                <span>{s}</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-[#6B7076] shrink-0" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
