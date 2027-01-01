import React, { useEffect, useState } from 'react';
import { Wallet, Users } from 'lucide-react';
import { textileApi } from '../api.js';

export default function SalariesView() {
  const [data, setData] = useState({ workers: [], logs: [], totalPayroll: 0 });

  useEffect(() => {
    textileApi.getSalaries().then(setData).catch(() => {});
  }, []);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card-3d p-4">
          <div className="flex items-center justify-between text-xs text-[#6B7076]">
            <span>Total Calculated Payroll</span>
            <Wallet className="w-4 h-4 text-[#1D4E89]" />
          </div>
          <div className="font-mono-tech text-2xl font-bold text-[#141619] mt-1">
            ₹{data.totalPayroll.toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-emerald-700 font-medium mt-0.5">Auto-calculated from loom picks</div>
        </div>
        <div className="card-3d p-4">
          <div className="flex items-center justify-between text-xs text-[#6B7076]">
            <span>Active Workers</span>
            <Users className="w-4 h-4 text-[#1D4E89]" />
          </div>
          <div className="font-mono-tech text-2xl font-bold text-[#141619] mt-1">{data.workers.length}</div>
          <div className="text-[11px] text-[#6B7076] mt-0.5">{data.logs.length} total pick entries</div>
        </div>
        <div className="card-3d p-4">
          <div className="text-xs text-[#6B7076]">Salary Formula</div>
          <div className="font-mono-tech text-sm font-semibold text-[#1D4E89] mt-2">
            (Picks ÷ 1,000) × Loom Rate
          </div>
          <div className="text-[11px] text-[#6B7076] mt-0.5">Airjet ₹0.90 · Rapier ₹0.85 per 1k picks</div>
        </div>
      </div>

      {/* Worker Summary Table */}
      <div className="card-3d overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#ECEAE3]">
          <h2 className="text-sm font-semibold text-[#141619]">Worker Salary Summary (Owner Only)</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#F7F6F2] text-[#6B7076] uppercase font-mono-tech text-[11px]">
              <tr>
                <th className="px-4 py-2.5">Worker</th>
                <th className="px-4 py-2.5">Machines Worked</th>
                <th className="px-4 py-2.5 text-right">Shifts</th>
                <th className="px-4 py-2.5 text-right">Total Picks</th>
                <th className="px-4 py-2.5 text-right">Total Meters</th>
                <th className="px-4 py-2.5 text-right">Salary Earned</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECEAE3]">
              {data.workers.map((w) => (
                <tr key={w.workerName} className="hover:bg-[#FAF9F6]">
                  <td className="px-4 py-3 font-semibold text-[#141619]">{w.workerName}</td>
                  <td className="px-4 py-3 text-[#454A50]">{w.machines}</td>
                  <td className="px-4 py-3 text-right font-mono-tech">{w.shifts}</td>
                  <td className="px-4 py-3 text-right font-mono-tech">{w.totalPicks.toLocaleString('en-IN')}</td>
                  <td className="px-4 py-3 text-right font-mono-tech">{w.totalMeters.toLocaleString('en-IN')} m</td>
                  <td className="px-4 py-3 text-right font-mono-tech font-bold text-emerald-700">
                    ₹{w.totalSalary.toLocaleString('en-IN')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detailed Pick-to-Salary Log */}
      <div className="card-3d overflow-hidden">
        <div className="px-5 py-3 border-b border-[#ECEAE3]">
          <h3 className="text-sm font-semibold text-[#141619]">Daily Pick-to-Salary Breakdown</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#F7F6F2] text-[#6B7076] uppercase font-mono-tech text-[11px]">
              <tr>
                <th className="px-4 py-2">Date</th>
                <th className="px-4 py-2">Worker</th>
                <th className="px-4 py-2">Machine</th>
                <th className="px-4 py-2 text-right">Picks</th>
                <th className="px-4 py-2 text-right">Rate / 1k</th>
                <th className="px-4 py-2 text-right">Earned</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECEAE3]">
              {data.logs.map((l) => (
                <tr key={l.id}>
                  <td className="px-4 py-2.5 font-mono-tech text-[#6B7076]">{l.date}</td>
                  <td className="px-4 py-2.5 font-medium">{l.workerName} ({l.shift})</td>
                  <td className="px-4 py-2.5">{l.machineId}</td>
                  <td className="px-4 py-2.5 text-right font-mono-tech">{l.picks.toLocaleString('en-IN')}</td>
                  <td className="px-4 py-2.5 text-right font-mono-tech">₹{l.ratePer1000Picks.toFixed(2)}</td>
                  <td className="px-4 py-2.5 text-right font-mono-tech font-semibold text-[#1D4E89]">₹{l.earnedSalary.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
