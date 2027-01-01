import React, { useEffect, useState } from 'react';
import {
  Layers,
  ShoppingBag,
  Package,
  PlayCircle,
  TrendingUp,
  Wrench,
  BarChart3,
  Wallet,
  Users,
  Sparkles,
  Factory,
  LogOut,
  RefreshCw
} from 'lucide-react';
import { api } from './api.js';
import LoginPage from './components/LoginPage.jsx';
import OwnerAccountManager from './components/OwnerAccountManager.jsx';
import SupervisorPortal from './components/SupervisorPortal.jsx';
import Floor3D from './components/Floor3D.jsx';
import OrdersView from './components/OrdersView.jsx';
import RawMaterialView from './components/RawMaterialView.jsx';
import ProductionTasksView from './components/ProductionTasksView.jsx';
import SalesProfitView from './components/SalesProfitView.jsx';
import MaintenanceView from './components/MaintenanceView.jsx';
import ShiftReportView from './components/ShiftReportView.jsx';
import SmartPayrollView from './components/SmartPayrollView.jsx';
import DirectoryView from './components/DirectoryView.jsx';
import MultiAgentCopilotView from './components/MultiAgentCopilotView.jsx';

const OWNER_NAV = [
  { id: 'floor', label: 'Dashboard', icon: Layers, badge: '3D' },
  { id: 'orders', label: 'New Orders', icon: ShoppingBag, badge: 'AI' },
  { id: 'materials', label: 'Raw Materials', icon: Package, badge: 'STK' },
  { id: 'tasks', label: 'Production Tasks', icon: PlayCircle, badge: 'AI' },
  { id: 'sales', label: 'Sales & Profit', icon: TrendingUp, badge: 'AI' },
  { id: 'maintenance', label: 'Maintenance', icon: Wrench, badge: 'AI' },
  { id: 'reports', label: 'Shift Reports', icon: BarChart3, badge: 'D/N' },
  { id: 'payroll', label: 'Smart Payroll', icon: Wallet, badge: 'AUTO' },
  { id: 'directory', label: 'Workers & Sup.', icon: Users, badge: 'AUTH' },
  { id: 'copilot', label: 'AI Copilot', icon: Sparkles, badge: 'NL' }
];

export default function App() {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('vastra_v2_user');
      const u = saved ? JSON.parse(saved) : null;
      return u?.token ? u : null;
    } catch {
      return null;
    }
  });
  const [tab, setTab] = useState('floor');
  const [visitedTabs, setVisitedTabs] = useState(() => new Set(['floor']));
  const navigate = (nextTab) => {
    setVisitedTabs((current) => current.has(nextTab) ? current : new Set([...current, nextTab]));
    setTab(nextTab);
  };
  const [overview, setOverview] = useState(null);
  const [highlightMachines, setHighlightMachines] = useState([]);
  const [selectedMachine, setSelectedMachine] = useState('Loom 4');

  const loadOverview = async () => {
    const data = await api.getOverview();
    setOverview(data);
  };

  useEffect(() => {
    if (user?.role === 'owner') loadOverview();
  }, [user]);

  const handleLogin = (u) => {
    setUser(u);
    localStorage.setItem('vastra_v2_user', JSON.stringify(u));
    setTab('floor');
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('vastra_v2_user');
  };

  const handleApproveProposal = async (id) => {
    await api.updateProposal(id, 'approved');
    await loadOverview();
  };

  if (!user) return <LoginPage onLogin={handleLogin} />;

  if (user.role === 'supervisor') {
    return (
      <div className="min-h-screen bg-[#F4F3EF] text-[#141619]">
        <header className="bg-[#141619] text-white px-6 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-md bg-[#1D4E89] flex items-center justify-center"><Factory className="w-4 h-4" /></div>
            <div>
              <div className="text-sm font-semibold">VastraOS · Supervisor Portal</div>
              <div className="text-[10px] font-mono-tech text-[#9AA0A8]">Daily Production Picks Log Entry Only</div>
            </div>
          </div>
          <button onClick={handleLogout} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-[#24282E] hover:bg-[#323740] text-white">
            <LogOut className="w-3.5 h-3.5" /> Logout
          </button>
        </header>
        <main className="p-5 lg:p-8">
          <SupervisorPortal user={user} />
        </main>
      </div>
    );
  }

  return (
    <div className="vastra-app min-h-screen flex bg-[#F4F3EF] text-[#141619]">
      <aside className="vastra-sidebar hidden md:flex w-[248px] shrink-0 flex-col bg-[#111317] text-[#E6E4DD] border-r border-[#24282E]">
        <div className="px-5 py-5 border-b border-[#24282E] flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-md bg-[#1D4E89] flex items-center justify-center text-white">
            <Factory className="w-4 h-4" />
          </div>
          <div>
            <div className="text-sm font-semibold tracking-tight text-white">VastraOS 3D</div>
            <div className="text-[10px] font-mono-tech text-[#8E939A] uppercase tracking-wider">Autonomous Factory AI</div>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
          {OWNER_NAV.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => navigate(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-xs font-medium transition-colors ${
                  active ? 'bg-[#1D4E89] text-white shadow-sm' : 'text-[#B5B9BF] hover:bg-[#1E2228] hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5"><Icon className="w-4 h-4" /> {item.label}</span>
                <span className={`text-[9px] font-mono-tech px-1.5 py-0.5 rounded ${active ? 'bg-white/20 text-white' : 'bg-[#24282E] text-[#8E939A]'}`}>
                  {item.badge}
                </span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#24282E] space-y-2.5">
          <div className="text-[11px] text-[#8E939A]">Owner: <span className="text-white font-medium">{user.name}</span></div>
          <button onClick={handleLogout} className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-md text-xs font-medium bg-[#24282E] hover:bg-[#323740] text-white">
            <LogOut className="w-3.5 h-3.5" /> Switch User / Logout
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="vastra-topbar bg-white border-b border-[#DFDDD4] px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-base font-semibold text-[#141619]">{OWNER_NAV.find((n) => n.id === tab)?.label}</h1>
            <p className="text-xs text-[#6B7076]">Multi-Agent Automated Textile Factory Management</p>
          </div>
          <div className="flex items-center gap-2">
            <OwnerAccountManager />
            <button onClick={loadOverview} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-[#F4F3EF] hover:bg-[#E7E5DC] border border-[#DFDDD4]">
              <RefreshCw className="w-3.5 h-3.5" /> Refresh
            </button>
            <button onClick={handleLogout} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-[#111317] hover:bg-[#2B2F36] text-white">
              <LogOut className="w-3.5 h-3.5" /> Switch User / Logout
            </button>
          </div>
        </header>

        <div className="md:hidden flex overflow-x-auto gap-1.5 px-4 py-2.5 bg-white border-b border-[#DFDDD4]">
          {OWNER_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => navigate(item.id)}
                className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium ${
                  tab === item.id ? 'bg-[#1D4E89] text-white' : 'bg-[#F4F3EF] text-[#454A50] border border-[#DFDDD4]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" /> {item.label}
              </button>
            );
          })}
        </div>

        <main className="flex-1 p-5 lg:p-6 max-w-[1440px] w-full mx-auto space-y-5">
          {visitedTabs.has('floor') && (
            <div className={tab === 'floor' ? 'block' : 'hidden'}>
            <div className="space-y-5">
              <Floor3D
                machines={overview?.machines || []}
                highlightMachines={highlightMachines}
                selectedId={selectedMachine}
                onSelect={setSelectedMachine}
              />

              {/* Dashboard Summary Details Below the 3D Diagram */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="card-3d p-4">
                  <div className="text-xs text-[#6B7076]">Total Picks Logged</div>
                  <div className="font-mono-tech text-2xl font-bold mt-1">
                    {(overview?.kpis?.totalPicks || 0).toLocaleString('en-IN')}
                  </div>
                  <div className="text-[11px] text-[#6B7076] mt-0.5">
                    Day {(overview?.kpis?.dayPicks || 0).toLocaleString('en-IN')} · Night {(overview?.kpis?.nightPicks || 0).toLocaleString('en-IN')}
                  </div>
                </div>
                <div className="card-3d p-4">
                  <div className="text-xs text-[#6B7076]">Net Payroll Payable</div>
                  <div className="font-mono-tech text-2xl font-bold text-emerald-700 mt-1">
                    ₹{(overview?.kpis?.netPayroll || 0).toLocaleString('en-IN')}
                  </div>
                  <div className="text-[11px] text-[#6B7076] mt-0.5">Live from supervisor logs</div>
                </div>
                <div className="card-3d p-4">
                  <div className="text-xs text-[#6B7076]">Workers &amp; Supervisors</div>
                  <div className="font-mono-tech text-2xl font-bold mt-1">
                    {overview?.kpis?.workerCount || 0} / {overview?.kpis?.supervisorCount || 0}
                  </div>
                  <div className="text-[11px] text-[#6B7076] mt-0.5">Active factory personnel</div>
                </div>
                <div className="card-3d p-4">
                  <div className="text-xs text-[#6B7076]">Pending AI Proposals</div>
                  <div className="font-mono-tech text-2xl font-bold text-[#1D4E89] mt-1">
                    {overview?.kpis?.pendingProposals || 0}
                  </div>
                  <div className="text-[11px] text-[#6B7076] mt-0.5">Open AI Copilot to review</div>
                </div>
              </div>

              <div className="card-3d overflow-hidden">
                <div className="px-5 py-3 border-b border-[#ECEAE3] font-semibold text-sm text-[#141619]">
                  Recent Supervisor Production Logs
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-[#F7F6F2] text-[#6B7076] uppercase font-mono-tech text-[11px]">
                      <tr>
                        <th className="px-4 py-2">Date</th>
                        <th className="px-4 py-2">Shift</th>
                        <th className="px-4 py-2">Machine</th>
                        <th className="px-4 py-2">Worker</th>
                        <th className="px-4 py-2 text-right">Picks</th>
                        <th className="px-4 py-2 text-right">Meters</th>
                        <th className="px-4 py-2 text-right">Downtime</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#ECEAE3]">
                      {(overview?.pickLogs || []).slice(0, 6).map((l) => (
                        <tr key={l.id}>
                          <td className="px-4 py-2.5 font-mono-tech text-[#6B7076]">{l.date}</td>
                          <td className="px-4 py-2.5">{l.shift}</td>
                          <td className="px-4 py-2.5 font-medium">{l.machineId}</td>
                          <td className="px-4 py-2.5">{l.workerName}</td>
                          <td className="px-4 py-2.5 text-right font-mono-tech font-semibold">{l.picks.toLocaleString('en-IN')}</td>
                          <td className="px-4 py-2.5 text-right font-mono-tech text-[#1D4E89]">{l.meters ?? Math.round(l.picks / 240)} m</td>
                          <td className="px-4 py-2.5 text-right font-mono-tech">{l.downtimeMin} min</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
            </div>
          )}
          {visitedTabs.has('orders') && <div className={tab === 'orders' ? 'block' : 'hidden'}><OrdersView /></div>}
          {visitedTabs.has('materials') && <div className={tab === 'materials' ? 'block' : 'hidden'}><RawMaterialView /></div>}
          {visitedTabs.has('tasks') && <div className={tab === 'tasks' ? 'block' : 'hidden'}><ProductionTasksView /></div>}
          {visitedTabs.has('sales') && <div className={tab === 'sales' ? 'block' : 'hidden'}><SalesProfitView /></div>}
          {visitedTabs.has('maintenance') && <div className={tab === 'maintenance' ? 'block' : 'hidden'}><MaintenanceView /></div>}
          {visitedTabs.has('reports') && <div className={tab === 'reports' ? 'block' : 'hidden'}><ShiftReportView /></div>}
          {visitedTabs.has('payroll') && <div className={tab === 'payroll' ? 'block' : 'hidden'}><SmartPayrollView /></div>}
          {visitedTabs.has('directory') && <div className={tab === 'directory' ? 'block' : 'hidden'}><DirectoryView /></div>}
          {visitedTabs.has('copilot') && <div className={tab === 'copilot' ? 'block' : 'hidden'}>
            <MultiAgentCopilotView
              proposals={overview?.actionProposals || []}
              agentRuns={overview?.agentRuns || []}
              onApprove={handleApproveProposal}
              onHighlightMachines={setHighlightMachines}
            />
          </div>}
        </main>
      </div>
    </div>
  );
}
