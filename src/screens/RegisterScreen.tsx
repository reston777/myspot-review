import { useState } from 'react';
import { Eye, EyeOff, ArrowRight, ArrowLeft } from 'lucide-react';
import { useApp } from '../store/AppContext';

export function RegisterScreen() {
  const { navigate } = useApp();
  const [step, setStep] = useState<'info' | 'creds'>('info');
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleNextStep = () => {
    setError('');
    if (!name.trim()) { setError('Nama lengkap wajib diisi.'); return; }
    if (!username.trim()) { setError('Username wajib diisi.'); return; }
    if (username.includes(' ')) { setError('Username tidak boleh mengandung spasi.'); return; }
    setStep('creds');
  };

  const handleRegister = () => {
    setError('');
    if (!email) { setError('Email wajib diisi.'); return; }
    if (password.length < 6) { setError('Password minimal 6 karakter.'); return; }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      localStorage.setItem('btr_logged_in', '1');
      navigate('home');
    }, 1400);
  };

  return (
    <div className="min-h-screen bg-[#1C1208] flex flex-col">
      {/* Header */}
      <div className="px-6 pt-14 pb-8">
        <button
          onClick={() => step === 'creds' ? setStep('info') : navigate('login')}
          className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center mb-6"
        >
          <ArrowLeft className="w-5 h-5 text-white" />
        </button>
        <img src="/logo-bite-to-rate.webp" alt="bite-to-rate" className="h-10 mb-6" />
        <h1 className="text-white font-black text-3xl leading-tight">
          {step === 'info' ? 'Siapa kamu?' : 'Buat akun\nkamu 🔐'}
        </h1>
        <p className="text-white/50 text-sm mt-2">
          {step === 'info'
            ? 'Perkenalkan dirimu ke komunitas reviewer'
            : 'Langkah terakhir — hampir selesai!'}
        </p>

        {/* Step indicator */}
        <div className="flex gap-2 mt-5">
          {(['info', 'creds'] as const).map((s, _i) => (
            <div
              key={s}
              className="h-1.5 rounded-full transition-all duration-300"
              style={{
                width: step === s ? 32 : 16,
                backgroundColor: step === s ? '#C96B1A' : 'rgba(255,255,255,0.2)',
              }}
            />
          ))}
        </div>
      </div>

      {/* Form */}
      <div className="flex-1 bg-[#F5F0EB] rounded-t-3xl px-6 pt-8 pb-10">
        {step === 'info' ? (
          <div className="space-y-4">
            <div>
              <label className="text-xs font-bold text-[#1C1208]/60 uppercase tracking-wider mb-1.5 block">
                Nama Lengkap
              </label>
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Contoh: Reston Feliciano"
                className="w-full bg-white border border-[#1C1208]/10 rounded-xl px-4 py-3.5 text-[#1C1208] text-sm placeholder:text-[#1C1208]/30 focus:outline-none focus:border-[#C96B1A] focus:ring-2 focus:ring-[#C96B1A]/20 transition-all"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-[#1C1208]/60 uppercase tracking-wider mb-1.5 block">
                Username
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#1C1208]/40 text-sm font-medium">@</span>
                <input
                  type="text"
                  value={username}
                  onChange={e => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_.]/g, ''))}
                  placeholder="username_kamu"
                  className="w-full bg-white border border-[#1C1208]/10 rounded-xl pl-8 pr-4 py-3.5 text-[#1C1208] text-sm placeholder:text-[#1C1208]/30 focus:outline-none focus:border-[#C96B1A] focus:ring-2 focus:ring-[#C96B1A]/20 transition-all"
                />
              </div>
              <p className="text-xs text-[#1C1208]/30 mt-1">Hanya huruf kecil, angka, titik, dan underscore</p>
            </div>

            {error && <p className="text-red-500 text-xs font-medium">{error}</p>}

            <button
              onClick={handleNextStep}
              className="w-full py-4 rounded-2xl font-bold text-base flex items-center justify-center gap-2 transition-all active:scale-[0.98] mt-4"
              style={{ backgroundColor: '#1C1208', color: '#fff' }}
            >
              Lanjut <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        ) : (
          <div className="space-y-4">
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

            <div>
              <label className="text-xs font-bold text-[#1C1208]/60 uppercase tracking-wider mb-1.5 block">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  className="w-full bg-white border border-[#1C1208]/10 rounded-xl px-4 py-3.5 pr-12 text-[#1C1208] text-sm placeholder:text-[#1C1208]/30 focus:outline-none focus:border-[#C96B1A] focus:ring-2 focus:ring-[#C96B1A]/20 transition-all"
                  onKeyDown={e => e.key === 'Enter' && handleRegister()}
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

            {/* Strength indicator */}
            {password.length > 0 && (
              <div className="space-y-1">
                <div className="flex gap-1">
                  {[1,2,3,4].map(i => (
                    <div
                      key={i}
                      className="flex-1 h-1 rounded-full transition-all duration-300"
                      style={{
                        backgroundColor: password.length >= i * 2
                          ? password.length >= 8 ? '#22c55e' : '#C96B1A'
                          : '#1C1208/10',
                        opacity: password.length >= i * 2 ? 1 : 0.15,
                      }}
                    />
                  ))}
                </div>
                <p className="text-xs text-[#1C1208]/40">
                  {password.length < 6 ? 'Terlalu pendek' : password.length < 8 ? 'Lumayan' : 'Password kuat ✓'}
                </p>
              </div>
            )}

            {error && <p className="text-red-500 text-xs font-medium">{error}</p>}

            <button
              onClick={handleRegister}
              disabled={loading}
              className="w-full py-4 rounded-2xl font-bold text-base flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:opacity-60 mt-4"
              style={{ backgroundColor: '#1C1208', color: '#fff' }}
            >
              {loading ? (
                <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>Buat Akun <ArrowRight className="w-5 h-5" /></>
              )}
            </button>
          </div>
        )}

        <p className="text-center text-sm text-[#1C1208]/50 mt-8">
          Sudah punya akun?{' '}
          <button onClick={() => navigate('login')} className="text-[#C96B1A] font-bold">
            Masuk
          </button>
        </p>
      </div>
    </div>
  );
}
