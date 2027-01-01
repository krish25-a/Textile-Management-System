import React, { useState } from 'react';
import { RotateCcw, ZoomIn, ZoomOut, Layers, CheckCircle2, AlertTriangle, Wrench, PauseCircle, Plus } from 'lucide-react';
import { textileApi } from '../api.js';

const STATUS_STYLE = {
  running: { top: '#1E5F3E', front: '#15472E', side: '#0F3622', badge: 'bg-emerald-50 text-emerald-800 border-emerald-200', dot: 'bg-emerald-500', label: 'Running' },
  alert: { top: '#C2410C', front: '#9A3412', side: '#7C2D12', badge: 'bg-red-50 text-red-800 border-red-200', dot: 'bg-red-500', label: 'Quality Alert' },
  idle: { top: '#64748B', front: '#475569', side: '#334155', badge: 'bg-slate-100 text-slate-700 border-slate-200', dot: 'bg-slate-400', label: 'Idle' },
  maintenance: { top: '#B45309', front: '#92400E', side: '#78350F', badge: 'bg-amber-50 text-amber-800 border-amber-200', dot: 'bg-amber-500', label: 'Maintenance' }
};

export default function FactoryFloor3D({ machines, orders, onRefresh }) {
  const [selectedId, setSelectedId] = useState('Loom 4');
  const [rotZ, setRotZ] = useState(-38);
  const [rotX, setRotX] = useState(54);
  const [zoom, setZoom] = useState(1);
  const [shiftMeters, setShiftMeters] = useState(120);
  const [shiftNote, setShiftNote] = useState('');
  const [saving, setSaving] = useState(false);

  const selected = machines.find((m) => m.id === selectedId) || machines[0];
  const activeOrder = orders.find((o) => o.id === selected?.currentOrder);

  const handleLogShift = async (e) => {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    try {
      await textileApi.logShift({
        machineId: selected.id,
        orderId: selected.currentOrder || orders[0]?.id,
        shift: 'Day',
        operator: selected.operator || 'Supervisor',
        meters: Number(shiftMeters) || 100,
        downtimeMin: 0,
        reason: shiftNote || '1-tap floor update'
      });
      setShiftNote('');
      onRefresh();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
      {/* 3D Isometric Stage */}
      <div className="xl:col-span-8 card-3d overflow-hidden flex flex-col">
        <div className="px-5 py-3.5 border-b border-[#E5E3DA] flex flex-wrap items-center justify-between gap-3 bg-white">
          <div>
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#1D4E89]" />
              <h2 className="text-sm font-semibold tracking-tight text-[#141619]">
                3D Digital Floor Twin — Bay A
              </h2>
            </div>
            <p className="text-xs text-[#6B7076] mt-0.5">
              Click any loom, dye vat, or inspection table to inspect live status (updated via shift logs — no IoT required).
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setRotZ((v) => v - 15)}
              className="px-2.5 py-1.5 text-xs font-medium bg-[#F4F3EF] hover:bg-[#E7E5DC] border border-[#DFDDD4] rounded-md text-[#141619]"
              title="Rotate Left"
            >
              ⟲ Left
            </button>
            <button
              onClick={() => setRotZ((v) => v + 15)}
              className="px-2.5 py-1.5 text-xs font-medium bg-[#F4F3EF] hover:bg-[#E7E5DC] border border-[#DFDDD4] rounded-md text-[#141619]"
              title="Rotate Right"
            >
              Right ⟳
            </button>
            <button
              onClick={() => setZoom((z) => Math.max(0.75, Number((z - 0.1).toFixed(2))))}
              className="p-1.5 bg-[#F4F3EF] hover:bg-[#E7E5DC] border border-[#DFDDD4] rounded-md"
              title="Zoom out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setZoom((z) => Math.min(1.25, Number((z + 0.1).toFixed(2))))}
              className="p-1.5 bg-[#F4F3EF] hover:bg-[#E7E5DC] border border-[#DFDDD4] rounded-md"
              title="Zoom in"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => { setRotZ(-38); setRotX(54); setZoom(1); }}
              className="p-1.5 bg-[#F4F3EF] hover:bg-[#E7E5DC] border border-[#DFDDD4] rounded-md"
              title="Reset view"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="floor-grid-bg iso-viewport relative h-[440px] flex items-center justify-center overflow-hidden select-none">
          {/* Legend */}
          <div className="absolute top-3 left-3 z-20 flex flex-wrap gap-2 bg-white/90 backdrop-blur border border-[#DFDDD4] rounded-md px-3 py-1.5 text-[11px] font-medium text-[#454A50]">
            {Object.entries(STATUS_STYLE).map(([k, v]) => (
              <span key={k} className="flex items-center gap-1.5">
                <span className={`w-2 h-2 rounded-full ${v.dot}`} />
                {v.label}
              </span>
            ))}
          </div>

          <div
            className="iso-stage relative w-[430px] h-[330px]"
            style={{
              transform: `scale(${zoom}) rotateX(${rotX}deg) rotateZ(${rotZ}deg)`
            }}
          >
            {/* Concrete Factory Slab */}
            <div
              className="absolute inset-0 rounded-md border-2 border-[#B8B4A8]"
              style={{
                background: 'linear-gradient(135deg, #F7F6F1 0%, #E7E4DA 100%)',
                boxShadow: '26px 26px 0px #C8C4B6, 32px 38px 40px rgba(20,22,25,0.22)'
              }}
            />

            {/* Zone labels on floor */}
            <div className="absolute left-3 top-2 text-[10px] font-mono-tech uppercase tracking-widest text-[#7E7B72]">
              Zone A · Weaving Floor
            </div>
            <div className="absolute left-3 bottom-2 text-[10px] font-mono-tech uppercase tracking-widest text-[#7E7B72]">
              Zone B · Dyeing &amp; QC
            </div>

            {/* 3D Extruded Machine Units */}
            {machines.map((m) => {
              const st = STATUS_STYLE[m.status] || STATUS_STYLE.idle;
              const isSelected = selected?.id === m.id;
              const height = m.zone === 'Dyeing' ? 42 : m.zone === 'Quality' ? 24 : 34;
              const left = 26 + m.col * 134;
              const top = 34 + m.row * 96;

              return (
                <div
                  key={m.id}
                  onClick={() => setSelectedId(m.id)}
                  className={`iso-machine absolute w-[104px] h-[64px] ${isSelected ? 'iso-machine-selected' : ''}`}
                  style={{ left, top }}
                >
                  {/* Contact shadow */}
                  <div
                    className="absolute inset-0 rounded-sm"
                    style={{
                      background: 'rgba(20,22,25,0.18)',
                      transform: 'translate(8px, 8px) translateZ(1px)',
                      filter: 'blur(3px)'
                    }}
                  />
                  {/* Front wall */}
                  <div
                    className="absolute left-0 right-0 bottom-0 border border-black/15"
                    style={{
                      height: `${height}px`,
                      background: st.front,
                      transformOrigin: 'bottom',
                      transform: 'rotateX(-90deg)'
                    }}
                  />
                  {/* Right side wall */}
                  <div
                    className="absolute top-0 bottom-0 right-0 border border-black/15"
                    style={{
                      width: `${height}px`,
                      background: st.side,
                      transformOrigin: 'right',
                      transform: 'rotateY(90deg)'
                    }}
                  />
                  {/* Top deck */}
                  <div
                    className="iso-face rounded-[3px] flex flex-col justify-between p-2 border"
                    style={{
                      background: st.top,
                      borderColor: isSelected ? '#FFFFFF' : 'rgba(255,255,255,0.22)',
                      transform: `translateZ(${height}px)`,
                      boxShadow: isSelected ? '0 0 0 2px #1D4E89, 0 0 0 4px rgba(255,255,255,0.85)' : 'none'
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono-tech text-[11px] font-semibold text-white tracking-tight">
                        {m.id}
                      </span>
                      <span className={`w-2 h-2 rounded-full bg-white ${m.status === 'alert' ? 'animate-pulse' : 'opacity-90'}`} />
                    </div>
                    <div className="flex items-end justify-between text-white/90">
                      <span className="text-[9px] uppercase tracking-wider opacity-80">{m.zone}</span>
                      <span className="font-mono-tech text-[10px] font-semibold">
                        {m.efficiency > 0 ? `${m.efficiency}%` : 'OFF'}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="absolute bottom-3 right-3 text-[11px] font-mono-tech text-[#6B7076] bg-white/85 px-2.5 py-1 rounded border border-[#DFDDD4]">
            ROT {rotZ}° · TILT {rotX}° · {Math.round(zoom * 100)}%
          </div>
        </div>
      </div>

      {/* Selected Machine Inspector */}
      <div className="xl:col-span-4 card-3d p-5 flex flex-col justify-between">
        {selected && (
          <div>
            <div className="flex items-start justify-between gap-2 pb-4 border-b border-[#ECEAE3]">
              <div>
                <span className="font-mono-tech text-xs text-[#6B7076]">{selected.id} · {selected.zone}</span>
                <h3 className="text-base font-semibold text-[#141619] mt-0.5">{selected.name}</h3>
              </div>
              <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${STATUS_STYLE[selected.status]?.badge}`}>
                {selected.status === 'running' && <CheckCircle2 className="w-3.5 h-3.5" />}
                {selected.status === 'alert' && <AlertTriangle className="w-3.5 h-3.5" />}
                {selected.status === 'maintenance' && <Wrench className="w-3.5 h-3.5" />}
                {selected.status === 'idle' && <PauseCircle className="w-3.5 h-3.5" />}
                {STATUS_STYLE[selected.status]?.label}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 my-4">
              <div className="p-3 rounded-lg bg-[#F7F6F2] border border-[#E5E3DA]">
                <div className="text-[11px] text-[#6B7076]">Efficiency</div>
                <div className="font-mono-tech text-lg font-semibold text-[#141619] mt-0.5">{selected.efficiency}%</div>
              </div>
              <div className="p-3 rounded-lg bg-[#F7F6F2] border border-[#E5E3DA]">
                <div className="text-[11px] text-[#6B7076]">Defect Rate</div>
                <div className={`font-mono-tech text-lg font-semibold mt-0.5 ${selected.defectRate > 3 ? 'text-red-700' : 'text-[#141619]'}`}>
                  {selected.defectRate}%
                </div>
              </div>
              <div className="p-3 rounded-lg bg-[#F7F6F2] border border-[#E5E3DA]">
                <div className="text-[11px] text-[#6B7076]">Output Today</div>
                <div className="font-mono-tech text-sm font-semibold text-[#141619] mt-1">
                  {selected.outputToday} / {selected.targetToday} m
                </div>
              </div>
              <div className="p-3 rounded-lg bg-[#F7F6F2] border border-[#E5E3DA]">
                <div className="text-[11px] text-[#6B7076]">Yarn Lot</div>
                <div className="font-mono-tech text-sm font-semibold text-[#141619] mt-1">
                  {selected.yarnLot || '—'}
                </div>
              </div>
            </div>

            <div className="space-y-2 text-xs text-[#454A50] mb-5">
              <div className="flex justify-between py-1 border-b border-[#F0EEE8]">
                <span className="text-[#6B7076]">Operator / Shift</span>
                <span className="font-medium text-[#141619]">{selected.operator} ({selected.shift})</span>
              </div>
              <div className="flex justify-between py-1 border-b border-[#F0EEE8]">
                <span className="text-[#6B7076]">Assigned Order</span>
                <span className="font-mono-tech font-medium text-[#1D4E89]">
                  {activeOrder ? `${activeOrder.id} · ${activeOrder.buyer}` : 'None'}
                </span>
              </div>
            </div>

            {/* 1-Tap Operator Shift Log */}
            <form onSubmit={handleLogShift} className="pt-4 border-t border-[#ECEAE3] space-y-2.5">
              <div className="text-xs font-semibold text-[#141619]">Quick Shift Output Entry (No IoT)</div>
              <div className="grid grid-cols-3 gap-2">
                <input
                  type="number"
                  value={shiftMeters}
                  onChange={(e) => setShiftMeters(e.target.value)}
                  className="col-span-1 px-2.5 py-1.5 text-xs font-mono-tech bg-white border border-[#D4D1C7] rounded-md focus:outline-none focus:border-[#1D4E89]"
                  placeholder="Meters"
                />
                <input
                  type="text"
                  value={shiftNote}
                  onChange={(e) => setShiftNote(e.target.value)}
                  className="col-span-2 px-2.5 py-1.5 text-xs bg-white border border-[#D4D1C7] rounded-md focus:outline-none focus:border-[#1D4E89]"
                  placeholder="Note (e.g. cone change)"
                />
              </div>
              <button
                type="submit"
                disabled={saving}
                className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-md bg-[#1D4E89] hover:bg-[#163D6B] text-white text-xs font-medium transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                {saving ? 'Logging...' : `Log Output to ${selected.id}`}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
