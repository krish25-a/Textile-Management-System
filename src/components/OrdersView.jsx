import React, { useEffect, useState } from 'react';
import { ShoppingBag, CheckCircle2, AlertTriangle, XCircle } from 'lucide-react';
import { api } from '../api.js';

export default function OrdersView() {
  const [orders, setOrders] = useState([]);
  const [form, setForm] = useState({
    buyer: 'Metro Textiles',
    fabric: 'Cotton Twill',
    meters: 10000,
    gsm: 145,
    width: 58,
    pricePerMeter: 132,
    deadline: '2027-01-20',
    machineId: 'Loom 6'
  });
  const [check, setCheck] = useState(null);
  const [creating, setCreating] = useState(false);

  const load = () => api.getOrders().then(setOrders).catch(() => {});

  useEffect(() => {
    load();
    api.checkOrder(form).then(setCheck).catch(() => {});
  }, []);

  const runCheck = async (e) => {
    e.preventDefault();
    const res = await api.checkOrder(form);
    setCheck(res);
  };

  const confirmOrder = async () => {
    setCreating(true);
    try {
      await api.createOrder(form);
      await load();
      const refreshed = await api.checkOrder(form);
      setCheck(refreshed);
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="orders-view space-y-5">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <form onSubmit={runCheck} className="lg:col-span-6 card-3d p-5 space-y-3 text-xs">
          <div className="flex items-center gap-2 pb-3 border-b border-[#ECEAE3]">
            <ShoppingBag className="w-4 h-4 text-[#1D4E89]" />
            <div>
              <h2 className="text-sm font-semibold text-[#141619]">New Order Feasibility Check</h2>
              <p className="text-[#6B7076]">AI checks raw materials left, active queue &amp; deadline before you accept.</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input value={form.buyer} onChange={(e) => setForm({ ...form, buyer: e.target.value })} placeholder="Buyer" className="px-3 py-2 border border-[#D4D1C7] rounded-md bg-white" />
            <input value={form.fabric} onChange={(e) => setForm({ ...form, fabric: e.target.value })} placeholder="Fabric" className="px-3 py-2 border border-[#D4D1C7] rounded-md bg-white" />
            <div>
              <label className="text-[#6B7076]">Meters</label>
              <input type="number" value={form.meters} onChange={(e) => setForm({ ...form, meters: Number(e.target.value) })} className="w-full px-3 py-2 font-mono-tech border border-[#D4D1C7] rounded-md bg-white" />
            </div>
            <div>
              <label className="text-[#6B7076]">GSM</label>
              <input type="number" value={form.gsm} onChange={(e) => setForm({ ...form, gsm: Number(e.target.value) })} className="w-full px-3 py-2 font-mono-tech border border-[#D4D1C7] rounded-md bg-white" />
            </div>
            <div>
              <label className="text-[#6B7076]">Price / Meter (₹)</label>
              <input type="number" value={form.pricePerMeter} onChange={(e) => setForm({ ...form, pricePerMeter: Number(e.target.value) })} className="w-full px-3 py-2 font-mono-tech border border-[#D4D1C7] rounded-md bg-white" />
            </div>
            <div>
              <label className="text-[#6B7076]">Deadline</label>
              <input type="date" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} className="w-full px-3 py-2 border border-[#D4D1C7] rounded-md bg-white" />
            </div>
          </div>
          <div className="flex gap-2 pt-1">
            <button type="submit" className="flex-1 py-2.5 rounded-md bg-[#1D4E89] hover:bg-[#163D6B] text-white font-semibold">
              Run AI Feasibility Check
            </button>
            <button type="button" onClick={confirmOrder} disabled={creating} className="px-4 py-2.5 rounded-md bg-[#141619] hover:bg-[#2B2F36] text-white font-semibold">
              {creating ? 'Saving...' : 'Accept Order'}
            </button>
          </div>
        </form>

        <div className="lg:col-span-6 card-3d order-agent-verdict p-5 space-y-4">
          <div className="order-agent-heading text-xs font-mono-tech uppercase tracking-wider text-[#6B7076]">AI Order Agent Verdict</div>
          {check ? (
            <>
              <div className={`order-agent-decision p-4 rounded-lg border flex items-center gap-3 ${
                check.verdict === 'ACCEPT'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : check.verdict === 'RISK'
                  ? 'bg-amber-50 border-amber-200 text-amber-900'
                  : 'bg-red-50 border-red-200 text-red-900'
              }`}>
                {check.verdict === 'ACCEPT' ? <CheckCircle2 className="w-6 h-6 shrink-0" /> : check.verdict === 'RISK' ? <AlertTriangle className="w-6 h-6 shrink-0" /> : <XCircle className="w-6 h-6 shrink-0" />}
                <div>
                  <div className="order-agent-decision-title text-base font-bold">{check.verdict === 'ACCEPT' ? 'PRODUCTION POSSIBLE — ACCEPT ORDER' : check.verdict === 'RISK' ? 'ACCEPT WITH RISK' : 'DO NOT TAKE THIS ORDER'}</div>
                  <div className="order-agent-profit text-xs mt-0.5">Est. Profit: <strong>₹{check.estProfit.toLocaleString('en-IN')}</strong> ({check.marginPct}% margin)</div>
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                <div className="order-agent-metric-tile p-2.5 rounded bg-[#F7F6F2] border border-[#E5E3DA]">
                  <div className="order-agent-metric-label text-[#6B7076]">Yarn Need</div>
                  <div className="order-agent-metric-value font-mono-tech font-bold">{check.requiredKg} kg</div>
                </div>
                <div className="p-2.5 rounded bg-[#F7F6F2] border border-[#E5E3DA]">
                  <div className="text-[#6B7076]">Yarn Left</div>
                  <div className="font-mono-tech font-bold">{check.totalLeftKg} kg</div>
                </div>
                <div className="p-2.5 rounded bg-[#F7F6F2] border border-[#E5E3DA]">
                  <div className="text-[#6B7076]">Days Need</div>
                  <div className="font-mono-tech font-bold">{check.daysNeeded}d</div>
                </div>
                <div className="p-2.5 rounded bg-[#F7F6F2] border border-[#E5E3DA]">
                  <div className="text-[#6B7076]">Deadline</div>
                  <div className="font-mono-tech font-bold">{check.daysUntilDeadline}d</div>
                </div>
              </div>
              <ul className="order-agent-reasons space-y-1.5 text-xs text-[#454A50] list-disc pl-4">
                {check.reasons.map((r, i) => <li key={i}>{r}</li>)}
              </ul>
            </>
          ) : <div className="order-agent-empty text-xs text-[#6B7076]">Run check to evaluate order feasibility.</div>}
        </div>
      </div>

      <div className="card-3d overflow-hidden">
        <div className="px-5 py-3 border-b border-[#ECEAE3] font-semibold text-sm">Active &amp; Completed Orders</div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#F7F6F2] text-[#6B7076] uppercase font-mono-tech text-[11px]">
              <tr>
                <th className="px-4 py-2">Order</th>
                <th className="px-4 py-2">Buyer</th>
                <th className="px-4 py-2">Fabric / GSM</th>
                <th className="px-4 py-2 text-right">Meters</th>
                <th className="px-4 py-2 text-right">Yarn Assigned</th>
                <th className="px-4 py-2">Deadline</th>
                <th className="px-4 py-2">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECEAE3]">
              {orders.map((o) => (
                <tr key={o.id}>
                  <td className="px-4 py-2.5 font-mono-tech font-medium">{o.id}</td>
                  <td className="px-4 py-2.5 font-semibold">{o.buyer}</td>
                  <td className="px-4 py-2.5">{o.fabric} ({o.gsm} GSM)</td>
                  <td className="px-4 py-2.5 text-right font-mono-tech">{o.meters.toLocaleString('en-IN')} m</td>
                  <td className="px-4 py-2.5 text-right font-mono-tech">{o.requiredKg} kg</td>
                  <td className="px-4 py-2.5 font-mono-tech">{o.deadline}</td>
                  <td className="px-4 py-2.5">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${o.status === 'completed' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-blue-50 text-blue-800 border border-blue-200'}`}>
                      {o.status}
                    </span>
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
