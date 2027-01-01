import React, { useState, useEffect } from 'react';
import { Calculator, CheckCircle2, AlertTriangle, ArrowRight } from 'lucide-react';
import { textileApi } from '../api.js';

export default function CostingView({ onOrderCreated }) {
  const [form, setForm] = useState({
    buyer: 'Metro Apparel Exports',
    fabric: 'Cotton Poplin',
    gsm: 145,
    width: 58,
    qtyMeters: 5000,
    yarnType: '40s Combed Cotton',
    shade: 'Dark Navy',
    targetMarginPct: 20,
    customerTargetPrice: ''
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [created, setCreated] = useState(null);

  const runCalculation = async (payload) => {
    setLoading(true);
    try {
      const data = await textileApi.computeCosting({
        ...payload,
        customerTargetPrice: payload.customerTargetPrice ? Number(payload.customerTargetPrice) : null
      });
      setResult(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runCalculation(form);
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    runCalculation(form);
  };

  const handleConvertOrder = async () => {
    if (!result) return;
    const order = await textileApi.createOrder({
      buyer: form.buyer,
      fabric: form.fabric,
      gsm: form.gsm,
      width: form.width,
      yarnType: form.yarnType,
      shade: form.shade,
      qtyMeters: form.qtyMeters,
      quotedPrice: result.recommendedPrice,
      estimatedCost: result.totalCostPerMeter,
      marginPct: form.targetMarginPct,
      wastagePct: result.predictedWastagePct
    });
    setCreated(order.id);
    if (onOrderCreated) onOrderCreated();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Input Form */}
      <form onSubmit={handleSubmit} className="lg:col-span-5 card-3d p-5 space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-[#ECEAE3]">
          <Calculator className="w-4 h-4 text-[#1D4E89]" />
          <div>
            <h2 className="text-sm font-semibold text-[#141619]">Smart Order Costing Engine</h2>
            <p className="text-xs text-[#6B7076]">Uses live yarn rates &amp; historical wastage buffers.</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="col-span-2">
            <label className="block font-medium text-[#454A50] mb-1">Buyer Name</label>
            <input
              value={form.buyer}
              onChange={(e) => setForm({ ...form, buyer: e.target.value })}
              className="w-full px-3 py-2 border border-[#D4D1C7] rounded-md bg-white focus:outline-none focus:border-[#1D4E89]"
            />
          </div>
          <div>
            <label className="block font-medium text-[#454A50] mb-1">Fabric Type</label>
            <input
              value={form.fabric}
              onChange={(e) => setForm({ ...form, fabric: e.target.value })}
              className="w-full px-3 py-2 border border-[#D4D1C7] rounded-md bg-white focus:outline-none focus:border-[#1D4E89]"
            />
          </div>
          <div>
            <label className="block font-medium text-[#454A50] mb-1">Dye Shade</label>
            <select
              value={form.shade}
              onChange={(e) => setForm({ ...form, shade: e.target.value })}
              className="w-full px-3 py-2 border border-[#D4D1C7] rounded-md bg-white focus:outline-none focus:border-[#1D4E89]"
            >
              <option>Chalk White</option>
              <option>Medium Grey</option>
              <option>Olive Drab</option>
              <option>Dark Navy</option>
              <option>Indigo Slate</option>
            </select>
          </div>
          <div className="col-span-2">
            <label className="block font-medium text-[#454A50] mb-1">Yarn Specification</label>
            <select
              value={form.yarnType}
              onChange={(e) => setForm({ ...form, yarnType: e.target.value })}
              className="w-full px-3 py-2 border border-[#D4D1C7] rounded-md bg-white focus:outline-none focus:border-[#1D4E89]"
            >
              <option>40s Combed Cotton</option>
              <option>30s Carded Cotton</option>
              <option>20s Open-End Cotton</option>
              <option>60s Compact Cotton</option>
            </select>
          </div>
          <div>
            <label className="block font-medium text-[#454A50] mb-1">GSM</label>
            <input
              type="number"
              value={form.gsm}
              onChange={(e) => setForm({ ...form, gsm: Number(e.target.value) })}
              className="w-full px-3 py-2 font-mono-tech border border-[#D4D1C7] rounded-md bg-white focus:outline-none focus:border-[#1D4E89]"
            />
          </div>
          <div>
            <label className="block font-medium text-[#454A50] mb-1">Width (inches)</label>
            <input
              type="number"
              value={form.width}
              onChange={(e) => setForm({ ...form, width: Number(e.target.value) })}
              className="w-full px-3 py-2 font-mono-tech border border-[#D4D1C7] rounded-md bg-white focus:outline-none focus:border-[#1D4E89]"
            />
          </div>
          <div>
            <label className="block font-medium text-[#454A50] mb-1">Order Qty (m)</label>
            <input
              type="number"
              value={form.qtyMeters}
              onChange={(e) => setForm({ ...form, qtyMeters: Number(e.target.value) })}
              className="w-full px-3 py-2 font-mono-tech border border-[#D4D1C7] rounded-md bg-white focus:outline-none focus:border-[#1D4E89]"
            />
          </div>
          <div>
            <label className="block font-medium text-[#454A50] mb-1">Target Margin (%)</label>
            <input
              type="number"
              value={form.targetMarginPct}
              onChange={(e) => setForm({ ...form, targetMarginPct: Number(e.target.value) })}
              className="w-full px-3 py-2 font-mono-tech border border-[#D4D1C7] rounded-md bg-white focus:outline-none focus:border-[#1D4E89]"
            />
          </div>
          <div className="col-span-2">
            <label className="block font-medium text-[#454A50] mb-1">
              Customer Target Price (₹/m, optional)
            </label>
            <input
              type="number"
              value={form.customerTargetPrice}
              onChange={(e) => setForm({ ...form, customerTargetPrice: e.target.value })}
              placeholder="e.g. 155"
              className="w-full px-3 py-2 font-mono-tech border border-[#D4D1C7] rounded-md bg-white focus:outline-none focus:border-[#1D4E89]"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 px-4 rounded-md bg-[#1D4E89] hover:bg-[#163D6B] text-white text-xs font-semibold transition-colors"
        >
          {loading ? 'Calculating...' : 'Recalculate AI Quote'}
        </button>
      </form>

      {/* Output Quotation Breakdown */}
      <div className="lg:col-span-7 card-3d p-5 flex flex-col justify-between">
        {result ? (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#ECEAE3]">
              <div>
                <div className="text-xs text-[#6B7076] uppercase tracking-wider font-mono-tech">Recommended Quote</div>
                <div className="text-3xl font-bold font-mono-tech text-[#141619] mt-0.5">
                  ₹{result.recommendedPrice} <span className="text-sm font-normal text-[#6B7076]">/ meter</span>
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs text-[#6B7076]">Total Order Value</div>
                <div className="text-xl font-semibold font-mono-tech text-[#1D4E89]">
                  ₹{result.totalOrderValue.toLocaleString('en-IN')}
                </div>
                <div className="text-[11px] text-emerald-700 font-medium">
                  Est. Profit: ₹{result.expectedProfit.toLocaleString('en-IN')}
                </div>
              </div>
            </div>

            <div className={`p-3.5 rounded-lg border text-xs flex items-start gap-2.5 ${
              result.priceStatus === 'risk'
                ? 'bg-red-50 border-red-200 text-red-900'
                : result.priceStatus === 'tight'
                ? 'bg-amber-50 border-amber-200 text-amber-900'
                : 'bg-emerald-50 border-emerald-200 text-emerald-900'
            }`}>
              {result.priceStatus === 'risk' ? (
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              ) : (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              )}
              <span>{result.advisory}</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 rounded-lg bg-[#F7F6F2] border border-[#E5E3DA]">
                <div className="text-[11px] text-[#6B7076]">Yarn Required</div>
                <div className="font-mono-tech text-sm font-semibold mt-0.5">{result.rawYarnKg} kg</div>
              </div>
              <div className="p-3 rounded-lg bg-[#F7F6F2] border border-[#E5E3DA]">
                <div className="text-[11px] text-[#6B7076]">AI Wastage Buffer</div>
                <div className="font-mono-tech text-sm font-semibold mt-0.5">{result.predictedWastagePct}%</div>
              </div>
              <div className="p-3 rounded-lg bg-[#F7F6F2] border border-[#E5E3DA]">
                <div className="text-[11px] text-[#6B7076]">Unit Cost</div>
                <div className="font-mono-tech text-sm font-semibold mt-0.5">₹{result.totalCostPerMeter}/m</div>
              </div>
              <div className="p-3 rounded-lg bg-[#F7F6F2] border border-[#E5E3DA]">
                <div className="text-[11px] text-[#6B7076]">Est. Lead Time</div>
                <div className="font-mono-tech text-sm font-semibold mt-0.5">{result.leadDays} days</div>
              </div>
            </div>

            {/* Cost Stack Bars */}
            <div className="space-y-2.5">
              <div className="text-xs font-semibold text-[#141619]">Cost Breakdown per Meter (₹{result.totalCostPerMeter})</div>
              {[
                { label: 'Raw Yarn', val: result.breakdown.yarn, color: 'bg-[#1D4E89]' },
                { label: 'Dyeing & Finishing', val: result.breakdown.dyeing, color: 'bg-[#2E7D6F]' },
                { label: 'Weaving Conversion', val: result.breakdown.weaving, color: 'bg-[#B45309]' },
                { label: 'Factory Overhead', val: result.breakdown.overhead, color: 'bg-[#64748B]' }
              ].map((row) => {
                const pct = Math.round((row.val / Math.max(result.totalCostPerMeter, 1)) * 100);
                return (
                  <div key={row.label} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-[#454A50]">{row.label}</span>
                      <span className="font-mono-tech font-medium">₹{row.val} ({pct}%)</span>
                    </div>
                    <div className="h-2 bg-[#ECEAE3] rounded-full overflow-hidden">
                      <div className={`h-full ${row.color} rounded-full`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="pt-4 border-t border-[#ECEAE3] flex items-center justify-between gap-3">
              {created ? (
                <span className="text-xs font-medium text-emerald-700">
                  Order {created} created &amp; added to active production floor.
                </span>
              ) : (
                <span className="text-xs text-[#6B7076]">
                  Convert this approved quote straight into a live factory order.
                </span>
              )}
              <button
                onClick={handleConvertOrder}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#141619] hover:bg-[#2B2F36] text-white text-xs font-semibold transition-colors"
              >
                Approve &amp; Create Order
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ) : (
          <div className="text-xs text-[#6B7076]">Running costing model...</div>
        )}
      </div>
    </div>
  );
}
