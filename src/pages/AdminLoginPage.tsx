import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, ShieldCheck, ArrowLeft } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export function AdminLoginPage() {
  const { settings, adminAuthInfo, setAdminSession, refreshAdminAuth, showToast } = useStore();
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    refreshAdminAuth();
  }, [refreshAdminAuth]);

  useEffect(() => {
    if (adminAuthInfo.authenticated) {
      navigate('/admin', { replace: true });
    }
  }, [adminAuthInfo.authenticated, navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/admin/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Authentication failed.');
      } else {
        setAdminSession(data.token, {
          authenticated: true,
          isDefaultActive: data.isDefaultActive,
          envManaged: data.envManaged,
          hasCustomPassword: data.hasCustomPassword,
        });
        showToast('Signed in to Admin Portal.');
        navigate('/admin', { replace: true });
      }
    } catch {
      setError('Network error signing in.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f5f7] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white border border-zinc-200 rounded-2xl shadow-sm p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between">
          <Link to="/" className="text-xs font-semibold text-zinc-600 hover:text-zinc-950 flex items-center gap-1">
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Store</span>
          </Link>
          <span className="text-xs font-semibold text-[#d92323] flex items-center gap-1">
            <ShieldCheck className="w-4 h-4" />
            <span>Admin Portal</span>
          </span>
        </div>

        <div className="text-center space-y-2">
          <img
            src={settings.logo}
            alt={settings.siteName}
            className="h-14 w-auto object-contain mx-auto"
          />
          <h1 className="text-xl font-bold text-zinc-950 pt-1">Store Owner Sign In</h1>
          <p className="text-xs text-zinc-500">
            Manage products, categories, COD orders, content &amp; store settings.
          </p>
        </div>

        {adminAuthInfo.isDefaultActive && (
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
            Initial development setup is active (default passcode: <strong className="font-mono">0000</strong>). Change it in Admin Settings after signing in.
          </div>
        )}

        {error && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-800 mb-1.5">Admin Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password"
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-zinc-300 text-sm focus:outline-none focus:border-[#d92323]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 rounded-lg bg-[#d92323] hover:bg-[#b91c1c] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            {loading ? 'Verifying...' : 'Sign In to Dashboard'}
          </button>
        </form>
      </div>
    </div>
  );
}
