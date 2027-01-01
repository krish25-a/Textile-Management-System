import React, { useEffect, useState } from 'react';
import { Camera, AlertTriangle, ShieldAlert } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { textileApi } from '../api.js';

export default function QualityView({ onRefreshOverview }) {
  const [data, setData] = useState({ defects: [], rootCause: { insights: [], byMachine: [], byType: [] } });
  const [form, setForm] = useState({
    machineId: 'LM-04',
    shift: 'Night',
    yarnLot: 'YL-40C-B4',
    notes: 'Oil stain near selvage edge',
    filename: 'loom4_oil_sample.jpg'
  });
  const [prediction, setPrediction] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const load = () => textileApi.getDefects().then(setData).catch(() => {});

  useEffect(() => {
    load();
  }, []);

  const handleInspect = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const pred = await textileApi.inspectSample({ filename: form.filename, notes: form.notes });
      setPrediction(pred);
      await textileApi.logDefect({
        machineId: form.machineId,
        shift: form.shift,
        yarnLot: form.yarnLot,
        type: pred.type,
        severity: pred.severity,
        confidence: pred.confidence,
        notes: form.notes
      });
      await load();
      if (onRefreshOverview) onRefreshOverview();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Root Cause Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {(data.rootCause.insights || []).map((ins) => (
          <div key={ins.id} className="card-3d p-4 border-l-4 border-l-red-600 flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <div className="text-xs font-mono-tech uppercase tracking-wider text-red-700 font-semibold">
                AI Root-Cause Finding · {ins.id}
              </div>
              <div className="text-sm font-semibold text-[#141619]">{ins.title}</div>
              <p className="text-xs text-[#454A50]">{ins.detail}</p>
              <p className="text-xs font-medium text-[#1D4E89] pt-1">Action: {ins.recommendation}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Phone Photo Defect Inspection */}
        <form onSubmit={handleInspect} className="xl:col-span-5 card-3d p-5 space-y-3.5">
          <div className="flex items-center gap-2 pb-3 border-b border-[#ECEAE3]">
            <Camera className="w-4 h-4 text-[#1D4E89]" />
            <div>
              <h2 className="text-sm font-semibold text-[#141619]">Phone Photo Defect Logger</h2>
              <p className="text-xs text-[#6B7076]">Upload a quick phone photo — no industrial camera required.</p>
            </div>
          </div>

          <label className="block border border-dashed border-[#B8B4A8] rounded-lg p-4 text-center bg-[#FAF9F6] cursor-pointer hover:border-[#1D4E89] transition-colors">
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) setForm({ ...form, filename: f.name });
              }}
            />
            <Camera className="w-5 h-5 mx-auto text-[#6B7076] mb-1" />
            <div className="text-xs font-medium text-[#141619]">{form.filename}</div>
            <div className="text-[11px] text-[#6B7076] mt-0.5">Click to attach fabric defect photo</div>
          </label>

          <div className="grid grid-cols-3 gap-2 text-xs">
            <div>
              <label className="block text-[#6B7076] mb-1">Machine</label>
              <select
                value={form.machineId}
                onChange={(e) => setForm({ ...form, machineId: e.target.value })}
                className="w-full px-2 py-1.5 border border-[#D4D1C7] rounded-md bg-white"
              >
                <option>LM-01</option>
                <option>LM-02</option>
                <option>LM-04</option>
                <option>LM-05</option>
                <option>DV-02</option>
              </select>
            </div>
            <div>
              <label className="block text-[#6B7076] mb-1">Shift</label>
              <select
                value={form.shift}
                onChange={(e) => setForm({ ...form, shift: e.target.value })}
                className="w-full px-2 py-1.5 border border-[#D4D1C7] rounded-md bg-white"
              >
                <option>Day</option>
                <option>Night</option>
              </select>
            </div>
            <div>
              <label className="block text-[#6B7076] mb-1">Yarn Lot</label>
              <input
                value={form.yarnLot}
                onChange={(e) => setForm({ ...form, yarnLot: e.target.value })}
                className="w-full px-2 py-1.5 font-mono-tech border border-[#D4D1C7] rounded-md bg-white"
              />
            </div>
          </div>

          <div className="text-xs">
            <label className="block text-[#6B7076] mb-1">Inspector Notes</label>
            <input
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="e.g. oil stain, hole, broken pick, color shading"
              className="w-full px-3 py-2 border border-[#D4D1C7] rounded-md bg-white"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 rounded-md bg-[#1D4E89] hover:bg-[#163D6B] text-white text-xs font-semibold"
          >
            {submitting ? 'Analyzing...' : 'Classify & Log Defect'}
          </button>

          {prediction && (
            <div className="p-3 rounded-lg bg-[#F7F6F2] border border-[#DFDDD4] text-xs space-y-1">
              <div className="flex justify-between font-semibold">
                <span>Detected: {prediction.type}</span>
                <span className="font-mono-tech text-[#1D4E89]">{prediction.confidence}% conf.</span>
              </div>
              <div className="text-[#454A50]">{prediction.action}</div>
            </div>
          )}
        </form>

        {/* Defects by Machine Chart */}
        <div className="xl:col-span-7 card-3d p-5">
          <h3 className="text-sm font-semibold text-[#141619] mb-1">Defect Distribution by Machine</h3>
          <p className="text-xs text-[#6B7076] mb-4">Highlights recurring mechanical or yarn-lot bottlenecks.</p>
          <div className="h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.rootCause.byMachine || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E3DA" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#6B7076' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#6B7076' }} />
                <Tooltip contentStyle={{ background: '#FFFFFF', border: '1px solid #DFDDD4', borderRadius: 8, fontSize: 12 }} />
                <Bar dataKey="count" name="Logged Defects" fill="#B91C1C" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Defects Table */}
      <div className="card-3d overflow-hidden">
        <div className="px-5 py-3 border-b border-[#ECEAE3] flex items-center justify-between">
          <h3 className="text-sm font-semibold text-[#141619]">Recent Quality Inspection Log</h3>
          <span className="text-xs font-mono-tech text-[#6B7076]">{data.defects.length} entries</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#F7F6F2] text-[#6B7076] uppercase font-mono-tech text-[11px]">
              <tr>
                <th className="px-4 py-2">Roll</th>
                <th className="px-4 py-2">Machine</th>
                <th className="px-4 py-2">Defect Type</th>
                <th className="px-4 py-2">Shift / Lot</th>
                <th className="px-4 py-2">Severity</th>
                <th className="px-4 py-2">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECEAE3]">
              {data.defects.slice(0, 8).map((d) => (
                <tr key={d.id} className="hover:bg-[#FAF9F6]">
                  <td className="px-4 py-2.5 font-mono-tech font-medium">{d.rollNo}</td>
                  <td className="px-4 py-2.5 font-mono-tech">{d.machineId}</td>
                  <td className="px-4 py-2.5 font-medium text-[#141619]">{d.type}</td>
                  <td className="px-4 py-2.5 text-[#454A50]">{d.shift} · <span className="font-mono-tech">{d.yarnLot}</span></td>
                  <td className="px-4 py-2.5">
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-medium border ${
                      d.severity === 'critical'
                        ? 'bg-red-50 text-red-800 border-red-200'
                        : d.severity === 'major'
                        ? 'bg-amber-50 text-amber-800 border-amber-200'
                        : 'bg-slate-100 text-slate-700 border-slate-200'
                    }`}>
                      {d.severity === 'critical' && <AlertTriangle className="w-3 h-3" />}
                      {d.severity}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-[#6B7076]">{d.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
