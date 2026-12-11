import { useEffect, useState } from 'react';
import { MapPin } from 'lucide-react';
import { useApp } from '../store/AppContext';

type Phase = 'scanning' | 'found' | 'verified';

export function GpsVerifyScreen() {
  const { selectedRestaurant: r, navigate, setVerificationStatus } = useApp();
  const [phase, setPhase] = useState<Phase>('scanning');

  useEffect(() => {
    // Fase 1: scanning 1.8 detik
    const t1 = setTimeout(() => setPhase('found'), 1800);
    // Fase 2: found → verified 1 detik
    const t2 = setTimeout(() => setPhase('verified'), 2800);
    // Fase 3: navigasi ke arrive setelah animasi selesai
    const t3 = setTimeout(() => {
      setVerificationStatus(true, true);
      navigate('arrive');
    }, 3800);

    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, [navigate, setVerificationStatus]);

  if (!r) return null;

  return (
    <div className="min-h-screen bg-bg flex flex-col items-center justify-center px-6">
      {/* Radar animation */}
      <div className="relative flex items-center justify-center mb-10">
        {/* Pulse rings */}
        {phase === 'scanning' && (
          <>
            <div className="absolute w-48 h-48 rounded-full border-2 border-primary/20 animate-ping" style={{ animationDuration: '1.4s' }} />
            <div className="absolute w-36 h-36 rounded-full border-2 border-primary/30 animate-ping" style={{ animationDuration: '1.4s', animationDelay: '0.3s' }} />
            <div className="absolute w-24 h-24 rounded-full border-2 border-primary/40 animate-ping" style={{ animationDuration: '1.4s', animationDelay: '0.6s' }} />
          </>
        )}

        {/* Found rings — static + fade in */}
        {phase === 'found' && (
          <>
            <div className="absolute w-48 h-48 rounded-full border-2 border-primary/15 animate-pulse" />
            <div className="absolute w-36 h-36 rounded-full border-2 border-primary/25 animate-pulse" style={{ animationDelay: '0.2s' }} />
            <div className="absolute w-24 h-24 rounded-full border-2 border-primary/35 animate-pulse" style={{ animationDelay: '0.4s' }} />
          </>
        )}

        {/* Verified rings — hijau */}
        {phase === 'verified' && (
          <>
            <div className="absolute w-48 h-48 rounded-full border-2 border-emerald-400/20 animate-pulse" />
            <div className="absolute w-36 h-36 rounded-full border-2 border-emerald-400/30 animate-pulse" style={{ animationDelay: '0.2s' }} />
            <div className="absolute w-24 h-24 rounded-full border-2 border-emerald-400/40 animate-pulse" style={{ animationDelay: '0.4s' }} />
          </>
        )}

        {/* Center icon */}
        <div className={`w-16 h-16 rounded-full flex items-center justify-center transition-all duration-500 ${
          phase === 'verified'
            ? 'bg-emerald-500 scale-110'
            : phase === 'found'
            ? 'bg-primary/80'
            : 'bg-primary'
        }`}>
          {phase === 'verified' ? (
            <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          ) : (
            <MapPin className="w-7 h-7 text-white" />
          )}
        </div>
      </div>

      {/* Text */}
      <div className="text-center space-y-2">
        {phase === 'scanning' && (
          <>
            <p className="text-lg font-bold text-textPrimary">Mencari lokasimu…</p>
            <p className="text-sm text-textSecondary">GPS sedang memverifikasi posisimu</p>
          </>
        )}
        {phase === 'found' && (
          <>
            <p className="text-lg font-bold text-textPrimary">Lokasi ditemukan!</p>
            <p className="text-sm text-textSecondary">Mengonfirmasi kamu di {r.name}</p>
          </>
        )}
        {phase === 'verified' && (
          <>
            <p className="text-lg font-bold text-emerald-600">Lokasi Terverifikasi ✓</p>
            <p className="text-sm text-textSecondary">Kamu ada di {r.name}</p>
          </>
        )}
      </div>

      {/* Restaurant name chip */}
      <div className="mt-8 flex items-center gap-2 bg-surface border border-border rounded-2xl px-4 py-3 shadow-card">
        <img src={r.image} alt={r.name} className="w-9 h-9 rounded-xl object-cover" />
        <div>
          <p className="text-xs text-textSecondary font-medium">Restoran tujuan</p>
          <p className="text-sm font-bold text-textPrimary">{r.name}</p>
        </div>
      </div>
    </div>
  );
}
