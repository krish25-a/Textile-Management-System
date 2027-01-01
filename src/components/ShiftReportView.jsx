import React, { useEffect, useState } from 'react';
import { Calendar, BarChart3 } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from 'recharts';
import { api } from '../api.js';

export default function ShiftReportView() {
  const [date, setDate] = useState('all');
  const [report, setReport] = useState({ dates: [], byMachine: [], logs: [] });

  useEffect(() => {
    api.getShiftReport(date).then(setReport).catch(() => {});
  }, [date]);

  return (
    <div className="space-y-5">
      <div className="card-3d p-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-4 h-4 text-[#1D4E89]" />
          <div>
            <h2 className="text-sm font-semibold text-[#141619]">Date-Wise Day &amp; Night Shift Production Report</h2>
            <p className="text-xs text-[#6B7076]">Compare picks output and downtime across every machine.</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <Calendar className="w-4 h-4 text-[#6B7076]" />
          <input
            type="date"
            value={date === 'all' ? '' : date}
            onChange={(e) => setDate(e.target.value || 'all')}
            className="px-3 py-1.5 border border-[#D4D1C7] rounded-md bg-white font-mono-tech focus:outline-none focus:border-[#1D4E89]"
          />
          <button
            type="button"
            onClick={() => setDate('all')}
            className={`px-3 py-1.5 rounded-md font-medium border transition-colors ${
              date === 'all'
                ? 'bg-[#1D4E89] text-white border-[#1D4E89]'
                : 'bg-[#F4F3EF] text-[#454A50] border-[#DFDDD4] hover:bg-[#E7E5DC]'
            }`}
          >
            All Dates
          </button>
        </div>
      </div>

      <div className="card-3d p-5">
        <div className="h-[260px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={report.byMachine}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E3DA" vertical={false} />
              <XAxis dataKey="machineId" tick={{ fontSize: 11, fill: '#6B7076' }} />
              <YAxis tick={{ fontSize: 11, fill: '#6B7076' }} />
              <Tooltip contentStyle={{ background: '#FFFFFF', border: '1px solid #DFDDD4', borderRadius: 8, fontSize: 12 }} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Bar dataKey="dayPicks" name="Day Shift Picks" fill="#1D4E89" radius={[4, 4, 0, 0]} />
              <Bar dataKey="nightPicks" name="Night Shift Picks" fill="#B45309" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card-3d overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#F7F6F2] text-[#6B7076] uppercase font-mono-tech text-[11px]">
              <tr>
                <th className="px-4 py-2.5">Machine</th>
                <th className="px-4 py-2.5 text-right">Day Picks</th>
                <th className="px-4 py-2.5 text-right">Night Picks</th>
                <th className="px-4 py-2.5 text-right">Total Picks</th>
                <th className="px-4 py-2.5 text-right">Downtime</th>
                <th className="px-4 py-2.5 text-right">Shifts Logged</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECEAE3]">
              {report.byMachine.map((m) => (
                <tr key={m.machineId} className="hover:bg-[#FAF9F6]">
                  <td className="px-4 py-3 font-semibold text-[#141619]">
                    {m.machineId}
                    <div className="text-[11px] font-normal text-[#6B7076]">{m.machineName}</div>
                  </td>
                  <td className="px-4 py-3 text-right font-mono-tech text-[#1D4E89] font-medium">{m.dayPicks.toLocaleString('en-IN')}</td>
                  <td className="px-4 py-3 text-right font-mono-tech text-amber-800 font-medium">{m.nightPicks.toLocaleString('en-IN')}</td>
                  <td className="px-4 py-3 text-right font-mono-tech font-bold">{m.totalPicks.toLocaleString('en-IN')}</td>
                  <td className="px-4 py-3 text-right font-mono-tech">{m.downtime} min</td>
                  <td className="px-4 py-3 text-right font-mono-tech">{m.entries}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
