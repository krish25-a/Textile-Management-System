import React, { useEffect, useState } from 'react';
import { Package, Plus, ShieldAlert, CheckCircle2, AlertTriangle } from 'lucide-react';
import { api } from '../api.js';

export default function RawMaterialView() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({
    name: '40s Combed Cotton Yarn',
    date: new Date().toISOString().slice(0, 10),
    boughtKg: '',
    costPerKg: '310',
    supplier: ''
  });

  const [priceCheck, setPriceCheck] = useState(null);
  const load = () => api.getRawMaterials().then(setItems).catch(() => {});
  useEffect(() => {
    load();
    const timer = window.setInterval(load, 7000);
    const refreshOnFocus = () => load();
    window.addEventListener('focus', refreshOnFocus);
    return () => { window.clearInterval(timer); window.removeEventListener('focus', refreshOnFocus); };
  }, []);

  const handleCheckPrice = async () => {
    if (!form.costPerKg) return;
    const res = await api.checkPurchasePrice({ name: form.name, boughtKg: Number(form.boughtKg) || 1000, costPerKg: Number(form.costPerKg) });
    setPriceCheck(res);
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.boughtKg) return;
    const res = await api.checkPurchasePrice({ name: form.name, boughtKg: Number(form.boughtKg), costPerKg: Number(form.costPerKg) });
    setPriceCheck(res);
    await api.addRawMaterial(form);
    setForm({ ...form, boughtKg: '', supplier: '' });
    await load();
  };

  const totalLeft = items.reduce((s, i) => s + i.leftKg, 0);
  const totalAssigned = items.reduce((s, i) => s + i.assignedKg, 0);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card-3d p-4">
          <div className="text-xs text-[#6B7076]">Total Bought</div>
          <div className="font-mono-tech text-2xl font-bold mt-1">{items.reduce((s, i) => s + i.boughtKg, 0).toLocaleString('en-IN')} kg</div>
        </div>
        <div className="card-3d p-4">
          <div className="text-xs text-[#6B7076]">Assigned to Orders</div>
          <div className="font-mono-tech text-2xl font-bold text-amber-700 mt-1">{totalAssigned.toLocaleString('en-IN')} kg</div>
        </div>
        <div className="card-3d p-4">
          <div className="text-xs text-[#6B7076]">Available Raw Material Left</div>
          <div className="font-mono-tech text-2xl font-bold text-emerald-700 mt-1">{totalLeft.toLocaleString('en-IN')} kg</div>
        </div>
      </div>

      <form onSubmit={handleAdd} className="card-3d p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 text-xs items-end">
        <div className="lg:col-span-2">
          <label className="block font-medium text-[#454A50] mb-1">Material Name</label>
          <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2 border border-[#D4D1C7] rounded-md bg-white" />
        </div>
        <div>
          <label className="block font-medium text-[#454A50] mb-1">Purchase Date</label>
          <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className="w-full px-3 py-2 border border-[#D4D1C7] rounded-md bg-white" />
        </div>
        <div>
          <label className="block font-medium text-[#454A50] mb-1">Bought (kg)</label>
          <input required type="number" value={form.boughtKg} onChange={(e) => setForm({ ...form, boughtKg: e.target.value })} placeholder="1000" className="w-full px-3 py-2 font-mono-tech border border-[#D4D1C7] rounded-md bg-white" />
        </div>
        <div>
          <label className="block font-medium text-[#454A50] mb-1">Cost / kg (₹)</label>
          <input type="number" value={form.costPerKg} onChange={(e) => setForm({ ...form, costPerKg: e.target.value })} className="w-full px-3 py-2 font-mono-tech border border-[#D4D1C7] rounded-md bg-white" />
        </div>
        <button type="button" onClick={handleCheckPrice} className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-md bg-[#F4F3EF] hover:bg-[#E7E5DC] border border-[#DFDDD4] text-[#141619] font-semibold">
          <ShieldAlert className="w-3.5 h-3.5" /> Check Price
        </button>
        <button type="submit" className="inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-md bg-[#1D4E89] hover:bg-[#163D6B] text-white font-semibold">
          <Plus className="w-3.5 h-3.5" /> Add Stock
        </button>
      </form>

      {priceCheck && (
        <div className={`raw-price-advice p-4 rounded-lg border text-sm flex items-start gap-3 ${
          priceCheck.verdict === 'DO NOT PURCHASE'
            ? 'bg-red-50 border-red-200 text-red-900'
            : priceCheck.verdict === 'NEGOTIATE'
            ? 'bg-amber-50 border-amber-200 text-amber-900'
            : 'bg-[#E8EEF3] border-[#C8D5E0] text-[#263746]'
        }`}>
          {priceCheck.verdict === 'APPROVE' ? <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" /> : <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />}
          <div>
            <div className="raw-price-advice-title text-sm font-extrabold tracking-wide">AI PURCHASE PRICE ANALYSIS · {priceCheck.verdict}</div>
            <p className="raw-price-advice-message mt-1.5 text-sm leading-relaxed font-medium">{priceCheck.message}</p>
          </div>
        </div>
      )}

      <div className="card-3d overflow-hidden">
        <div className="px-5 py-3 border-b border-[#ECEAE3] flex items-center gap-2 font-semibold text-sm">
          <Package className="w-4 h-4 text-[#1D4E89]" /> Raw Material Inventory Ledger
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#F7F6F2] text-[#6B7076] uppercase font-mono-tech text-[11px]">
              <tr>
                <th className="px-4 py-2.5">Date</th>
                <th className="px-4 py-2.5">Material</th>
                <th className="px-4 py-2.5">Supplier</th>
                <th className="px-4 py-2.5 text-right">Bought</th>
                <th className="px-4 py-2.5 text-right">Assigned</th>
                <th className="px-4 py-2.5 text-right">Left</th>
                <th className="px-4 py-2.5 text-right">Cost / kg</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECEAE3]">
              {items.map((r) => (
                <tr key={r.id}>
                  <td className="px-4 py-2.5 font-mono-tech text-[#6B7076]">{r.date}</td>
                  <td className="px-4 py-2.5 font-semibold">{r.name}</td>
                  <td className="px-4 py-2.5">{r.supplier}</td>
                  <td className="px-4 py-2.5 text-right font-mono-tech">{r.boughtKg.toLocaleString('en-IN')} kg</td>
                  <td className="px-4 py-2.5 text-right font-mono-tech text-amber-700">{r.assignedKg.toLocaleString('en-IN')} kg</td>
                  <td className="px-4 py-2.5 text-right font-mono-tech font-bold text-emerald-700">{r.leftKg.toLocaleString('en-IN')} kg</td>
                  <td className="px-4 py-2.5 text-right font-mono-tech">₹{r.costPerKg}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
