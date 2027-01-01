import React, { useState } from 'react';
import { Factory, Lock, Mail, ArrowRight, ShieldCheck, Users, Eye, EyeOff, UserPlus, X } from 'lucide-react';
import { api } from '../api.js';

export default function LoginPage({ onLogin }) {
  const [accountType, setAccountType] = useState('owner');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);\n  const [registerOpen, setRegisterOpen] = useState(false);\n  const [ownerEmail, setOwnerEmail] = useState('');\n  const [ownerPassword, setOwnerPassword] = useState('');\n  const [newOwnerName, setNewOwnerName] = useState('');\n  const [newOwnerEmail, setNewOwnerEmail] = useState('');\n  const [newOwnerPassword, setNewOwnerPassword] = useState('');\n  const [registerBusy, setRegisterBusy] = useState(false);\n  const [registerMessage, setRegisterMessage] = useState('');

  const switchAccount = (type) => {
    setAccountType(type);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await api.login(email.trim(), password);
      if (user.role !== accountType) {
        setError(`This account is not registered as a ${accountType} account. Choose the correct account type.`);
        return;
      }
      onLogin(user);
    } catch (err) {
      setError(err.message || 'Unable to sign in. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="vastra-login min-h-screen relative flex items-center justify-center px-4 py-10">
      <div className="vastra-login-grid" aria-hidden="true" />
      <div className="vastra-login-card relative z-10 w-full max-w-[460px] overflow-hidden">
        <div className="vastra-login-brand">
          <div className="vastra-brand-mark"><Factory size={23} strokeWidth={1.8} /></div>
          <div className="min-w-0">
            <div className="text-lg font-semibold tracking-tight text-white">VastraOS <span className="text-[#D69AAE]">/</span> 3D</div>
            <p className="mt-0.5 text-[11px] tracking-[0.12em] uppercase text-white/50">Textile operations platform</p>
          </div>
          <span className="ml-auto hidden sm:inline-flex items-center gap-1.5 rounded-full border border-white/10 px-2.5 py-1 text-[10px] text-white/60"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> SECURE ACCESS</span>
        </div>

        <div className="px-7 pb-7 pt-7 sm:px-8">
          <div className="mb-6">
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#A45B75]">Welcome back</p>
            <h1 className="mt-1 text-[26px] font-semibold tracking-tight text-[#21191D]">Sign in to your workspace</h1>
            <p className="mt-1 text-sm text-[#82777B]">Choose your role to continue to VastraOS.</p>
          </div>

          <div className="grid grid-cols-2 gap-2 rounded-xl bg-[#F5F0F1] p-1.5" role="group" aria-label="Account type">
            <button type="button" onClick={() => switchAccount('owner')} aria-pressed={accountType === 'owner'} className={`vastra-role-tab ${accountType === 'owner' ? 'active' : ''}`}>
              <ShieldCheck size={16} /> Owner
            </button>
            <button type="button" onClick={() => switchAccount('supervisor')} aria-pressed={accountType === 'supervisor'} className={`vastra-role-tab ${accountType === 'supervisor' ? 'active' : ''}`}>
              <Users size={16} /> Supervisor
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="vastra-email" className="mb-1.5 block text-xs font-semibold text-[#51464A]">Work email</label>
              <div className="vastra-login-input-wrap"><Mail size={17} /><input id="vastra-email" type="email" autoComplete="username" required value={email} onChange={e => setEmail(e.target.value)} placeholder="name@company.com" /></div>
            </div>
            <div>
              <label htmlFor="vastra-password" className="mb-1.5 block text-xs font-semibold text-[#51464A]">Password</label>
              <div className="vastra-login-input-wrap"><Lock size={17} /><input id="vastra-password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" required value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter your password" /><button type="button" className="vastra-password-toggle" onClick={() => setShowPassword(v => !v)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={16} /> : <Eye size={16} />}</button></div>
            </div>

            {error && <div role="alert" className="vastra-login-error">{error}</div>}

            <button type="submit" disabled={loading} className="vastra-login-submit">
              <span>{loading ? 'Signing in...' : `Continue as ${accountType === 'owner' ? 'Owner' : 'Supervisor'}`}</span>
              <ArrowRight size={17} />
            </button>
          </form>
          {accountType === 'owner' && <div className="mt-5 text-center"><button type="button" onClick={() => { setRegisterOpen(true); setRegisterMessage(''); setError(''); }} className="inline-flex items-center gap-2 text-xs font-semibold text-[#8A3655] hover:text-[#62233D]"><UserPlus size={15} /> Create an owner account</button><p className="mt-1 text-[10px] text-[#9B8D92]">New owner accounts require approval by an existing owner.</p></div>}
          {registerOpen && <div className="fixed inset-0 z-[60] flex items-center justify-center bg-[#171316]/60 p-4">
            <section role="dialog" aria-modal="true" aria-labelledby="owner-register-title" className="w-full max-w-md rounded-2xl border border-[#E8DDE1] bg-[#FFFEFD] p-6 shadow-2xl">
              <div className="mb-4 flex items-center justify-between"><div><p className="text-[10px] font-semibold uppercase tracking-[.16em] text-[#A45B75]">Owner administration</p><h2 id="owner-register-title" className="mt-1 text-xl font-semibold text-[#21191D]">Create owner account</h2></div><button type="button" onClick={() => setRegisterOpen(false)} aria-label="Close" className="rounded-lg p-2 text-[#82777B] hover:bg-[#F5F0F1]"><X size={18}/></button></div>
              <p className="mb-4 text-xs leading-relaxed text-[#82777B]">An existing owner must verify their credentials before another owner account can be created.</p>
              <form className="space-y-3" onSubmit={async (e) => { e.preventDefault(); setRegisterBusy(true); setRegisterMessage(''); try { const result = await api.registerOwner({ ownerEmail, ownerPassword, name: newOwnerName, email: newOwnerEmail, password: newOwnerPassword }); setRegisterMessage('Owner account created successfully. Sign in using the new email and password.'); setNewOwnerName(''); setNewOwnerEmail(''); setNewOwnerPassword(''); setOwnerEmail(''); setOwnerPassword(''); } catch (err) { setRegisterMessage(err.message || 'Unable to create owner account.'); } finally { setRegisterBusy(false); } }}>
                <label className="block text-[11px] font-semibold text-[#51464A]">Existing owner email<input required type="email" value={ownerEmail} onChange={e=>setOwnerEmail(e.target.value)} className="mt-1 w-full rounded-lg border border-[#E2DADD] px-3 py-2.5 text-sm" autoComplete="username"/></label>
                <label className="block text-[11px] font-semibold text-[#51464A]">Existing owner password<input required type="password" value={ownerPassword} onChange={e=>setOwnerPassword(e.target.value)} className="mt-1 w-full rounded-lg border border-[#E2DADD] px-3 py-2.5 text-sm" autoComplete="current-password"/></label>
                <div className="border-t border-[#EEE7E8] pt-3"><p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-[#A45B75]">New account details</p>
                <label className="mb-3 block text-[11px] font-semibold text-[#51464A]">Full name<input required minLength={2} maxLength={100} value={newOwnerName} onChange={e=>setNewOwnerName(e.target.value)} className="mt-1 w-full rounded-lg border border-[#E2DADD] px-3 py-2.5 text-sm"/></label>
                <label className="mb-3 block text-[11px] font-semibold text-[#51464A]">New owner email<input required type="email" value={newOwnerEmail} onChange={e=>setNewOwnerEmail(e.target.value)} className="mt-1 w-full rounded-lg border border-[#E2DADD] px-3 py-2.5 text-sm"/></label>
                <label className="block text-[11px] font-semibold text-[#51464A]">New password (minimum 12 characters)<input required type="password" minLength={12} maxLength={128} value={newOwnerPassword} onChange={e=>setNewOwnerPassword(e.target.value)} className="mt-1 w-full rounded-lg border border-[#E2DADD] px-3 py-2.5 text-sm" autoComplete="new-password"/></label></div>
                {registerMessage && <p role="status" className="rounded-lg bg-[#F7F0F2] p-3 text-xs text-[#71304B]">{registerMessage}</p>}
                <button disabled={registerBusy} className="vastra-login-submit mt-2" type="submit"><span>{registerBusy ? 'Verifying and creating...' : 'Verify owner & create account'}</span><ArrowRight size={16}/></button>
              </form>
            </section>
          </div>}
          <div className="mt-6 flex items-start gap-2 border-t border-[#EEE7E8] pt-4 text-[11px] leading-relaxed text-[#92868A]">
            <Lock size={13} className="mt-0.5 shrink-0" />
            Access is role-based. Your account determines which factory operations and records you can view.
          </div>
        </div>
      </div>
      <div className="absolute bottom-5 left-0 right-0 z-10 text-center text-[10px] tracking-[0.12em] text-[#9D9295]">VASTRAOS · FACTORY OPERATIONS</div>
    </main>
  );
}
