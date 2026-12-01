import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.js';
import { Mail, Lock, User, Cpu, AlertCircle, ShieldAlert } from 'lucide-react';

export const RegisterPage: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { loginUser } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password) {
      setError('All fields are required.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          password,
          role: isAdmin ? 'admin' : 'student'
        })
      });

      const data = await res.json();
      if (res.ok) {
        loginUser(data.token, data.user);
        navigate('/dashboard');
      } else {
        setError(data.error || 'Failed to register account.');
      }
    } catch (err) {
      console.error('Registration error:', err);
      setError('Failed to reach server. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center bg-cosmic px-4 py-12 transition-colors duration-300">
      <div className="max-w-md w-full glass-panel border border-white/10 rounded-3xl p-8 shadow-2xl relative overflow-hidden">
        {/* Glow decoration */}
        <div className="absolute -top-12 -right-12 w-24 h-24 bg-cyan-600/20 rounded-full blur-2xl pointer-events-none" />

        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 text-white font-extrabold text-2xl tracking-tight mb-2">
            <Cpu className="w-7 h-7 text-indigo-500" />
            <span>CodeVerse<span className="text-indigo-400 font-normal">AI</span></span>
          </Link>
          <h2 className="text-xl font-bold text-white">Create Account</h2>
          <p className="text-xs text-slate-400">Join a universe of interactive coding courses</p>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl p-3 flex items-center gap-2 text-xs mb-6">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">Full Name</label>
            <div className="relative">
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Ada Lovelace"
                className="w-full bg-slate-900/60 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-indigo-500 placeholder-slate-600"
              />
              <User className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-slate-500" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">Email Address</label>
            <div className="relative">
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="developer@codeverse.ai"
                className="w-full bg-slate-900/60 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-indigo-500 placeholder-slate-600"
              />
              <Mail className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-slate-500" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">Password</label>
            <div className="relative">
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-slate-900/60 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-indigo-500 placeholder-slate-600"
              />
              <Lock className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-slate-500" />
            </div>
          </div>

          {/* Admin toggle for demo testing convenience */}
          <div className="flex items-center gap-2 py-2">
            <input
              type="checkbox"
              id="isAdmin"
              checked={isAdmin}
              onChange={e => setIsAdmin(e.target.checked)}
              className="rounded bg-slate-900 border-white/10 text-indigo-600 focus:ring-indigo-500"
            />
            <label htmlFor="isAdmin" className="text-xs text-indigo-300 flex items-center gap-1 cursor-pointer">
              <ShieldAlert className="w-3.5 h-3.5 text-indigo-400" />
              <span>Register as Administrator Role (Testing)</span>
            </label>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold py-3 rounded-xl transition-all shadow-lg shadow-indigo-600/20 disabled:bg-slate-800 disabled:text-slate-500 cursor-pointer mt-2"
          >
            {loading ? 'Registering Account...' : 'Sign Up Free'}
          </button>
        </form>

        <div className="mt-6 text-center text-xs text-slate-400">
          Already have an account?{' '}
          <Link to="/login" className="text-indigo-400 hover:underline">
            Log in here
          </Link>
        </div>
      </div>
    </div>
  );
};
