import React from 'react';
import { Bot, LayoutDashboard, PlusCircle, GitCompare, Settings, Sparkles } from 'lucide-react';

export default function Navbar({ activeTab, setActiveTab, aiConfig, onOpenSettings, isInterviewActive }) {
  const providerLabels = {
    builtin: 'Built-in Smart Agent',
    gemini: 'Gemini Free API',
    groq: 'Groq Llama-3 Free',
    ollama: 'Ollama Local LLM',
  };

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'setup', label: 'New Interview', icon: PlusCircle },
    { id: 'compare', label: 'Compare', icon: GitCompare },
  ];

  return (
    <header className="no-print sticky top-0 z-40 border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        {/* Brand */}
        <button
          onClick={() => !isInterviewActive && setActiveTab('dashboard')}
          className="flex items-center gap-3 text-left transition hover:opacity-90 disabled:cursor-not-allowed"
          disabled={isInterviewActive}
        >
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-cyan-500 shadow-lg shadow-indigo-500/25">
            <Bot className="h-5 w-5 text-white" />
            <span className="absolute -right-1 -top-1 flex h-3 w-3">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex h-3 w-3 rounded-full bg-emerald-500 border-2 border-slate-950"></span>
            </span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold tracking-tight text-white">HireMind</span>
              <span className="rounded-full bg-indigo-500/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-indigo-300 border border-indigo-500/30">
                AI Agent
              </span>
            </div>
            <p className="text-xs text-slate-400 hidden sm:block">Autonomous Interviewer & Hiring Intelligence</p>
          </div>
        </button>

        {/* Navigation */}
        {!isInterviewActive && (
          <nav className="flex items-center gap-1 rounded-xl bg-slate-900/80 p-1 border border-slate-800">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-all ${
                    active
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/25'
                      : 'text-slate-400 hover:bg-slate-800/70 hover:text-slate-200'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span className="hidden md:inline">{item.label}</span>
                </button>
              );
            })}
          </nav>
        )}

        {/* AI Engine Pill + Settings */}
        <div className="flex items-center gap-2">
          <button
            onClick={onOpenSettings}
            disabled={isInterviewActive}
            className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900/90 px-3 py-2 text-xs font-medium text-slate-300 transition hover:border-indigo-500/50 hover:text-white disabled:opacity-50"
            title="Configure AI Engine"
          >
            <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
            <span className="hidden sm:inline">{providerLabels[aiConfig.provider]}</span>
            <Settings className="h-3.5 w-3.5 text-slate-400" />
          </button>
        </div>
      </div>
    </header>
  );
}
