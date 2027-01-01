import React, { useState } from 'react';
import { Factory, Lock, Mail, ArrowRight } from 'lucide-react';
import { api } from '../api.js';

export default function LoginPage({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await api.login(email, password);
      onLogin(user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-5 bg-[#F4F3EF]">
      <div className="w-full max-w-[430px] card-3d overflow-hidden">
        <div className="bg-[#141619] px-6 py-5 text-white flex items-center gap-3">
          <div className="w-9 h-9 rounded-md bg-[#1D4E89] flex items-center justify-center">
            <Factory className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-base font-semibold tracking-tight">VastraOS 3D</h1>
            <p className="text-[11px] font-mono-tech text-[#9AA0A8]">Autonomous Textile AI Platform</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="space-y-3 text-xs">
            <div>
              <label className="block font-medium text-[#454A50] mb-1">Email</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#6B7076] absolute left-3 top-2.5" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 border border-[#D4D1C7] rounded-md bg-white focus:outline-none focus:border-[#1D4E89]"
                />
              </div>
            </div>
            <div>
              <label className="block font-medium text-[#454A50] mb-1">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#6B7076] absolute left-3 top-2.5" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 border border-[#D4D1C7] rounded-md bg-white focus:outline-none focus:border-[#1D4E89]"
                />
              </div>
            </div>
          </div>

          {error && <div className="p-2.5 rounded-md bg-red-50 border border-red-200 text-xs text-red-800">{error}</div>}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-md bg-[#1D4E89] hover:bg-[#163D6B] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5"
          >
            {loading ? 'Signing in...' : 'Sign In to VastraOS'}
            <ArrowRight className="w-3.5 h-3.5" />
          </button>

        </form>
      </div>
    </div>
  );
}
