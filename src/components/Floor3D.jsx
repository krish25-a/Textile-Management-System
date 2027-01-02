import React, { useState } from 'react';
import { Layers, RotateCcw, ZoomIn, ZoomOut, Sparkles, Compass } from 'lucide-react';

const STATUS_COLORS = {
  running: { top: '#176240', front: '#114A30', side: '#0B3321', beacon: '#34D399', label: 'Running' },
  alert: { top: '#C2410C', front: '#9A3412', side: '#6B240C', beacon: '#FB923C', label: 'Alert / Low Picks' },
  idle: { top: '#475569', front: '#334155', side: '#1E293B', beacon: '#94A3B8', label: 'Idle' }
};

const PRESETS = [
  { label: 'Isometric', rx: 56, rz: -38, z: 1.02 },
  { label: 'Low Angle', rx: 68, rz: -26, z: 1.08 },
  { label: 'Top Plan', rx: 14, rz: 0, z: 0.96 },
  { label: 'Side 3D', rx: 58, rz: -64, z: 1.0 }
];

export default function Floor3D({ machines = [], highlightMachines = [], selectedId, onSelect }) {
  const [rotZ, setRotZ] = useState(-38);
  const [rotX, setRotX] = useState(56);
  const [zoom, setZoom] = useState(1.02);

  return (
    <div className="rounded-xl border border-[#2A2F38] bg-[#14171D] overflow-hidden shadow-xl flex flex-col">
      {/* Precision Dark Header */}
      <div className="px-5 py-3.5 border-b border-[#252A33] flex flex-wrap items-center justify-between gap-3 bg-[#181C24]">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded bg-[#1D4E89] flex items-center justify-center text-white">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <div className="text-sm font-semibold text-white tracking-tight flex items-center gap-2">
              3D Spatial Loom Twin
              {highlightMachines.length > 0 && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono-tech bg-[#1D4E89]/30 text-[#93C5FD] border border-[#3B82F6]/40">
                  <Sparkles className="w-3 h-3" /> {highlightMachines.join(', ')}
                </span>
              )}
            </div>
            <div className="text-[11px] text-[#8E96A4]">Multi-tier extruded industrial model · Live status beacons</div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {PRESETS.map((p) => (
            <button
              key={p.label}
              onClick={() => { setRotX(p.rx); setRotZ(p.rz); setZoom(p.z); }}
              className="px-2.5 py-1 text-[11px] font-medium rounded bg-[#232833] hover:bg-[#2F3645] text-[#CBD5E1] border border-[#323A49] transition-colors"
            >
              {p.label}
            </button>
          ))}
          <button onClick={() => setRotZ((v) => v - 15)} className="px-2 py-1 text-xs bg-[#232833] hover:bg-[#2F3645] text-white border border-[#323A49] rounded">⟲</button>
          <button onClick={() => setRotZ((v) => v + 15)} className="px-2 py-1 text-xs bg-[#232833] hover:bg-[#2F3645] text-white border border-[#323A49] rounded">⟳</button>
          <button onClick={() => setZoom((z) => Math.max(0.75, Number((z - 0.08).toFixed(2))))} className="p-1.5 bg-[#232833] hover:bg-[#2F3645] text-white border border-[#323A49] rounded"><ZoomOut className="w-3.5 h-3.5" /></button>
          <button onClick={() => setZoom((z) => Math.min(1.28, Number((z + 0.08).toFixed(2))))} className="p-1.5 bg-[#232833] hover:bg-[#2F3645] text-white border border-[#323A49] rounded"><ZoomIn className="w-3.5 h-3.5" /></button>
          <button onClick={() => { setRotZ(-38); setRotX(56); setZoom(1.02); }} className="p-1.5 bg-[#232833] hover:bg-[#2F3645] text-white border border-[#323A49] rounded"><RotateCcw className="w-3.5 h-3.5" /></button>
        </div>
      </div>

      {/* 3D Architectural Stage */}
      <div
        className="iso-viewport relative flex items-center justify-center overflow-hidden select-none"
        style={{
          height: `${Math.max(410, Math.ceil(machines.length / 3) * 130 + 180)}px`,
          background: 'radial-gradient(circle at 50% 35%, #232A36 0%, #12151C 72%)'
        }}
      >
        {/* Subtle legend */}
        <div className="absolute top-3 left-3 z-20 flex gap-3 bg-[#181C24]/90 backdrop-blur border border-[#2F3645] rounded-md px-3 py-1.5 text-[11px] font-medium text-[#CBD5E1]">
          {Object.entries(STATUS_COLORS).map(([k, v]) => (
            <span key={k} className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full" style={{ background: v.beacon, boxShadow: `0 0 8px ${v.beacon}` }} />
              {v.label}
            </span>
          ))}
        </div>

        <div
          className="iso-stage relative w-[470px]"
          style={{ height: `${Math.max(270, Math.ceil(machines.length / 3) * 130 + 10)}px`, transform: `scale(${zoom}) rotateX(${rotX}deg) rotateZ(${rotZ}deg)` }}
        >
          {/* Thick extruded concrete floor deck */}
          <div
            className="absolute inset-0 rounded-lg border border-[#3F4A5C]"
            style={{
              backgroundColor: '#1E242E',
              backgroundImage:
                'linear-gradient(to right, rgba(148,163,184,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.12) 1px, transparent 1px)',
              backgroundSize: '24px 24px',
              boxShadow: '28px 30px 0px #0E1117, 36px 46px 60px rgba(0,0,0,0.75)'
            }}
          />

          {/* Walkway center rail */}
          <div
            className="absolute left-4 right-4 h-[14px] rounded-sm border border-amber-500/35"
            style={{
              top: '128px',
              background: 'repeating-linear-gradient(45deg, rgba(245,158,11,0.18), rgba(245,158,11,0.18) 8px, transparent 8px, transparent 16px)',
              transform: 'translateZ(2px)'
            }}
          />

          {/* Multi-tier 3D Loom Machines */}
          {machines.map((m) => {
            const st = STATUS_COLORS[m.status] || STATUS_COLORS.idle;
            const isHighlighted = highlightMachines.includes(m.id);
            const isSelected = selectedId === m.id;
            const height = isHighlighted ? 54 : 42;
            const left = 28 + m.col * 144;
            const top = 26 + m.row * 130;

            return (
              <div
                key={m.id}
                onClick={() => onSelect && onSelect(m.id)}
                className={`iso-machine absolute w-[120px] h-[78px] ${isSelected || isHighlighted ? 'iso-machine-selected' : ''}`}
                style={{ left, top }}
              >
                {/* Ground shadow */}
                <div
                  className="absolute inset-0 rounded"
                  style={{
                    background: isHighlighted ? 'rgba(59,130,246,0.45)' : 'rgba(0,0,0,0.55)',
                    transform: 'translate(10px, 12px) translateZ(1px)',
                    filter: 'blur(6px)'
                  }}
                />

                {/* Base pedestal plinth */}
                <div
                  className="absolute inset-[-4px] rounded border border-white/10"
                  style={{ background: '#0F1319', transform: 'translateZ(4px)' }}
                />

                {/* Front extruded wall */}
                <div
                  className="absolute left-0 right-0 bottom-0 border border-black/30"
                  style={{ height: `${height}px`, background: isHighlighted ? '#163D6B' : st.front, transformOrigin: 'bottom', transform: 'rotateX(-90deg)' }}
                />
                {/* Right extruded wall */}
                <div
                  className="absolute top-0 bottom-0 right-0 border border-black/30"
                  style={{ width: `${height}px`, background: isHighlighted ? '#102C4D' : st.side, transformOrigin: 'right', transform: 'rotateY(90deg)' }}
                />

                {/* Top machine deck */}
                <div
                  className="iso-face rounded-[4px] flex flex-col justify-between p-2.5 border"
                  style={{
                    background: isHighlighted
                      ? 'linear-gradient(135deg, #2563EB 0%, #1D4E89 100%)'
                      : `linear-gradient(135deg, ${st.top} 0%, ${st.front} 100%)`,
                    borderColor: isSelected || isHighlighted ? '#FFFFFF' : 'rgba(255,255,255,0.28)',
                    transform: `translateZ(${height}px)`,
                    boxShadow: isHighlighted
                      ? '0 0 0 3px #FFFFFF, 0 0 28px rgba(59,130,246,0.85)'
                      : isSelected
                      ? '0 0 0 2px #60A5FA, 0 0 18px rgba(96,165,250,0.45)'
                      : 'none'
                  }}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono-tech text-[11px] font-bold text-white tracking-tight">{m.id}</span>
                    {/* Raised beacon indicator */}
                    <span
                      className={`w-2.5 h-2.5 rounded-full ${m.status === 'alert' || isHighlighted ? 'animate-pulse' : ''}`}
                      style={{ background: isHighlighted ? '#93C5FD' : st.beacon, boxShadow: `0 0 10px ${isHighlighted ? '#93C5FD' : st.beacon}` }}
                    />
                  </div>
                  {/* Animated weaving shuttle / warp beam bar */}
                  <div className={`h-1.5 w-full rounded-full bg-black/30 overflow-hidden my-1 ${m.status === 'running' ? 'shuttle-beam' : ''}`}>
                    <div className="h-full rounded-full bg-white/80" style={{ width: `${m.healthScore}%` }} />
                  </div>
                  <div className="flex items-end justify-between text-white">
                    <span className="text-[9px] uppercase tracking-wider opacity-85">{m.type}</span>
                    <span className="font-mono-tech text-[11px] font-semibold">{m.healthScore}%</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="absolute bottom-3 right-3 text-[10px] font-mono-tech text-[#94A3B8] bg-[#181C24]/90 px-2.5 py-1 rounded border border-[#2F3645] flex items-center gap-1.5">
          <Compass className="w-3 h-3 text-[#60A5FA]" />
          ROT {rotZ}° · TILT {rotX}° · {Math.round(zoom * 100)}%
        </div>
      </div>
    </div>
  );
}
