import React, { useState } from 'react';
import { UserPlus, X } from 'lucide-react';
import { api } from '../api.js';

export default function OwnerAccountManager() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setError(''); setMessage('');
    try {
      const result = await api.createOwner({ name: name.trim(), email: email.trim(), password });
      setMessage(`Owner account created for ${result.email}. They can now sign in.`);
      setName(''); setEmail(''); setPassword('');
    } catch (err) { setError(err.message || 'Could not create owner account.'); }
    finally { setBusy(false); }
  };
  return <>
    <button onClick={() => { setOpen(true); setError(''); setMessage(''); }} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-[#1D4E89] hover:bg-[#163D6B] text-white"><UserPlus className="w-3.5 h-3.5" /> Add Owner</button>
    {open && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" role="dialog" aria-modal="true" aria-labelledby="owner-account-title">
      <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
        <div className="mb-5 flex items-center justify-between"><h2 id="owner-account-title" className="text-base font-semibold text-[#141619]">Create Owner Account</h2><button type="button" onClick={() => setOpen(false)} aria-label="Close" className="rounded-md p-1 text-slate-500 hover:bg-slate-100"><X className="h-5 w-5" /></button></div>
        <p className="mb-4 text-xs text-slate-600">Only a signed-in owner can create another owner account. The new account will have owner-level access.</p>
        <form onSubmit={submit} className="space-y-3">
          <label className="block text-xs font-medium text-slate-700">Full name<input required minLength={2} maxLength={100} value={name} onChange={e => setName(e.target.value)} className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm" placeholder="Owner name" /></label>
          <label className="block text-xs font-medium text-slate-700">Email<input required type="email" maxLength={254} value={email} onChange={e => setEmail(e.target.value)} className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm" placeholder="owner@company.com" /></label>
          <label className="block text-xs font-medium text-slate-700">Temporary password<input required type="password" minLength={12} maxLength={128} autoComplete="new-password" value={password} onChange={e => setPassword(e.target.value)} className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm" placeholder="At least 12 characters" /></label>
          {error && <p role="alert" className="rounded-md bg-red-50 p-2 text-xs text-red-700">{error}</p>}
          {message && <p role="status" className="rounded-md bg-emerald-50 p-2 text-xs text-emerald-700">{message}</p>}
          <div className="flex justify-end gap-2 pt-2"><button type="button" onClick={() => setOpen(false)} className="rounded-md border border-slate-300 px-3 py-2 text-xs font-medium">Close</button><button type="submit" disabled={busy} className="rounded-md bg-[#1D4E89] px-4 py-2 text-xs font-semibold text-white disabled:opacity-60">{busy ? 'Creating...' : 'Create Owner'}</button></div>
        </form>
      </div>
    </div>}
  </>;
}
