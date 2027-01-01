import React, { useEffect, useState } from 'react';
import { ClipboardCheck, CheckCircle2 } from 'lucide-react';
import { textileApi } from '../api.js';

export default function SupervisorLogView({ user }) {
  const [machines, setMachines] = useState([]);
  const [recent, setRecent] = useState([]);
  const [form, setForm] = useState({
    machineId: 'Loom 1',
    workerName: '',
    shift: 'Day',
    picks: '',
    meters: '',
    downtimeMin: '0',
    notes: ''
  });
  const [savedMsg, setSavedMsg] = useState('');
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const [m, p] = await Promise.all([textileApi.getMachines(), textileApi.getPicks()]);
    setMachines(m.filter((x) => x.zone === 'Weaving'));
    setRecent(p.slice(0, 6));
  };

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.picks || !form.workerName) return;
    setSaving(true);
    setSavedMsg('');
    try {
      await textileApi.logPicks({
        machineId: form.machineId,
        workerName: form.workerName,
        shift: form.shift,
        picks: Number(form.picks),
        meters: Number(form.meters) || 0,
        downtimeMin: Number(form.downtimeMin) || 0,
        notes: form.notes
      });
      setSavedMsg(`Saved ${Number(form.picks).toLocaleString('en-IN')} picks for ${form.machineId} (${form.workerName}).`);
      setForm({ ...form, picks: '', meters: '', downtimeMin: '0', notes: '' });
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
            <h2 className="text-base font-semibold text-[#141619]">Daily Machine Picks Entry</h2>
            <p className="text-xs text-[#6B7076]">
              Logged in as <strong>{user.name}</strong>. Submit daily picks and output per loom.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
          <div>
            <label className="block font-medium text-[#454A50] mb-1">Machine</label>
            <select
              value={form.machineId}
              onChange={(e) => setForm({ ...form, machineId: e.target.value })}
              className="w-full px-3 py-2 border border-[#D4D1C7] rounded-md bg-white focus:outline-none focus:border-[#1D4E89]"
            >
              {machines.map((m) => (
                <option key={m.id} value={m.id}>{m.id} ({m.name})</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-medium text-[#454A50] mb-1">Worker Name</label>
            <input
              required
              value={form.workerName}
              onChange={(e) => setForm({ ...form, workerName: e.target.value })}
              placeholder="e.g. R. Patel"
              className="w-full px-3 py-2 border border-[#D4D1C7] rounded-md bg-white focus:outline-none focus:border-[#1D4E89]"
            />
          </div>

          <div>
            <label className="block font-medium text-[#454A50] mb-1">Shift</label>
            <select
              value={form.shift}
              onChange={(e) => setForm({ ...form, shift: e.target.value })}
              className="w-full px-3 py-2 border border-[#D4D1C7] rounded-md bg-white focus:outline-none focus:border-[#1D4E89]"
            >
              <option>Day</option>
              <option>Night</option>
            </select>
          </div>

          <div>
            <label className="block font-medium text-[#454A50] mb-1">Picks Completed</label>
            <input
              required
              type="number"
              min="1"
              value={form.picks}
              onChange={(e) => setForm({ ...form, picks: e.target.value })}
              placeholder="e.g. 145000"
              className="w-full px-3 py-2 font-mono-tech border border-[#D4D1C7] rounded-md bg-white focus:outline-none focus:border-[#1D4E89]"
            />
          </div>

          <div>
            <label className="block font-medium text-[#454A50] mb-1">Fabric Produced (meters)</label>
            <input
              type="number"
              min="0"
              value={form.meters}
              onChange={(e) => setForm({ ...form, meters: e.target.value })}
              placeholder="e.g. 600"
              className="w-full px-3 py-2 font-mono-tech border border-[#D4D1C7] rounded-md bg-white focus:outline-none focus:border-[#1D4E89]"
            />
          </div>

          <div>
            <label className="block font-medium text-[#454A50] mb-1">Downtime (minutes)</label>
            <input
              type="number"
              min="0"
              value={form.downtimeMin}
              onChange={(e) => setForm({ ...form, downtimeMin: e.target.value })}
              className="w-full px-3 py-2 font-mono-tech border border-[#D4D1C7] rounded-md bg-white focus:outline-none focus:border-[#1D4E89]"
            />
          </div>

          <div className="sm:col-span-2 lg:col-span-3">
            <label className="block font-medium text-[#454A50] mb-1">Notes (Optional)</label>
            <input
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="e.g. Yarn cone change, minor weft break"
              className="w-full px-3 py-2 border border-[#D4D1C7] rounded-md bg-white focus:outline-none focus:border-[#1D4E89]"
            />
          </div>

          <div className="sm:col-span-2 lg:col-span-3 flex items-center justify-between gap-3 pt-2">
            {savedMsg ? (
              <span className="inline-flex items-center gap-1.5 text-emerald-700 font-medium">
                <CheckCircle2 className="w-4 h-4" /> {savedMsg}
              </span>
            ) : (
              <span className="text-[#6B7076]">
                Entries are sent directly to the Owner&apos;s Production &amp; Salary dashboard.
              </span>
            )}
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 rounded-md bg-[#1D4E89] hover:bg-[#163D6B] text-white font-semibold"
            >
              {saving ? 'Saving...' : 'Submit Daily Log'}
            </button>
          </div>
        </form>
      </div>

      {/* Supervisor's own recent submissions (no salary figures shown) */}
      <div className="card-3d overflow-hidden">
        <div className="px-5 py-3 border-b border-[#ECEAE3]">
          <h3 className="text-sm font-semibold text-[#141619]">Recent Production Entries</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#F7F6F2] text-[#6B7076] uppercase font-mono-tech text-[11px]">
              <tr>
                <th className="px-4 py-2.5">Date</th>
                <th className="px-4 py-2.5">Machine</th>
                <th className="px-4 py-2.5">Worker</th>
                <th className="px-4 py-2.5">Shift</th>
                <th className="px-4 py-2.5 text-right">Picks</th>
                <th className="px-4 py-2.5 text-right">Meters</th>
                <th className="px-4 py-2.5 text-right">Downtime</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECEAE3]">
              {recent.map((r) => (
                <tr key={r.id}>
                  <td className="px-4 py-2.5 font-mono-tech text-[#6B7076]">{r.date}</td>
                  <td className="px-4 py-2.5 font-medium text-[#141619]">{r.machineId}</td>
                  <td className="px-4 py-2.5">{r.workerName}</td>
                  <td className="px-4 py-2.5">{r.shift}</td>
                  <td className="px-4 py-2.5 text-right font-mono-tech font-semibold">{r.picks.toLocaleString('en-IN')}</td>
                  <td className="px-4 py-2.5 text-right font-mono-tech">{r.meters} m</td>
                  <td className="px-4 py-2.5 text-right font-mono-tech">{r.downtimeMin} min</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
