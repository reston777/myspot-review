import { useEffect, useState } from 'react';
import { MapPin, Clock, ChevronRight, BookOpen, ArrowLeft } from 'lucide-react';
import { clsx } from 'clsx';
import { useApp } from '../store/AppContext';
import { Button, VerifiedBadge } from '../components/ui';

export function ArriveScreen() {
  const { selectedRestaurant: r, visitSession, navigate } = useApp();
  const [animateIn, setAnimateIn] = useState(false);

  useEffect(() => {
    setTimeout(() => setAnimateIn(true), 100);
  }, []);

  if (!r) return null;

  const isVerified = visitSession?.status === 'verified';
  const arrivalTime = visitSession?.arrivalTime
    ? new Date(visitSession.arrivalTime).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
    : new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

  return (
    <div className="min-h-screen bg-bg flex flex-col">
      {/* Hero */}
      <div className="relative h-48 overflow-hidden">
        <img src={r.coverImage || r.image} alt={r.name} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/20 to-black/60" />
        <button
          onClick={() => navigate('restaurant-detail')}
          className="absolute top-12 left-4 w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-md active:scale-95"
        >
          <ArrowLeft className="w-5 h-5 text-textPrimary" />
        </button>
        <div className="absolute bottom-4 left-5 right-5">
          <VerifiedBadge status={visitSession?.status ?? 'personal'} />
        </div>
      </div>

      {/* Content */}
      <div className={clsx(
        'flex-1 flex flex-col px-5 py-6 transition-all duration-500',
        animateIn ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
      )}>
        {/* Greeting */}
        <div className="text-center mb-6">
          <div className="text-5xl mb-3">{isVerified ? '🎉' : '📔'}</div>
          <h1 className="text-2xl font-extrabold text-textPrimary leading-tight">
            {isVerified ? 'Kamu udah sampai!' : 'Siap mencatat?'}
          </h1>
          <p className="text-sm text-textSecondary mt-1">
            {isVerified
              ? 'Selamat datang di perjalanan kulinermu'
              : 'Kunjungan akan dicatat sebagai jurnal pribadi'}
          </p>
        </div>

        {/* Restaurant info card */}
        <div className="bg-surface rounded-2xl shadow-card p-4 mb-5">
          <div className="flex items-center gap-3 mb-3">
            <img src={r.image} alt={r.name} className="w-14 h-14 rounded-xl object-cover flex-shrink-0" />
            <div>
              <h2 className="font-bold text-textPrimary">{r.name}</h2>
              <p className="text-xs text-textSecondary">{r.cuisine}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="flex items-center gap-2 bg-primary-soft rounded-xl p-3">
              <Clock className="w-4 h-4 text-primary flex-shrink-0" />
              <div>
                <p className="text-xs text-textSecondary">Tiba pukul</p>
                <p className="text-sm font-bold text-primary">{arrivalTime}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 bg-mint/10 rounded-xl p-3">
              <MapPin className="w-4 h-4 text-mint flex-shrink-0" />
              <div>
                <p className="text-xs text-textSecondary">Lokasi</p>
                <p className="text-sm font-bold text-emerald-600">
                  {isVerified ? '✓ Terverifikasi' : 'Manual'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Journey phases preview */}
        <div className="bg-gray-50 rounded-2xl p-4 mb-6">
          <p className="text-xs font-bold text-textSecondary uppercase tracking-wide mb-3">
            Perjalanan yang kamu abadikan hari ini
          </p>
          <div className="space-y-2">
            {[
              { emoji: '🍽️', label: 'Cara pesan' },
              { emoji: '⏱️', label: 'Waktu tunggu' },
              { emoji: '🍴', label: 'Food moments' },
              { emoji: '🏛️', label: 'Suasana restoran' },
              { emoji: '💳', label: 'Pengalaman pulang' },
            ].map(item => (
              <div key={item.label} className="flex items-center gap-2">
                <span className="text-base">{item.emoji}</span>
                <span className="text-sm text-textSecondary">{item.label}</span>
                <span className="ml-auto text-xs text-textSecondary">Opsional</span>
              </div>
            ))}
          </div>
        </div>

        {/* CTAs */}
        <div className="space-y-2.5 mt-auto">
          <Button fullWidth size="lg" onClick={() => navigate('order')} className="gap-2">
            Yuk, mulai perjalanannya!
            <ChevronRight className="w-5 h-5" />
          </Button>
          <button
            onClick={() => navigate('bite-to-rate')}
            className="w-full flex items-center justify-center gap-1.5 py-2.5 text-sm text-textSecondary font-medium"
          >
            <BookOpen className="w-4 h-4" />
            Langsung rate makanan
          </button>
        </div>
      </div>
    </div>
  );
}
