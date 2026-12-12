import { useEffect, useState } from 'react';
import { MapPin, XCircle } from 'lucide-react';
import { useApp } from '../store/AppContext';

type Phase = 'scanning' | 'found' | 'verified' | 'failed';

const RADIUS_METERS = 500;

function haversine(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371000;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function GpsVerifyScreen() {
  const { selectedRestaurant: r, navigate, setVerificationStatus } = useApp();
  const [phase, setPhase] = useState<Phase>('scanning');
  const [distance, setDistance] = useState<number | null>(null);

  useEffect(() => {
    // bypassGps: langsung auto-verified tanpa cek jarak
    if (!r?.lat || !r?.lng || r?.bypassGps) {
      const t1 = setTimeout(() => setPhase('found'), 1800);
      const t2 = setTimeout(() => setPhase('verified'), 2800);
      const t3 = setTimeout(() => { setVerificationStatus(true, true); navigate('arrive'); }, 3800);
      return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
    }

    if (!navigator.geolocation) {
      setPhase('failed');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const dist = haversine(pos.coords.latitude, pos.coords.longitude, r.lat!, r.lng!);
        setDistance(Math.round(dist));
        if (dist <= RADIUS_METERS) {
          setPhase('found');
          setTimeout(() => setPhase('verified'), 1000);
          setTimeout(() => { setVerificationStatus(true, true); navigate('arrive'); }, 2000);
        } else {
          setPhase('failed');
        }
      },
      () => { setPhase('failed'); },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  }, [r, navigate, setVerificationStatus]);

  if (!r) return null;

  return (
    <div className="min-h-screen bg-bg flex flex-col items-center justify-center px-6">
      {/* Radar animation */}
      <div className="relative flex items-center justify-center mb-10">
        {phase === 'scanning' && (
          <>
            <div className="absolute w-48 h-48 rounded-full border-2 border-primary/20 animate-ping" style={{ animationDuration: '1.4s' }} />
            <div className="absolute w-36 h-36 rounded-full border-2 border-primary/30 animate-ping" style={{ animationDuration: '1.4s', animationDelay: '0.3s' }} />
            <div className="absolute w-24 h-24 rounded-full border-2 border-primary/40 animate-ping" style={{ animationDuration: '1.4s', animationDelay: '0.6s' }} />
          </>
        )}
        {phase === 'found' && (
          <>
            <div className="absolute w-48 h-48 rounded-full border-2 border-primary/15 animate-pulse" />
            <div className="absolute w-36 h-36 rounded-full border-2 border-primary/25 animate-pulse" style={{ animationDelay: '0.2s' }} />
            <div className="absolute w-24 h-24 rounded-full border-2 border-primary/35 animate-pulse" style={{ animationDelay: '0.4s' }} />
          </>
        )}
        {phase === 'verified' && (
          <>
            <div className="absolute w-48 h-48 rounded-full border-2 border-emerald-400/20 animate-pulse" />
            <div className="absolute w-36 h-36 rounded-full border-2 border-emerald-400/30 animate-pulse" style={{ animationDelay: '0.2s' }} />
            <div className="absolute w-24 h-24 rounded-full border-2 border-emerald-400/40 animate-pulse" style={{ animationDelay: '0.4s' }} />
          </>
        )}
        {phase === 'failed' && (
          <>
            <div className="absolute w-48 h-48 rounded-full border-2 border-red-400/20" />
            <div className="absolute w-36 h-36 rounded-full border-2 border-red-400/30" />
            <div className="absolute w-24 h-24 rounded-full border-2 border-red-400/40" />
          </>
        )}

        {/* Center icon */}
        <div className={`w-16 h-16 rounded-full flex items-center justify-center transition-all duration-500 ${
          phase === 'verified' ? 'bg-emerald-500 scale-110'
          : phase === 'failed' ? 'bg-red-500'
          : phase === 'found' ? 'bg-primary/80'
          : 'bg-primary'
        }`}>
          {phase === 'verified' ? (
            <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          ) : phase === 'failed' ? (
            <XCircle className="w-7 h-7 text-white" />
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
        {phase === 'failed' && (
          <>
            <p className="text-lg font-bold text-red-500">Lokasi Tidak Sesuai</p>
            <p className="text-sm text-textSecondary">
              {distance !== null
                ? `Kamu berada ~${distance > 1000 ? `${(distance / 1000).toFixed(1)} km` : `${distance} m`} dari ${r.name}`
                : `Pastikan kamu berada di ${r.name}`}
            </p>
            <p className="text-xs text-textSecondary/60 mt-1">Review hanya bisa dilakukan saat kamu di lokasi restoran</p>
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

      {phase === 'failed' && (
        <button
          onClick={() => navigate('restaurant-detail')}
          className="mt-6 px-6 py-3 rounded-2xl bg-surface border border-border text-sm font-semibold text-textPrimary"
        >
          Kembali ke Halaman Resto
        </button>
      )}
    </div>
  );
}
