import React, { useEffect, useState } from 'react';
import { Palette, Upload, Sparkles, CheckCircle2 } from 'lucide-react';
import { api } from '../api.js';

function SareeSwatch({ body, zari, accent, variant }) {
  return (
    <svg viewBox="0 0 240 120" className="w-full h-28 rounded-md border border-[#DFDDD4]">
      <rect width="240" height="120" fill={body} />
      {/* Top & Bottom Zari Borders */}
      <rect y="0" width="240" height="18" fill={zari} opacity="0.92" />
      <rect y="102" width="240" height="18" fill={zari} opacity="0.92" />
      {/* Temple / Zigzag Border Motifs */}
      {Array.from({ length: 12 }).map((_, i) => (
        <polygon key={`t${i}`} points={`${i * 20},18 ${i * 20 + 10},4 ${i * 20 + 20},18`} fill={accent} opacity="0.85" />
      ))}
      {Array.from({ length: 12 }).map((_, i) => (
        <polygon key={`b${i}`} points={`${i * 20},102 ${i * 20 + 10},116 ${i * 20 + 20},102`} fill={accent} opacity="0.85" />
      ))}
      {/* Pallu Section */}
      <rect x="176" y="18" width="64" height="84" fill={accent} opacity="0.85" />
      <rect x="182" y="24" width="52" height="72" fill="none" stroke={zari} strokeWidth="2.5" strokeDasharray={variant === 1 ? '4 3' : 'none'} />
      <circle cx="208" cy="60" r="16" fill="none" stroke={zari} strokeWidth="2" />
      <circle cx="208" cy="60" r="6" fill={zari} />
      {/* Repeating Body Buttis */}
      {[34, 78, 122, 152].map((cx) =>
        [42, 78].map((cy) =>
          variant === 0 ? (
            <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="5" fill={zari} opacity="0.9" />
          ) : variant === 1 ? (
            <polygon key={`${cx}-${cy}`} points={`${cx},${cy - 7} ${cx + 6},${cy} ${cx},${cy + 7} ${cx - 6},${cy}`} fill={zari} opacity="0.9" />
          ) : (
            <rect key={`${cx}-${cy}`} x={cx - 5} y={cy - 5} width="10" height="10" transform={`rotate(45 ${cx} ${cy})`} fill={zari} opacity="0.9" />
          )
        )
      )}
    </svg>
  );
}

function buildSamplesFromNotes(notes) {
  const n = (notes || '').toLowerCase();
  const isNavy = n.includes('navy') || n.includes('blue');
  const isGreen = n.includes('green') || n.includes('emerald');
  const body = isNavy ? '#162F55' : isGreen ? '#144D3A' : '#6E1D2A';
  return [
    { id: 'S-1', label: 'Royal Temple Gold', body, zari: '#EAB308', accent: '#3B0F1A', variant: 0 },
    { id: 'S-2', label: 'Diamond Zari Butti', body: '#1F3A5F', zari: '#CBD5E1', accent: '#0F1F38', variant: 1 },
    { id: 'S-3', label: 'Bridal Heritage Pallu', body: '#4C1D3D', zari: '#F59E0B', accent: '#270F20', variant: 2 }
  ];
}

export default function DesignStudioView() {
  const [orders, setOrders] = useState([]);
  const [designs, setDesigns] = useState([]);
  const [notes, setNotes] = useState('Bridal maroon gold zari temple border peacock pallu');
  const [reqFileName, setReqFileName] = useState('');
  const [samples, setSamples] = useState([]);
  const [assignOrderId, setAssignOrderId] = useState('Order 1');
  const [assignedMsg, setAssignedMsg] = useState('');

  const load = async () => {
    const [o, d] = await Promise.all([api.getOrders(), api.getDesigns()]);
    setOrders(o);
    setDesigns(d);
    if (o.length > 0 && !assignOrderId) setAssignOrderId(o[0].id);
  };
  useEffect(() => { load(); }, []);

  const generateSamples = (e) => {
    e.preventDefault();
    setAssignedMsg('');
    setSamples(buildSamplesFromNotes(notes));
  };

  const assignSample = async (sample) => {
    await api.addDesign({
      name: `${sample.label} (${assignOrderId})`,
      buyer: orders.find((o) => o.id === assignOrderId)?.buyer || 'Assigned Order',
      designer: 'AI Concept + Designer',
      hookCount: 2688,
      pickDensity: '145 PPI',
      feederColors: sample.label,
      fileName: `${sample.id}_${assignOrderId.replace(/\s+/g, '_')}.jc5`,
      status: 'Assigned to Order',
      machineId: 'Loom 1'
    });
    setAssignedMsg(`Assigned "${sample.label}" sample to ${assignOrderId}!`);
    await load();
  };

  return (
    <div className="space-y-5">
      <form onSubmit={generateSamples} className="card-3d p-5 space-y-4 text-xs">
        <div className="flex items-center gap-2 pb-3 border-b border-[#ECEAE3]">
          <Palette className="w-4 h-4 text-[#1D4E89]" />
          <div>
            <h2 className="text-sm font-semibold text-[#141619]">AI Saree Design Generator &amp; Order Assigner</h2>
            <p className="text-[#6B7076]">Upload client requirement file + notes → generate saree samples → assign selected sample to an order.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <label className="flex items-center gap-3 p-3 rounded-lg border border-dashed border-[#B8B4A8] bg-[#FAF9F6] cursor-pointer hover:border-[#1D4E89]">
            <input type="file" accept="image/*,.pdf,.doc,.docx,.txt" className="hidden" onChange={(e) => setReqFileName(e.target.files?.[0]?.name || '')} />
            <Upload className="w-5 h-5 text-[#1D4E89] shrink-0" />
            <div className="min-w-0">
              <div className="font-semibold text-[#141619]">Upload Client Requirement File</div>
              <div className="text-[11px] text-[#6B7076] truncate">{reqFileName || 'Attach client photo, sketch, or PDF'}</div>
            </div>
          </label>

          <div>
            <label className="block font-medium text-[#454A50] mb-1">Assign Selected Sample to Order</label>
            <select value={assignOrderId} onChange={(e) => setAssignOrderId(e.target.value)} className="w-full px-3 py-2 border border-[#D4D1C7] rounded-md bg-white">
              {orders.map((o) => <option key={o.id} value={o.id}>{o.id} — {o.buyer} ({o.fabric})</option>)}
            </select>
          </div>
        </div>

        <div className="flex gap-2">
          <input
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Enter saree requirements (colors, border, pallu, motif)..."
            className="flex-1 px-3 py-2 border border-[#D4D1C7] rounded-md bg-white"
          />
          <button type="submit" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#1D4E89] hover:bg-[#163D6B] text-white font-semibold">
            <Sparkles className="w-3.5 h-3.5" /> Generate Saree Samples
          </button>
        </div>

        {assignedMsg && (
          <div className="p-3 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-900 font-medium flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" /> {assignedMsg}
          </div>
        )}
      </form>

      {samples.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {samples.map((s) => (
            <div key={s.id} className="card-3d p-4 space-y-3 text-xs">
              <SareeSwatch {...s} />
              <div className="flex items-center justify-between">
                <span className="font-semibold text-[#141619]">{s.label}</span>
                <span className="font-mono-tech text-[10px] text-[#6B7076]">{s.id}</span>
              </div>
              <button
                onClick={() => assignSample(s)}
                className="w-full py-2 rounded-md bg-[#141619] hover:bg-[#2B2F36] text-white font-semibold"
              >
                Select &amp; Assign to {assignOrderId}
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="card-3d overflow-hidden">
        <div className="px-5 py-3 border-b border-[#ECEAE3] font-semibold text-sm">Assigned Designs &amp; Order Links</div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#F7F6F2] text-[#6B7076] uppercase font-mono-tech text-[11px]">
              <tr>
                <th className="px-4 py-2">Design</th>
                <th className="px-4 py-2">Buyer / Order</th>
                <th className="px-4 py-2">Hooks</th>
                <th className="px-4 py-2">File</th>
                <th className="px-4 py-2">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECEAE3]">
              {designs.map((d) => (
                <tr key={d.id}>
                  <td className="px-4 py-2.5 font-semibold">{d.name}</td>
                  <td className="px-4 py-2.5">{d.buyer}</td>
                  <td className="px-4 py-2.5 font-mono-tech">{d.hookCount}</td>
                  <td className="px-4 py-2.5 font-mono-tech text-[#1D4E89]">{d.fileName}</td>
                  <td className="px-4 py-2.5"><span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-800 border border-blue-200 text-[10px] font-medium">{d.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
