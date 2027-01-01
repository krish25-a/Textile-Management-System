import React, { useEffect, useState } from 'react';
import { PackageCheck, AlertTriangle, TrendingUp } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { textileApi } from '../api.js';

export default function ForecastView() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    textileApi.getForecast().then(setItems).catch(() => {});
  }, []);

  const chartData = items.map((i) => ({
    name: i.id.replace('INV-', ''),
    stock: i.stockKg,
    demand30d: i.demand30d
  }));

  const urgentCount = items.filter((i) => i.urgency !== 'healthy').length;

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card-3d p-4">
          <div className="text-xs text-[#6B7076]">Tracked SKUs (Yarn, Dye, Chem)</div>
          <div className="font-mono-tech text-2xl font-bold mt-1">{items.length}</div>
        </div>
        <div className="card-3d p-4">
          <div className="text-xs text-[#6B7076]">Reorder Alerts (30-Day Horizon)</div>
          <div className={`font-mono-tech text-2xl font-bold mt-1 ${urgentCount > 0 ? 'text-amber-700' : 'text-emerald-700'}`}>
            {urgentCount}
          </div>
        </div>
        <div className="card-3d p-4">
          <div className="text-xs text-[#6B7076]">Forecast Engine</div>
          <div className="text-sm font-semibold mt-2 flex items-center gap-1.5 text-[#1D4E89]">
            <TrendingUp className="w-4 h-4" /> Order-Weighted Consumption Model
          </div>
        </div>
      </div>

      {/* Chart */}
      <div className="card-3d p-5">
        <div className="mb-4">
          <h2 className="text-sm font-semibold text-[#141619]">Current Stock vs. 30-Day Forecasted Demand (kg)</h2>
          <p className="text-xs text-[#6B7076]">Identifies yarn and dye shortfalls before looms stop waiting for material.</p>
        </div>
        <div className="h-[250px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} barGap={6}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E3DA" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#6B7076' }} />
              <YAxis tick={{ fontSize: 11, fill: '#6B7076' }} />
              <Tooltip
                contentStyle={{ background: '#FFFFFF', border: '1px solid #DFDDD4', borderRadius: 8, fontSize: 12 }}
              />
              <Bar dataKey="stock" name="Current Stock (kg)" fill="#1D4E89" radius={[4, 4, 0, 0]} />
              <Bar dataKey="demand30d" name="30d Forecast Demand (kg)" fill="#C2410C" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Table */}
      <div className="card-3d overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#ECEAE3]">
          <h3 className="text-sm font-semibold text-[#141619]">Automated Reorder Recommendations</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#F7F6F2] text-[#6B7076] uppercase font-mono-tech text-[11px]">
              <tr>
                <th className="px-4 py-2.5">Material</th>
                <th className="px-4 py-2.5">Supplier</th>
                <th className="px-4 py-2.5 text-right">Stock</th>
                <th className="px-4 py-2.5 text-right">Days Left</th>
                <th className="px-4 py-2.5 text-right">30d Demand</th>
                <th className="px-4 py-2.5 text-right">Rec. PO</th>
                <th className="px-4 py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECEAE3]">
              {items.map((item) => (
                <tr key={item.id} className="hover:bg-[#FAF9F6]">
                  <td className="px-4 py-3 font-medium text-[#141619]">
                    {item.name}
                    <div className="text-[11px] font-mono-tech text-[#6B7076]">{item.lot} · {item.category}</div>
                  </td>
                  <td className="px-4 py-3 text-[#454A50]">{item.supplier} ({item.leadDays}d lead)</td>
                  <td className="px-4 py-3 text-right font-mono-tech font-medium">{item.stockKg} kg</td>
                  <td className="px-4 py-3 text-right font-mono-tech">{item.daysRemaining}d</td>
                  <td className="px-4 py-3 text-right font-mono-tech">{item.demand30d} kg</td>
                  <td className="px-4 py-3 text-right font-mono-tech font-semibold text-[#1D4E89]">
                    {item.recommendedOrderKg > 0 ? `+${item.recommendedOrderKg} kg` : '—'}
                  </td>
                  <td className="px-4 py-3">
                    {item.urgency === 'critical' ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-50 text-red-800 border border-red-200 font-medium">
                        <AlertTriangle className="w-3 h-3" /> Order Now
                      </span>
                    ) : item.urgency === 'warning' ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 font-medium">
                        Reorder Soon
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 font-medium">
                        <PackageCheck className="w-3 h-3" /> Healthy
                      </span>
                    )}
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
