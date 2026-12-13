import { useState } from 'react';
import { Eye, EyeOff, ArrowRight } from 'lucide-react';
import { useApp } from '../store/AppContext';

export function LoginScreen() {
  const { navigate } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = () => {
    setError('');
    if (!email || !password) {
      setError('Email dan password wajib diisi.');
      return;
    }
    setLoading(true);
    // Simulasi login — di MVP real ini diganti dengan API call
    setTimeout(() => {
      setLoading(false);
      localStorage.setItem('btr_logged_in', '1');
      navigate('home');
    }, 1200);
  };

  return (
    <div className="min-h-screen bg-[#1C1208] flex flex-col">
      {/* Header */}
      <div className="px-6 pt-16 pb-10">
        <img src="/logo-bite-to-rate.webp" alt="bite-to-rate" className="h-12 mb-8" />
        <h1 className="text-white font-black text-3xl leading-tight">
          Selamat datang<br />kembali 👋
        </h1>
        <p className="text-white/50 text-sm mt-2">
          Masuk untuk mulai mereview
        </p>
      </div>

      {/* Form */}
      <div className="flex-1 bg-[#F5F0EB] rounded-t-3xl px-6 pt-8 pb-10">
        <div className="space-y-4">
          {/* Email */}
          <div>
            <label className="text-xs font-bold text-[#1C1208]/60 uppercase tracking-wider mb-1.5 block">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="kamu@email.com"
              className="w-full bg-white border border-[#1C1208]/10 rounded-xl px-4 py-3.5 text-[#1C1208] text-sm placeholder:text-[#1C1208]/30 focus:outline-none focus:border-[#C96B1A] focus:ring-2 focus:ring-[#C96B1A]/20 transition-all"
            />
          </div>

          {/* Password */}
          <div>
            <label className="text-xs font-bold text-[#1C1208]/60 uppercase tracking-wider mb-1.5 block">
              Password
            </label>
            <div className="relative">
              <input
                type={showPass ? 'text' : 'password'}
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-white border border-[#1C1208]/10 rounded-xl px-4 py-3.5 pr-12 text-[#1C1208] text-sm placeholder:text-[#1C1208]/30 focus:outline-none focus:border-[#C96B1A] focus:ring-2 focus:ring-[#C96B1A]/20 transition-all"
                onKeyDown={e => e.key === 'Enter' && handleLogin()}
              />
              <button
                type="button"
                onClick={() => setShowPass(s => !s)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-[#1C1208]/40"
              >
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Error */}
          {error && (
            <p className="text-red-500 text-xs font-medium">{error}</p>
          )}

          {/* Forgot */}
          <div className="text-right">
            <button className="text-[#C96B1A] text-xs font-semibold">
              Lupa password?
            </button>
          </div>

          {/* CTA */}
          <button
            onClick={handleLogin}
            disabled={loading}
            className="w-full py-4 rounded-2xl font-bold text-base flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:opacity-60"
            style={{ backgroundColor: '#1C1208', color: '#fff' }}
          >
            {loading ? (
              <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>Masuk <ArrowRight className="w-5 h-5" /></>
            )}
          </button>

          {/* Divider */}
          <div className="flex items-center gap-3 my-2">
            <div className="flex-1 h-px bg-[#1C1208]/10" />
            <span className="text-[#1C1208]/30 text-xs">atau</span>
            <div className="flex-1 h-px bg-[#1C1208]/10" />
          </div>

          {/* Google SSO — placeholder untuk MVP */}
          <button
            className="w-full py-3.5 rounded-2xl border-2 border-[#1C1208]/10 bg-white font-semibold text-[#1C1208] text-sm flex items-center justify-center gap-3 transition-all active:scale-[0.98]"
            onClick={() => {/* TODO: Google OAuth */}}
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5" xmlns="http://www.w3.org/2000/svg">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            Lanjutkan dengan Google
          </button>
        </div>

        {/* Register link */}
        <p className="text-center text-sm text-[#1C1208]/50 mt-8">
          Belum punya akun?{' '}
          <button
            onClick={() => navigate('register')}
            className="text-[#C96B1A] font-bold"
          >
            Daftar sekarang
          </button>
        </p>
      </div>
    </div>
  );
}
