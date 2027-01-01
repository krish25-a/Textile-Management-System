import React, { useEffect, useState } from 'react';
import { ClipboardCheck, CheckCircle2, Cpu } from 'lucide-react';
import { api } from '../api.js';

export default function SupervisorPortal({ user }) {
  const [machines, setMachines] = useState([]);
  const [workers, setWorkers] = useState([]);
  const [logs, setLogs] = useState([]);
  const [form, setForm] = useState({
    date: new Date().toISOString().slice(0, 10),
    shift: user.shift || 'Day',
    machineId: 'Loom 1',
    workerId: '',
    picks: '',
    meters: '',
    downtimeMin: '0',
    notes: ''
  });
  const [lastAgentRun, setLastAgentRun] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const [m, w, l] = await Promise.all([api.getMachines(), api.getWorkers(), api.getLogs()]);
    setMachines(m);
    setWorkers(w);
    setLogs(l.slice(0, 8));
    if (!form.workerId && w.length > 0) {
      setForm((prev) => ({ ...prev, workerId: w[0].id }));
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.picks) return;
    setSaving(true);
    try {
      const res = await api.addLog({
        ...form,
        picks: Number(form.picks),
        meters: Number(form.meters) || 0,
        downtimeMin: Number(form.downtimeMin) || 0,
        supervisorName: user.name
      });
      setLastAgentRun({ ...res.agentRun, updatedTask: res.updatedTask });
      setForm((prev) => ({ ...prev, picks: '', meters: '', downtimeMin: '0', notes: '' }));
      await load();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div className="card-3d p-6">
        <div className="flex items-center gap-2.5 pb-4 border-b border-[#ECEAE3]">
          <ClipboardCheck className="w-5 h-5 text-[#1D4E89]" />
          <div>
            <h2 className="text-base font-semibold text-[#141619]">Daily Production Picks Log</h2>
            <p className="text-xs text-[#6B7076]">
              Supervisor: <strong>{user.name}</strong> ({user.email}) — Daily log entry only.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
          <div>
            <label className="block font-medium text-[#454A50] mb-1">Date</label>
            <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className="w-full px-3 py-2 border border-[#D4D1C7] rounded-md bg-white" />
          </div>
          <div>
            <label className="block font-medium text-[#454A50] mb-1">Shift</label>
            <select value={form.shift} onChange={(e) => setForm({ ...form, shift: e.target.value })} className="w-full px-3 py-2 border border-[#D4D1C7] rounded-md bg-white">
              <option>Day</option>
              <option>Night</option>
            </select>
          </div>
          <div>
            <label className="block font-medium text-[#454A50] mb-1">Machine</label>
            <select value={form.machineId} onChange={(e) => setForm({ ...form, machineId: e.target.value })} className="w-full px-3 py-2 border border-[#D4D1C7] rounded-md bg-white">
              {machines.map((m) => (
                <option key={m.id} value={m.id}>{m.id} — {m.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block font-medium text-[#454A50] mb-1">Worker</label>
            <select value={form.workerId} onChange={(e) => setForm({ ...form, workerId: e.target.value })} className="w-full px-3 py-2 border border-[#D4D1C7] rounded-md bg-white">
              {workers.map((w) => (
                <option key={w.id} value={w.id}>{w.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block font-medium text-[#454A50] mb-1">Picks Completed</label>
            <input required type="number" min="1" value={form.picks} onChange={(e) => setForm({ ...form, picks: e.target.value })} placeholder="e.g. 182000" className="w-full px-3 py-2 font-mono-tech border border-[#D4D1C7] rounded-md bg-white" />
          </div>
          <div>
            <label className="block font-medium text-[#454A50] mb-1">Cloth Meters Produced</label>
            <input required type="number" min="0" value={form.meters} onChange={(e) => setForm({ ...form, meters: e.target.value })} placeholder="e.g. 750" className="w-full px-3 py-2 font-mono-tech border border-[#D4D1C7] rounded-md bg-white" />
          </div>
          <div>
            <label className="block font-medium text-[#454A50] mb-1">Downtime (minutes)</label>
            <input type="number" min="0" value={form.downtimeMin} onChange={(e) => setForm({ ...form, downtimeMin: e.target.value })} className="w-full px-3 py-2 font-mono-tech border border-[#D4D1C7] rounded-md bg-white" />
          </div>
          <div className="sm:col-span-2 lg:col-span-3">
            <label className="block font-medium text-[#454A50] mb-1">Notes</label>
            <input value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Optional shift note" className="w-full px-3 py-2 border border-[#D4D1C7] rounded-md bg-white" />
          </div>
          <div className="sm:col-span-2 lg:col-span-3 flex items-center justify-between pt-2">
            <span className="text-[#6B7076]">Submitting automatically triggers the Owner&apos;s 4-Agent AI verification &amp; salary calculation.</span>
            <button type="submit" disabled={saving} className="px-5 py-2.5 rounded-md bg-[#1D4E89] hover:bg-[#163D6B] text-white font-semibold">
              {saving ? 'Submitting...' : 'Submit Daily Log'}
            </button>
          </div>
        </form>

        {lastAgentRun && (
          <div className="mt-5 p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>
              Log saved for <strong>{lastAgentRun.machineId}</strong> ({lastAgentRun.workerName}).
              {lastAgentRun.updatedTask ? ` Live-added to active task "${lastAgentRun.updatedTask.title}".` : ' Sent to Owner dashboard & Multi-Agent AI system.'}
            </span>
          </div>
        )}
      </div>

      <div className="card-3d overflow-hidden">
        <div className="px-5 py-3 border-b border-[#ECEAE3] flex items-center gap-2">
          <Cpu className="w-4 h-4 text-[#6B7076]" />
          <h3 className="text-sm font-semibold text-[#141619]">Recent Submitted Logs</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#F7F6F2] text-[#6B7076] uppercase font-mono-tech text-[11px]">
              <tr>
                <th className="px-4 py-2.5">Date</th>
                <th className="px-4 py-2.5">Shift</th>
                <th className="px-4 py-2.5">Machine</th>
                <th className="px-4 py-2.5">Worker</th>
                <th className="px-4 py-2.5 text-right">Picks</th>
                <th className="px-4 py-2.5 text-right">Downtime</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECEAE3]">
              {logs.map((l) => (
                <tr key={l.id}>
                  <td className="px-4 py-2.5 font-mono-tech text-[#6B7076]">{l.date}</td>
                  <td className="px-4 py-2.5">{l.shift}</td>
                  <td className="px-4 py-2.5 font-medium">{l.machineId}</td>
                  <td className="px-4 py-2.5">{l.workerName}</td>
                  <td className="px-4 py-2.5 text-right font-mono-tech font-semibold">{l.picks.toLocaleString('en-IN')}</td>
                  <td className="px-4 py-2.5 text-right font-mono-tech">{l.downtimeMin} min</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
