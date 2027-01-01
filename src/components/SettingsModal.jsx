import React, { useState } from 'react';
import { X, Sparkles, Cpu, Globe, Server, CheckCircle2 } from 'lucide-react';

export default function SettingsModal({ aiConfig, onSave, onClose }) {
  const [provider, setProvider] = useState(aiConfig.provider);
  const [apiKey, setApiKey] = useState(aiConfig.apiKey || '');
  const [ollamaUrl, setOllamaUrl] = useState(aiConfig.ollamaUrl || 'http://localhost:11434/api/generate');
  const [ollamaModel, setOllamaModel] = useState(aiConfig.ollamaModel || 'llama3.2');

  const providers = [
    {
      id: 'builtin',
      name: 'Built-in Smart Agent (Recommended)',
      badge: '100% Free • Offline Ready',
      desc: 'Deterministic NLP rubric scoring, concept matching, STAR detection & adaptive follow-ups with zero API key needed.',
      icon: Cpu,
    },
    {
      id: 'gemini',
      name: 'Google Gemini Free Tier API',
      badge: 'Free Key via AI Studio',
      desc: 'Uses Gemini 2.0 Flash for dynamic LLM conversational evaluation (falls back safely to Built-in Agent if offline).',
      icon: Sparkles,
    },
    {
      id: 'groq',
      name: 'Groq Free Tier API (Llama 3.3 70B)',
      badge: 'Free Key via Groq Console',
      desc: 'Ultra-fast free inference using Llama 3.3 70B Versatile.',
      icon: Globe,
    },
    {
      id: 'ollama',
      name: 'Ollama Local LLM',
      badge: '100% Free • Localhost',
      desc: 'Connects to your local Ollama server (e.g., llama3.2 or mistral).',
      icon: Server,
    },
  ];

  const handleSave = (e) => {
    e.preventDefault();
    onSave({ provider, apiKey: apiKey.trim(), ollamaUrl: ollamaUrl.trim(), ollamaModel: ollamaModel.trim() });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
      <div className="w-full max-w-xl rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-white">AI Engine Settings (100% Free Options)</h2>
            <p className="text-xs text-slate-400">Choose how HireMind evaluates answers and generates follow-ups.</p>
          </div>
          <button onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div className="space-y-2.5">
            {providers.map((p) => {
              const Icon = p.icon;
              const selected = provider === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setProvider(p.id)}
                  className={`flex w-full items-start gap-3 rounded-xl border p-3.5 text-left transition ${
                    selected
                      ? 'border-indigo-500 bg-indigo-500/10'
                      : 'border-slate-800 bg-slate-950/50 hover:border-slate-700'
                  }`}
                >
                  <div className={`mt-0.5 rounded-lg p-2 ${selected ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400'}`}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-white">{p.name}</span>
                      <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] font-medium text-indigo-300">
                        {p.badge}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-400">{p.desc}</p>
                  </div>
                  {selected && <CheckCircle2 className="h-4 w-4 shrink-0 text-indigo-400 mt-1" />}
                </button>
              );
            })}
          </div>

          {(provider === 'gemini' || provider === 'groq') && (
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                {provider === 'gemini' ? 'Gemini API Key (Free at aistudio.google.com)' : 'Groq API Key (Free at console.groq.com)'}
              </label>
              <input
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="Paste your free API key..."
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
              />
            </div>
          )}

          {provider === 'ollama' && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">Ollama Endpoint</label>
                <input
                  type="text"
                  value={ollamaUrl}
                  onChange={(e) => setOllamaUrl(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">Model Name</label>
                <input
                  type="text"
                  value={ollamaModel}
                  onChange={(e) => setOllamaModel(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                />
              </div>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-700 px-4 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-indigo-600 px-5 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
            >
              Save Engine Settings
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
