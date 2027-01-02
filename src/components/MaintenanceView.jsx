import React, { useEffect, useState } from 'react';
import { Wrench, CheckCircle2, AlertTriangle } from 'lucide-react';
import { api } from '../api.js';

export default function MaintenanceView() {
  const [items, setItems] = useState([]);
  useEffect(() => { api.getMaintenance().then(setItems).catch(() => {}); }, []);

  return (
    <div className="maintenance-view space-y-4">
      <div className="card-3d maintenance-rules p-4 text-xs text-[#454A50] flex items-center gap-2.5">
        <Wrench className="w-4 h-4 text-[#1D4E89] shrink-0" />
        <span>
          <strong>AI Maintenance Rules:</strong> Evaluates the latest 10 recorded shifts per machine against — <strong>180,000 picks (Day shift)</strong> and <strong>190,000 picks (Night shift)</strong>.
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {items.map((m) => (
          <div key={m.machineId} className={`card-3d maintenance-machine-card p-5 space-y-3 border-l-4 ${
            m.maintenanceStatus === 'Maintenance Required'
              ? 'border-l-red-600'
              : m.maintenanceStatus === 'Check Machine'
              ? 'border-l-amber-500'
              : 'border-l-emerald-600'
          }`}>
            <div className="flex items-start justify-between">
              <div>
                <div className="maintenance-machine-name text-sm font-semibold text-[#141619]">{m.machineId}</div>
                <div className="maintenance-machine-type text-[11px] text-[#6B7076]">{m.machineName}</div>
              </div>
              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                m.maintenanceStatus === 'Maintenance Required'
                  ? 'bg-red-50 text-red-800 border-red-200'
                  : m.maintenanceStatus === 'Check Machine'
                  ? 'bg-amber-50 text-amber-800 border-amber-200'
                  : 'bg-emerald-50 text-emerald-800 border-emerald-200'
              }`}>
                {m.maintenanceStatus === 'Healthy' ? <CheckCircle2 className="w-3 h-3" /> : <AlertTriangle className="w-3 h-3" />}
                {m.maintenanceStatus}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="maintenance-metric-tile p-2 rounded bg-[#F7F6F2] border border-[#E5E3DA]">
                <div className="maintenance-metric-label text-[#6B7076]">Avg Picks</div>
                <div className="maintenance-metric-value font-mono-tech font-bold">{m.avgPicks.toLocaleString('en-IN')}</div>
              </div>
              <div className="p-2 rounded bg-[#F7F6F2] border border-[#E5E3DA]">
                <div className="text-[#6B7076]">Health Score</div>
                <div className="font-mono-tech font-bold">{m.healthScore}%</div>
              </div>
              <div className="p-2 rounded bg-[#F7F6F2] border border-[#E5E3DA]">
                <div className="text-[#6B7076]">Below Limit</div>
                <div className="font-mono-tech font-bold">{m.belowLimitCount} / {m.shiftsLogged}</div>
              </div>
              <div className="p-2 rounded bg-[#F7F6F2] border border-[#E5E3DA]">
                <div className="text-[#6B7076]">Avg Downtime</div>
                <div className="font-mono-tech font-bold">{m.avgDowntime}m</div>
              </div>
            </div>

            <div className="maintenance-recommendation text-xs text-[#454A50] pt-1 border-t border-[#ECEAE3]">{m.recommendation}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
