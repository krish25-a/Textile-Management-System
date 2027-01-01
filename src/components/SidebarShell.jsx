import React from 'react';
import {
  LayoutDashboard, Briefcase, GitCompare, Settings, LogOut,
  FileCheck2, ClipboardList, UserCheck
} from 'lucide-react';

export default function SidebarShell({
  user,
  activeView,
  setActiveView,
  aiConfig,
  onOpenSettings,
  onLogout,
  lockedNav,
  children,
}) {
  const interviewerNav = [
    { id: 'overview', label: 'Hiring Pipeline', icon: LayoutDashboard },
    { id: 'requisitions', label: 'Job Requisitions', icon: Briefcase },
    { id: 'compare', label: 'Compare Candidates', icon: GitCompare },
  ];

  const candidateNav = [
    { id: 'candidate_hub', label: 'My Assessments', icon: ClipboardList },
    { id: 'open_roles', label: 'Open Positions', icon: Briefcase },
    { id: 'my_reports', label: 'Performance Summary', icon: FileCheck2 },
  ];

  const navItems = user.role === 'interviewer' ? interviewerNav : candidateNav;

  const providerNames = {
    builtin: 'Built-in Rubric Engine',
    gemini: 'Gemini Free API',
    groq: 'Groq Llama-3',
    ollama: 'Ollama Local',
  };

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      {/* Left Charcoal Sidebar */}
      <aside className="no-print hidden md:flex md:w-64 md:flex-col bg-slate-900 text-slate-300 border-r border-slate-800 shrink-0">
        <div className="flex h-16 items-center gap-2.5 px-5 border-b border-slate-800">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white text-sm font-bold">
            HM
          </div>
          <div>
            <div className="text-sm font-semibold text-white leading-tight">HireMind</div>
            <div className="text-[11px] text-slate-400">
              {user.role === 'interviewer' ? 'Interviewer Console' : 'Candidate Portal'}
            </div>
          </div>
        </div>

        <div className="flex-1 px-3 py-5 space-y-1">
          <div className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Workspace
          </div>
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                disabled={lockedNav}
                onClick={() => setActiveView(item.id)}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                  active
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                } disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}

          {user.role === 'interviewer' && (
            <div className="pt-6">
              <div className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                System
              </div>
              <button
                disabled={lockedNav}
                onClick={onOpenSettings}
                className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition"
              >
                <span className="flex items-center gap-3">
                  <Settings className="h-4 w-4 shrink-0" />
                  <span>AI Engine</span>
                </span>
                <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-300 border border-slate-700">
                  {aiConfig.provider}
                </span>
              </button>
            </div>
          )}
        </div>

        {/* User Footer */}
        <div className="border-t border-slate-800 p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-800 text-xs font-semibold text-white border border-slate-700">
              {user.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-medium text-white">{user.name}</div>
              <div className="truncate text-xs text-slate-400">{user.title || user.email}</div>
            </div>
          </div>
          <button
            onClick={onLogout}
            disabled={lockedNav}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-slate-700 bg-slate-800/60 py-1.5 text-xs font-medium text-slate-300 transition hover:bg-slate-800 hover:text-white disabled:opacity-50"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Utility Header */}
        <header className="no-print h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <span className="md:hidden flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white text-xs font-bold">
              HM
            </span>
            <div className="flex items-center gap-2 text-sm">
              <span className="font-semibold text-slate-900">
                {user.role === 'interviewer' ? 'Interviewer Console' : 'Candidate Assessment Portal'}
              </span>
              <span className="text-slate-300">/</span>
              <span className="text-slate-500 capitalize">{activeView.replace(/_/g, ' ')}</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 border border-slate-200">
              <UserCheck className="h-3.5 w-3.5 text-blue-600" />
              {providerNames[aiConfig.provider]}
            </span>
            <button
              onClick={onLogout}
              className="md:hidden rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
            >
              Sign Out
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
