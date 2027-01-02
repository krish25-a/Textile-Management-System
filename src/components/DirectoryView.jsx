import React, { useEffect, useState } from 'react';
import { UserPlus, Users, Shield, KeyRound, Trash2, Settings2, PlusCircle, Cog } from 'lucide-react';
import { api } from '../api.js';

export default function DirectoryView() {
  const [workers, setWorkers] = useState([]);
  const [ratings, setRatings] = useState({});
  const [supervisors, setSupervisors] = useState([]);
  const [machines, setMachines] = useState([]);
  const [newMachine, setNewMachine] = useState({ name: '', type: 'Airjet', targetPicks: '180000', ratePer1000Picks: '0.9' });
  const [machineMessage, setMachineMessage] = useState('');
  const [settings, setSettings] = useState({ dayBasePicks: 180000, dayBonusPer10k: 30, nightBasePicks: 190000, nightBonusPer10k: 35 });
  const [ruleShift, setRuleShift] = useState('Day');
  const [savedSetting, setSavedSetting] = useState(false);
  const [newSup, setNewSup] = useState({ name: '', shift: 'Day', phone: '' });
  const [newWrk, setNewWrk] = useState({ name: '', skillLevel: 'Mid', phone: '', advanceBalance: '0' });
  const [advForm, setAdvForm] = useState({ workerId: '', amount: '', note: 'Mid-month advance' });
  const [createdCreds, setCreatedCreds] = useState(null);
  // Keep newly issued passwords in memory only; never persist plaintext passwords.
  const [visiblePasswords, setVisiblePasswords] = useState({});

  const load = async () => {
    const [w, s, cfg, shadow, m] = await Promise.all([api.getWorkers(), api.getSupervisors(), api.getSettings(), api.getShadowOwner(), api.getMachines()]);
    setWorkers(w);
    setSupervisors(s);
    setMachines(m);
    setSettings(cfg);
    const rMap = {};
    (shadow.workerRatings || []).forEach((r) => { rMap[r.workerId] = r; });
    setRatings(rMap);
    if (!advForm.workerId && w.length > 0) setAdvForm((p) => ({ ...p, workerId: w[0].id }));
  };

  useEffect(() => { load(); }, []);

  const handleAddSupervisor = async (e) => {
    e.preventDefault();
    if (!newSup.name.trim()) return;
    const sup = await api.addSupervisor(newSup);
    setCreatedCreds(sup);
    setVisiblePasswords((current) => ({ ...current, [sup.id]: sup.password }));
    setNewSup({ name: '', shift: 'Day', phone: '' });
    await load();
  };

  const handleAddMachine = async (e) => {
    e.preventDefault();
    if (!newMachine.name.trim()) return;
    const created = await api.addMachine({ ...newMachine, targetPicks: Number(newMachine.targetPicks), ratePer1000Picks: Number(newMachine.ratePer1000Picks) });
    setMachineMessage(`${created.id} added successfully.`);
    setNewMachine({ name: '', type: 'Airjet', targetPicks: '180000', ratePer1000Picks: '0.9' });
    await load();
  };

  const handleAddWorker = async (e) => {
    e.preventDefault();
    if (!newWrk.name.trim()) return;
    await api.addWorker({ ...newWrk, advanceBalance: Number(newWrk.advanceBalance) || 0 });
    setNewWrk({ name: '', skillLevel: 'Mid', phone: '', advanceBalance: '0' });
    await load();
  };

  const handleRemoveWorker = async (w) => {
    if (!window.confirm(`Remove worker "${w.name}" from the factory directory?`)) return;
    await api.removeWorker(w.id);
    await load();
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    await api.updateSettings(settings);
    setSavedSetting(true);
    setTimeout(() => setSavedSetting(false), 2000);
  };

  const handleAddAdvance = async (e) => {
    e.preventDefault();
    if (!advForm.workerId || !advForm.amount) return;
    await api.addAdvance(advForm.workerId, { amount: Number(advForm.amount), note: advForm.note });
    setAdvForm((p) => ({ ...p, amount: '', note: 'Mid-month advance' }));
    await load();
  };

  return (
    <div className="space-y-5">
      {/* Shift Salary Bonus Rule (Shift Selector + Sliders) */}
      <form onSubmit={handleSaveSettings} className="card-3d p-5 space-y-4 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#ECEAE3]">
          <div className="flex items-center gap-2">
            <Settings2 className="w-4 h-4 text-[#1D4E89]" />
            <div>
              <div className="text-sm font-semibold text-[#141619]">Shift Salary Bonus Rules</div>
              <div className="text-[#6B7076]">Select Day or Night shift to configure its base picks and bonus slider.</div>
            </div>
          </div>
          <div className="flex gap-1.5">
            {['Day', 'Night'].map((sh) => (
              <button
                key={sh}
                type="button"
                onClick={() => setRuleShift(sh)}
                className={`px-3.5 py-1.5 rounded-md font-semibold border transition-colors ${
                  ruleShift === sh
                    ? 'bg-[#1D4E89] text-white border-[#1D4E89]'
                    : 'bg-[#F4F3EF] text-[#454A50] border-[#DFDDD4] hover:bg-[#E7E5DC]'
                }`}
              >
                {sh} Shift
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="font-medium text-[#454A50]">{ruleShift} Shift Base Picks</span>
              <span className="font-mono-tech font-bold text-[#1D4E89]">
                {(ruleShift === 'Day' ? settings.dayBasePicks ?? 180000 : settings.nightBasePicks ?? 190000).toLocaleString('en-IN')} picks
              </span>
            </div>
            <input
              type="range"
              min="100000"
              max="250000"
              step="5000"
              value={ruleShift === 'Day' ? settings.dayBasePicks ?? 180000 : settings.nightBasePicks ?? 190000}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  [ruleShift === 'Day' ? 'dayBasePicks' : 'nightBasePicks']: Number(e.target.value)
                })
              }
              className="w-full accent-[#1D4E89]"
            />
            <div className="flex justify-between text-[10px] font-mono-tech text-[#6B7076]">
              <span>1,00,000</span>
              <span>2,50,000</span>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="font-medium text-[#454A50]">{ruleShift} Bonus per 10,000 Picks Above Base</span>
              <span className="font-mono-tech font-bold text-emerald-700">
                ₹{ruleShift === 'Day' ? settings.dayBonusPer10k ?? 30 : settings.nightBonusPer10k ?? 35}
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="200"
              step="5"
              value={ruleShift === 'Day' ? settings.dayBonusPer10k ?? 30 : settings.nightBonusPer10k ?? 35}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  [ruleShift === 'Day' ? 'dayBonusPer10k' : 'nightBonusPer10k']: Number(e.target.value)
                })
              }
              className="w-full accent-emerald-700"
            />
            <div className="flex justify-between text-[10px] font-mono-tech text-[#6B7076]">
              <span>₹0</span>
              <span>₹200</span>
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-1">
          <button type="submit" className="px-5 py-2 rounded-md bg-[#1D4E89] hover:bg-[#163D6B] text-white font-semibold">
            {savedSetting ? 'Saved!' : `Save ${ruleShift} Shift Rules`}
          </button>
        </div>
      </form>

      <div className="card-3d p-5 space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-[#ECEAE3]">
          <Cog className="w-4 h-4 text-[#1D4E89]" />
          <div><h2 className="text-sm font-semibold">Machine Register</h2><p className="text-xs text-[#6B7076]">Add looms to production, shift logging and the factory floor.</p></div>
        </div>
        <form onSubmit={handleAddMachine} className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs">
          <input required minLength="2" value={newMachine.name} onChange={(e) => setNewMachine({ ...newMachine, name: e.target.value })} placeholder="Machine name (e.g. Airjet Loom 7)" className="px-3 py-2 border border-[#D4D1C7] rounded-md bg-white" />
          <select value={newMachine.type} onChange={(e) => setNewMachine({ ...newMachine, type: e.target.value })} className="px-3 py-2 border border-[#D4D1C7] rounded-md bg-white"><option>Airjet</option><option>Rapier</option></select>
          <input type="number" min="50000" max="300000" value={newMachine.targetPicks} onChange={(e) => setNewMachine({ ...newMachine, targetPicks: e.target.value })} placeholder="Target picks" className="px-3 py-2 border border-[#D4D1C7] rounded-md bg-white" />
          <button type="submit" className="px-3 py-2 rounded-md bg-[#1D4E89] text-white font-semibold">Add Machine</button>
        </form>
        {machineMessage && <p className="text-xs text-emerald-700">{machineMessage}</p>}
        <div className="flex flex-wrap gap-2 text-xs">{machines.map((m) => <span key={m.id} className="rounded-md border border-[#DFDDD4] px-3 py-2 bg-[#FAF9F6]"><strong>{m.id}</strong> · {m.name} · {m.status}</span>)}</div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        {/* Supervisors */}
        <div className="card-3d p-5 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-[#ECEAE3]">
            <Shield className="w-4 h-4 text-[#1D4E89]" />
            <div>
              <h2 className="text-sm font-semibold text-[#141619]">Supervisors (Auto Login Credentials)</h2>
              <p className="text-xs text-[#6B7076]">Adding a supervisor creates their login. The password is shown only once.</p>
            </div>
          </div>

          <form onSubmit={handleAddSupervisor} className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
            <input required value={newSup.name} onChange={(e) => setNewSup({ ...newSup, name: e.target.value })} placeholder="Supervisor name" className="px-3 py-2 border border-[#D4D1C7] rounded-md bg-white" />
            <select value={newSup.shift} onChange={(e) => setNewSup({ ...newSup, shift: e.target.value })} className="px-3 py-2 border border-[#D4D1C7] rounded-md bg-white">
              <option>Day</option>
              <option>Night</option>
            </select>
            <button type="submit" className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-md bg-[#1D4E89] hover:bg-[#163D6B] text-white font-semibold">
              <UserPlus className="w-3.5 h-3.5" /> Add Supervisor
            </button>
          </form>

          {createdCreds && (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-950 space-y-3" role="status" aria-live="polite">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-1.5 font-semibold"><KeyRound className="h-4 w-4 text-emerald-700" /> Supervisor login created</div>
                  <p className="mt-1 text-emerald-800">Save these credentials and share them securely. The password cannot be viewed again.</p>
                </div>
                <button type="button" onClick={() => setCreatedCreds(null)} className="rounded px-2 py-1 text-emerald-800 hover:bg-emerald-100">Dismiss</button>
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                <div className="rounded-md border border-emerald-200 bg-white p-3">
                  <div className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-emerald-700">Login email</div>
                  <div className="break-all font-mono-tech font-semibold">{createdCreds.email}</div>
                  <button type="button" onClick={() => navigator.clipboard?.writeText(createdCreds.email)} className="mt-2 font-semibold text-emerald-800 underline underline-offset-2">Copy email</button>
                </div>
                <div className="rounded-md border border-emerald-200 bg-white p-3">
                  <div className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-emerald-700">Temporary password</div>
                  <div className="break-all font-mono-tech font-semibold">{createdCreds.password || 'Password was not returned — check the server response.'}</div>
                  {createdCreds.password && <button type="button" onClick={() => navigator.clipboard?.writeText(createdCreds.password)} className="mt-2 font-semibold text-emerald-800 underline underline-offset-2">Copy password</button>}
                </div>
              </div>
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#F7F6F2] text-[#6B7076] uppercase font-mono-tech text-[11px]">
                <tr>
                  <th className="px-3 py-2">Name</th>
                  <th className="px-3 py-2">Shift</th>
                  <th className="px-3 py-2">Login Email</th>
                  <th className="px-3 py-2">Password</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECEAE3]">
                {supervisors.map((s) => (
                  <tr key={s.id}>
                    <td className="px-3 py-2.5 font-medium text-[#141619]">{s.name}</td>
                    <td className="px-3 py-2.5">{s.shift}</td>
                    <td className="px-3 py-2.5 font-mono-tech text-[#1D4E89]">{s.email}</td>
                    <td className="px-3 py-2.5">
                      {visiblePasswords[s.id] ? (
                        <span className="inline-flex items-center gap-2">
                          <span className="font-mono-tech font-semibold text-emerald-800">{visiblePasswords[s.id]}</span>
                          <button type="button" onClick={() => navigator.clipboard?.writeText(visiblePasswords[s.id])} className="text-[#1D4E89] underline underline-offset-2">Copy</button>
                        </span>
                      ) : <span className="text-[#8A8F95]">Not available — password was shown only once</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Workers + Remove + Advance Ledger */}
        <div className="card-3d p-5 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-[#ECEAE3]">
            <Users className="w-4 h-4 text-[#1D4E89]" />
            <div>
              <h2 className="text-sm font-semibold text-[#141619]">Workers Directory &amp; Advances</h2>
              <p className="text-xs text-[#6B7076]">Add/remove workers and record mid-month salary advances.</p>
            </div>
          </div>

          <form onSubmit={handleAddWorker} className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs">
            <input required value={newWrk.name} onChange={(e) => setNewWrk({ ...newWrk, name: e.target.value })} placeholder="Worker name" className="sm:col-span-2 px-3 py-2 border border-[#D4D1C7] rounded-md bg-white" />
            <input type="number" value={newWrk.advanceBalance} onChange={(e) => setNewWrk({ ...newWrk, advanceBalance: e.target.value })} placeholder="Advance (₹)" className="px-3 py-2 font-mono-tech border border-[#D4D1C7] rounded-md bg-white" />
            <button type="submit" className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-md bg-[#141619] hover:bg-[#2B2F36] text-white font-semibold">
              <UserPlus className="w-3.5 h-3.5" /> Add
            </button>
          </form>

          {/* Mid-Month Advance Entry */}
          <form onSubmit={handleAddAdvance} className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs pt-2 border-t border-[#ECEAE3]">
            <select value={advForm.workerId} onChange={(e) => setAdvForm({ ...advForm, workerId: e.target.value })} className="px-2 py-1.5 border border-[#D4D1C7] rounded-md bg-white">
              {workers.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
            </select>
            <input required type="number" value={advForm.amount} onChange={(e) => setAdvForm({ ...advForm, amount: e.target.value })} placeholder="Adv ₹" className="px-2 py-1.5 font-mono-tech border border-[#D4D1C7] rounded-md bg-white" />
            <input value={advForm.note} onChange={(e) => setAdvForm({ ...advForm, note: e.target.value })} placeholder="Note" className="px-2 py-1.5 border border-[#D4D1C7] rounded-md bg-white" />
            <button type="submit" className="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-md bg-amber-600 hover:bg-amber-700 text-white font-semibold">
              <PlusCircle className="w-3.5 h-3.5" /> Record Adv
            </button>
          </form>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#F7F6F2] text-[#6B7076] uppercase font-mono-tech text-[11px]">
                <tr>
                  <th className="px-3 py-2">Name</th>
                  <th className="px-3 py-2">AI Rating (Live)</th>
                  <th className="px-3 py-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECEAE3]">
                {workers.map((w) => {
                  const r = ratings[w.id];
                  return (
                    <tr key={w.id}>
                      <td className="px-3 py-2.5 font-medium text-[#141619]">
                        {w.name}
                        <div className="text-[10px] text-[#6B7076]">{w.skillLevel}</div>
                      </td>
                      <td className="px-3 py-2.5">
                        {r ? (
                          <div className="space-y-0.5">
                            <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                              r.decision === 'RETAIN & REWARD'
                                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                : r.decision === 'CONSIDER REPLACING'
                                ? 'bg-red-50 text-red-800 border-red-200'
                                : 'bg-amber-50 text-amber-800 border-amber-200'
                            }`}>
                              {r.score}/100 · {r.decision}
                            </span>
                          </div>
                        ) : <span className="text-[#6B7076]">Pending logs</span>}
                      </td>
                      <td className="px-3 py-2.5 text-right">
                        <button
                          onClick={() => handleRemoveWorker(w)}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 font-medium"
                        >
                          <Trash2 className="w-3 h-3" /> Remove
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Dedicated Live Worker Performance Rating Section */}
      <div className="card-3d overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#ECEAE3] font-semibold text-sm text-[#141619]">
          Worker Performance Rating &amp; AI Recommendations (Live)
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#F7F6F2] text-[#6B7076] uppercase font-mono-tech text-[11px]">
              <tr>
                <th className="px-4 py-2.5">Worker</th>
                <th className="px-4 py-2.5 text-right">Score</th>
                <th className="px-4 py-2.5 text-right">Avg % of Base</th>
                <th className="px-4 py-2.5 text-right">Avg Downtime</th>
                <th className="px-4 py-2.5">AI Decision</th>
                <th className="px-4 py-2.5">Reason</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECEAE3]">
              {Object.values(ratings)
                .sort((a, b) => b.score - a.score)
                .map((r) => (
                  <tr key={r.workerId} className="hover:bg-[#FAF9F6]">
                    <td className="px-4 py-2.5 font-semibold text-[#141619]">{r.workerName}</td>
                    <td className="px-4 py-2.5 text-right font-mono-tech font-bold">{r.score}/100</td>
                    <td className="px-4 py-2.5 text-right font-mono-tech">{r.avgPct}%</td>
                    <td className="px-4 py-2.5 text-right font-mono-tech">{r.avgDowntime}m</td>
                    <td className="px-4 py-2.5">
                      <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                        r.decision === 'RETAIN & REWARD'
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : r.decision === 'CONSIDER REPLACING'
                          ? 'bg-red-50 text-red-800 border-red-200'
                          : 'bg-amber-50 text-amber-800 border-amber-200'
                      }`}>
                        {r.decision}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-[#6B7076]">{r.reason}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
