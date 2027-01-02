import React, { useEffect, useState } from 'react';
import { TrendingUp } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { api } from '../api.js';

export default function SalesProfitView() {
  const [period, setPeriod] = useState('all');
  const [data, setData] = useState({ totalRevenue: 0, totalCost: 0, totalProfit: 0, orders: [] });

  useEffect(() => {
    api.getSales(period).then(setData).catch(() => {});
  }, [period]);

  return (
    <div className="sales-profit-view space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-[#1D4E89]" />
          <h2 className="text-sm font-semibold text-[#141619]">AI Sales &amp; Profit Per Task</h2>
        </div>
        <div className="flex gap-1.5 text-xs">
          {['all', 'week', 'month'].map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-3 py-1.5 rounded-md font-medium capitalize ${
                period === p ? 'bg-[#1D4E89] text-white' : 'bg-white border border-[#DFDDD4] text-[#454A50]'
              }`}
            >
              {p === 'all' ? 'All Time' : `This ${p}`}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card-3d p-4">
          <div className="text-xs text-[#6B7076]">Total Sales Revenue</div>
          <div className="font-mono-tech text-2xl font-bold mt-1">₹{data.totalRevenue.toLocaleString('en-IN')}</div>
        </div>
        <div className="card-3d p-4">
          <div className="text-xs text-[#6B7076]">Total Cost (Raw Mat + GSM + Labor)</div>
          <div className="font-mono-tech text-2xl font-bold text-amber-700 mt-1">₹{data.totalCost.toLocaleString('en-IN')}</div>
        </div>
        <div className="card-3d p-4">
          <div className="text-xs text-[#6B7076]">Net Profit Earned</div>
          <div className="font-mono-tech text-2xl font-bold text-emerald-700 mt-1">₹{data.totalProfit.toLocaleString('en-IN')}</div>
        </div>
      </div>

      <div className="card-3d p-5 h-[250px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data.orders}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E5E3DA" vertical={false} />
            <XAxis dataKey="buyer" tick={{ fontSize: 11, fill: '#6B7076' }} />
            <YAxis tick={{ fontSize: 11, fill: '#6B7076' }} />
            <Tooltip contentStyle={{ background: '#FFFFFF', border: '1px solid #DFDDD4', borderRadius: 8, fontSize: 12 }} />
            <Bar dataKey="revenue" name="Revenue (₹)" fill="#1D4E89" radius={[4, 4, 0, 0]} />
            <Bar dataKey="profit" name="Net Profit (₹)" fill="#15803D" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="card-3d overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#F7F6F2] text-[#6B7076] uppercase font-mono-tech text-[11px]">
              <tr>
                <th className="px-4 py-2.5">Order / Buyer</th>
                <th className="px-4 py-2.5 text-right">Meters</th>
                <th className="px-4 py-2.5 text-right">Revenue</th>
                <th className="px-4 py-2.5 text-right">Material Cost</th>
                <th className="px-4 py-2.5 text-right">Labor + OH</th>
                <th className="px-4 py-2.5 text-right">Profit</th>
                <th className="px-4 py-2.5 text-right">Margin</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECEAE3]">
              {data.orders.map((o) => (
                <tr key={o.orderId}>
                  <td className="px-4 py-3 font-semibold">{o.orderId} · {o.buyer} <div className="text-[11px] font-normal text-[#6B7076]">{o.fabric} · {o.gsm} GSM</div></td>
                  <td className="px-4 py-3 text-right font-mono-tech">{o.meters.toLocaleString('en-IN')} m</td>
                  <td className="px-4 py-3 text-right font-mono-tech">₹{o.revenue.toLocaleString('en-IN')}</td>
                  <td className="px-4 py-3 text-right font-mono-tech">₹{o.materialCost.toLocaleString('en-IN')}</td>
                  <td className="px-4 py-3 text-right font-mono-tech">₹{(o.laborCost + o.overhead).toLocaleString('en-IN')}</td>
                  <td className="px-4 py-3 text-right font-mono-tech font-bold text-emerald-700">₹{o.profit.toLocaleString('en-IN')}</td>
                  <td className="px-4 py-3 text-right font-mono-tech">{o.marginPct}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
