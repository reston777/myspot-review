import { useState } from 'react';
import { useApp } from '../store/AppContext';

const SLIDES = [
  {
    emoji: '📍',
    bg: 'from-[#1C1208] to-[#3D2B1A]',
    accent: '#C96B1A',
    title: 'Review Hanya Kalau Sudah Di Sana',
    desc: 'bite-to-rate memverifikasi kehadiranmu lewat GPS sebelum kamu bisa review. Jadi setiap ulasan pasti nyata.',
    visual: (
      <div className="relative w-56 h-56 mx-auto">
        <div className="absolute inset-0 rounded-full bg-white/5 border border-white/10" />
        <div className="absolute inset-6 rounded-full bg-white/5 border border-white/10" />
        <div className="absolute inset-12 rounded-full bg-[#C96B1A]/20 border border-[#C96B1A]/40 flex items-center justify-center">
          <span className="text-5xl">📍</span>
        </div>
        <div className="absolute top-4 right-6 w-3 h-3 rounded-full bg-[#C96B1A] animate-pulse" />
        <div className="absolute bottom-8 left-4 w-2 h-2 rounded-full bg-white/40" />
      </div>
    ),
  },
  {
    emoji: '🍽️',
    bg: 'from-[#1A1A1A] to-[#2D1A08]',
    accent: '#C96B1A',
    title: 'Ceritakan Setiap Hidangan',
    desc: 'Makan nasi goreng dan soto sekaligus? Review keduanya secara terpisah — rasa, foto, dan impresimu per hidangan.',
    visual: (
      <div className="relative w-64 mx-auto space-y-2">
        {[
          { name: 'Nasi Goreng', emoji: '🍳', reaction: '🤩', score: '4.5' },
          { name: 'Soto Ayam',   emoji: '🍜', reaction: '😋', score: '4.0' },
        ].map((item, i) => (
          <div key={i} className="bg-white/10 backdrop-blur-sm rounded-2xl px-4 py-3 flex items-center gap-3 border border-white/10">
            <span className="text-2xl">{item.emoji}</span>
            <div className="flex-1">
              <p className="text-white font-semibold text-sm">{item.name}</p>
              <p className="text-white/50 text-xs">{item.reaction} Luar Biasa</p>
            </div>
            <span className="text-[#C96B1A] font-bold text-sm">★ {item.score}</span>
          </div>
        ))}
        <div className="bg-white/5 rounded-2xl px-4 py-3 flex items-center gap-3 border border-dashed border-white/20">
          <span className="text-xl opacity-50">➕</span>
          <p className="text-white/40 text-sm">Tambah hidangan lain...</p>
        </div>
      </div>
    ),
  },
  {
    emoji: '⚡',
    bg: 'from-[#0D0D0D] to-[#1C1208]',
    accent: '#C96B1A',
    title: 'Dapatkan Poin & Naik Level',
    desc: 'Setiap review terverifikasi menghasilkan poin. Kumpulkan untuk buka fitur eksklusif dan jadi Reviewer Expert.',
    visual: (
      <div className="relative w-56 mx-auto">
        <div className="bg-white/10 rounded-3xl p-5 border border-white/10 text-center">
          <div className="text-5xl mb-2">🏆</div>
          <p className="text-white font-black text-lg">Reviewer Expert</p>
          <p className="text-white/50 text-xs mb-4">1.240 poin</p>
          <div className="w-full bg-white/10 rounded-full h-2 mb-1">
            <div className="bg-[#C96B1A] h-2 rounded-full" style={{width: '72%'}} />
          </div>
          <p className="text-white/40 text-xs">72% menuju Legend</p>
        </div>
        <div className="mt-3 flex gap-2 justify-center">
          {['🔓 Badge Eksklusif', '⭐ Priority Review'].map((f, i) => (
            <span key={i} className="text-xs bg-white/10 text-white/60 px-3 py-1 rounded-full border border-white/10">{f}</span>
          ))}
        </div>
      </div>
    ),
  },
];

export function OnboardingScreen() {
  const { navigate } = useApp();
  const [current, setCurrent] = useState(0);

  const isLast = current === SLIDES.length - 1;
  const slide = SLIDES[current];

  const handleNext = () => {
    if (isLast) {
      localStorage.setItem('btr_onboarded', '1');
      navigate('login');
    } else {
      setCurrent(c => c + 1);
    }
  };

  const handleSkip = () => {
    localStorage.setItem('btr_onboarded', '1');
    navigate('login');
  };

  return (
    <div className={`min-h-screen bg-gradient-to-b ${slide.bg} flex flex-col transition-all duration-500`}>
      {/* Skip */}
      <div className="flex justify-end px-6 pt-12">
        {!isLast && (
          <button onClick={handleSkip} className="text-white/40 text-sm font-medium">
            Lewati
          </button>
        )}
      </div>

      {/* Visual */}
      <div className="flex-1 flex items-center justify-center px-6 py-8">
        {slide.visual}
      </div>

      {/* Content */}
      <div className="px-6 pb-12">
        {/* Dots */}
        <div className="flex justify-center gap-2 mb-8">
          {SLIDES.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrent(i)}
              className="transition-all duration-300"
            >
              <div
                className="h-2 rounded-full transition-all duration-300"
                style={{
                  width: i === current ? 24 : 8,
                  backgroundColor: i === current ? '#C96B1A' : 'rgba(255,255,255,0.2)',
                }}
              />
            </button>
          ))}
        </div>

        <h1 className="text-white font-black text-2xl leading-tight mb-3 text-center">
          {slide.title}
        </h1>
        <p className="text-white/60 text-sm leading-relaxed text-center mb-8">
          {slide.desc}
        </p>

        <button
          onClick={handleNext}
          className="w-full py-4 rounded-2xl font-bold text-base transition-all active:scale-[0.98]"
          style={{ backgroundColor: '#C96B1A', color: '#fff' }}
        >
          {isLast ? 'Mulai Sekarang' : 'Lanjut'}
        </button>

        {isLast && (
          <p className="text-white/40 text-xs text-center mt-4">
            Dengan mendaftar, kamu setuju dengan Syarat & Ketentuan kami
          </p>
        )}
      </div>
    </div>
  );
}
