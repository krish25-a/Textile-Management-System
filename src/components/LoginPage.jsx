import React, { useState } from 'react';
import { Factory, Lock, Mail, ArrowRight, ShieldCheck, Users, Eye, EyeOff } from 'lucide-react';
import { api } from '../api.js';

export default function LoginPage({ onLogin }) {
  const [accountType, setAccountType] = useState('owner');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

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
