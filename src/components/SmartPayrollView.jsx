import React, { useEffect, useState } from 'react';
import { Wallet, FileText, X, Printer, CheckCircle2 } from 'lucide-react';
import { api } from '../api.js';

export default function SmartPayrollView() {
  const [data, setData] = useState({ workers: [], totalGrossPayroll: 0, totalNetPayable: 0, totalPaid: 0, totalPending: 0, totalAdvances: 0 });
  const [payslip, setPayslip] = useState(null);
  const [payAmount, setPayAmount] = useState('');
  const [savingPay, setSavingPay] = useState(false);

  const load = () => api.getPayroll().then(setData).catch(() => {});
  useEffect(() => {
    load();
    const timer = window.setInterval(load, 5000);
    const refreshOnFocus = () => load();
    window.addEventListener('focus', refreshOnFocus);
    return () => { window.clearInterval(timer); window.removeEventListener('focus', refreshOnFocus); };
  }, []);

  const handleRecordPayment = async (e) => {
    e.preventDefault();
    if (!payslip || !payAmount) return;
    setSavingPay(true);
    try {
      await api.recordPayment(payslip.workerId, { amount: Number(payAmount), note: 'Salary payment' });
      const fresh = await api.getPayroll();
      setData(fresh);
      const updated = fresh.workers.find((w) => w.workerId === payslip.workerId);
      setPayslip(updated || null);
      setPayAmount('');
    } finally {
      setSavingPay(false);
    }
  };

  const printPdf = (w) => {
    const html = `
      <html><head><title>Payslip - ${w.workerName}</title>
      <style>
        body { font-family: Inter, Arial, sans-serif; padding: 32px; color: #141619; }
        h1 { margin: 0; font-size: 20px; }
        .sub { color: #6B7076; font-size: 12px; margin-bottom: 20px; }
        .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; background: #F7F6F2; padding: 14px; border-radius: 8px; font-size: 13px; }
        .total { display: flex; justify-content: space-between; font-size: 16px; font-weight: bold; padding: 12px 0; border-top: 2px solid #141619; border-bottom: 1px solid #ddd; margin: 16px 0; }
        table { width: 100%; border-collapse: collapse; font-size: 12px; margin-top: 12px; }
        th, td { border-bottom: 1px solid #e5e5e5; padding: 6px; text-align: left; }
      </style></head><body>
      <h1>VastraOS — Official Worker Payslip</h1>
      <div class="sub">Worker: <strong>${w.workerName}</strong> (${w.skillLevel}) · Shifts: ${w.shiftsWorked} · Total Picks: ${w.totalPicks.toLocaleString('en-IN')}</div>
      <div class="grid">
        <div>Base Pick Salary: <strong>₹${w.baseSalary.toFixed(2)}</strong></div>
        <div>Efficiency / Night Bonus: <strong>+₹${w.totalBonus}</strong></div>
        <div>Night Incentive: <strong>+₹${w.totalNightIncentive}</strong></div>
        <div>Advance Deducted: <strong>-₹${w.advanceDeduction}</strong></div>
        <div>Amount Paid: <strong>₹${w.amountPaid.toFixed(2)}</strong></div>
        <div>Amount Pending: <strong>₹${w.amountPending.toFixed(2)}</strong></div>
      </div>
      <div class="total"><span>Net Payable</span><span>₹${w.netPayable.toFixed(2)}</span></div>
      <h3>Daily Pick Proof</h3>
      <table><thead><tr><th>Date</th><th>Shift</th><th>Machine</th><th>Picks</th><th>Earned</th></tr></thead>
      <tbody>${w.logs.map((l) => `<tr><td>${l.date}</td><td>${l.shift}</td><td>${l.machineId}</td><td>${l.picks.toLocaleString('en-IN')}</td><td>₹${l.gross}</td></tr>`).join('')}</tbody></table>
      <script>window.onload = () => { window.print(); }</script></body></html>`;
    const win = window.open('', '_blank');
    if (win) {
      win.document.write(html);
      win.document.close();
    }
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card-3d p-4">
          <div className="text-xs text-[#6B7076]">Gross Payroll</div>
          <div className="font-mono-tech text-2xl font-bold mt-1">₹{data.totalGrossPayroll.toLocaleString('en-IN')}</div>
        </div>
        <div className="card-3d p-4">
          <div className="text-xs text-[#6B7076]">Net Payable</div>
          <div className="font-mono-tech text-2xl font-bold text-[#1D4E89] mt-1">₹{data.totalNetPayable.toLocaleString('en-IN')}</div>
        </div>
        <div className="card-3d p-4">
          <div className="text-xs text-[#6B7076]">Total Paid</div>
          <div className="font-mono-tech text-2xl font-bold text-emerald-700 mt-1">₹{(data.totalPaid || 0).toLocaleString('en-IN')}</div>
        </div>
        <div className="card-3d p-4">
          <div className="flex items-center justify-between text-xs text-[#6B7076]">
            <span>Total Pending</span>
            <Wallet className="w-4 h-4 text-amber-700" />
          </div>
          <div className="font-mono-tech text-2xl font-bold text-amber-700 mt-1">₹{(data.totalPending || 0).toLocaleString('en-IN')}</div>
        </div>
      </div>

      <div className="card-3d overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#ECEAE3]">
          <h2 className="text-sm font-semibold text-[#141619]">Smart Payroll, PDF Payslips &amp; Paid/Pending Tracker</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#F7F6F2] text-[#6B7076] uppercase font-mono-tech text-[11px]">
              <tr>
                <th className="px-4 py-2.5">Worker</th>
                <th className="px-4 py-2.5 text-right">Picks</th>
                <th className="px-4 py-2.5 text-right">Bonus</th>
                <th className="px-4 py-2.5 text-right">Advance</th>
                <th className="px-4 py-2.5 text-right">Net Payable</th>
                <th className="px-4 py-2.5 text-right">Paid</th>
                <th className="px-4 py-2.5 text-right">Pending</th>
                <th className="px-4 py-2.5 text-right">Payslip</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECEAE3]">
              {data.workers.map((w) => (
                <tr key={w.workerId} className="hover:bg-[#FAF9F6]">
                  <td className="px-4 py-3 font-semibold text-[#141619]">{w.workerName}</td>
                  <td className="px-4 py-3 text-right font-mono-tech">{w.totalPicks.toLocaleString('en-IN')}</td>
                  <td className="px-4 py-3 text-right font-mono-tech text-emerald-700">+₹{w.totalBonus}</td>
                  <td className="px-4 py-3 text-right font-mono-tech text-amber-700">-₹{w.advanceDeduction}</td>
                  <td className="px-4 py-3 text-right font-mono-tech font-semibold">₹{w.netPayable.toLocaleString('en-IN')}</td>
                  <td className="px-4 py-3 text-right font-mono-tech text-emerald-700">₹{w.amountPaid.toLocaleString('en-IN')}</td>
                  <td className="px-4 py-3 text-right font-mono-tech font-bold text-amber-700">₹{w.amountPending.toLocaleString('en-IN')}</td>
                  <td className="px-4 py-3 text-right">
                    <button onClick={() => setPayslip(w)} className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#141619] hover:bg-[#2B2F36] text-white font-medium">
                      <FileText className="w-3 h-3" /> PDF / Pay
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {payslip && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="w-full max-w-lg card-3d overflow-hidden bg-white">
            <div className="bg-[#141619] text-white px-5 py-3.5 flex items-center justify-between">
              <div className="text-sm font-semibold">Branded Payslip · {payslip.workerName}</div>
              <button onClick={() => setPayslip(null)}><X className="w-4 h-4" /></button>
            </div>
            <div className="p-5 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-2 p-3 rounded-lg bg-[#F7F6F2] border border-[#E5E3DA]">
                <div>Net Payable: <strong className="font-mono-tech">₹{payslip.netPayable.toFixed(2)}</strong></div>
                <div>Advance Deducted: <strong className="font-mono-tech text-amber-700">-₹{payslip.advanceDeduction}</strong></div>
                <div>Amount Paid: <strong className="font-mono-tech text-emerald-700">₹{payslip.amountPaid.toFixed(2)}</strong></div>
                <div>Amount Pending: <strong className="font-mono-tech text-red-700">₹{payslip.amountPending.toFixed(2)}</strong></div>
              </div>

              <form onSubmit={handleRecordPayment} className="flex gap-2">
                <input
                  type="number"
                  min="1"
                  value={payAmount}
                  onChange={(e) => setPayAmount(e.target.value)}
                  placeholder="Enter amount paid (₹)"
                  className="flex-1 px-3 py-2 font-mono-tech border border-[#D4D1C7] rounded-md"
                />
                <button type="submit" disabled={savingPay} className="inline-flex items-center gap-1 px-4 py-2 rounded-md bg-emerald-700 hover:bg-emerald-800 text-white font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Record Paid
                </button>
              </form>

              <div className="flex flex-wrap gap-2 pt-2 border-t border-[#ECEAE3]">
                <button onClick={() => printPdf(payslip)} className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-md bg-[#1D4E89] hover:bg-[#163D6B] text-white font-semibold">
                  <Printer className="w-3.5 h-3.5" /> Print / Save Branded PDF Payslip
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
