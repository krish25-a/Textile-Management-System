import React, { useEffect, useState } from 'react';
import { BarChart3 } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { textileApi } from '../api.js';

export default function ProductionReportView() {
  const [reports, setReports] = useState([]);

  useEffect(() => {
    textileApi.getMachineReports().then(setReports).catch(() => {});
  }, []);

  const weaving = reports.filter((r) => r.zone === 'Weaving');

  return (
    <div className="space-y-5">
      <div className="card-3d p-5">
        <div className="flex items-center gap-2 mb-4">
          <BarChart3 className="w-4 h-4 text-[#1D4E89]" />
          <div>
            <h2 className="text-sm font-semibold text-[#141619]">Total Picks by Machine (Weaving Floor)</h2>
            <p className="text-xs text-[#6B7076]">Aggregated directly from supervisor daily production entries.</p>
          </div>
        </div>
        <div className="h-[250px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={weaving}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E3DA" vertical={false} />
              <XAxis dataKey="id" tick={{ fontSize: 11, fill: '#6B7076' }} />
              <YAxis tick={{ fontSize: 11, fill: '#6B7076' }} />
              <Tooltip contentStyle={{ background: '#FFFFFF', border: '1px solid #DFDDD4', borderRadius: 8, fontSize: 12 }} />
              <Bar dataKey="totalPicks" name="Total Picks" fill="#1D4E89" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card-3d overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#ECEAE3]">
          <h3 className="text-sm font-semibold text-[#141619]">Per-Machine Production Report (Owner Only)</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#F7F6F2] text-[#6B7076] uppercase font-mono-tech text-[11px]">
              <tr>
                <th className="px-4 py-2.5">Machine</th>
                <th className="px-4 py-2.5">Zone</th>
                <th className="px-4 py-2.5 text-right">Shifts</th>
                <th className="px-4 py-2.5 text-right">Total Picks</th>
                <th className="px-4 py-2.5 text-right">Total Meters</th>
                <th className="px-4 py-2.5 text-right">Downtime</th>
                <th className="px-4 py-2.5 text-right">Salary Cost</th>
                <th className="px-4 py-2.5 text-right">Efficiency</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECEAE3]">
              {reports.map((r) => (
                <tr key={r.id} className="hover:bg-[#FAF9F6]">
                  <td className="px-4 py-3 font-semibold text-[#141619]">
                    {r.id}
                    <div className="text-[11px] font-normal text-[#6B7076]">{r.name}</div>
                  </td>
                  <td className="px-4 py-3 text-[#454A50]">{r.zone}</td>
                  <td className="px-4 py-3 text-right font-mono-tech">{r.shiftsLogged}</td>
                  <td className="px-4 py-3 text-right font-mono-tech font-medium">{r.totalPicks.toLocaleString('en-IN')}</td>
                  <td className="px-4 py-3 text-right font-mono-tech">{r.totalMeters.toLocaleString('en-IN')} m</td>
                  <td className="px-4 py-3 text-right font-mono-tech">{r.totalDowntime} min</td>
                  <td className="px-4 py-3 text-right font-mono-tech text-[#1D4E89] font-medium">
                    ₹{r.totalSalaryCost.toLocaleString('en-IN')}
                  </td>
                  <td className="px-4 py-3 text-right font-mono-tech font-semibold">
                    {r.efficiency}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
