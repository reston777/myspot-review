import { useState } from 'react';
import { CheckCircle2, Eye, EyeOff, AlertCircle, Edit3, ChevronRight, BookOpen, ArrowLeft } from 'lucide-react';
import { clsx } from 'clsx';
import { useApp } from '../store/AppContext';
import { Button, VerifiedBadge, RatingStars } from '../components/ui';

const REACTIONS: Record<string, string> = {
  amazing: '🤩', yummy: '😋', good: '🙂', okay: '😐', 'not-for-me': '😖'
};
const TASTE_TAG_LABELS: Record<string, string> = {
  sweet: 'Manis', sour: 'Asam', savory: 'Gurih', bitter: 'Pahit', umami: 'Umami',
  spicy: 'Pedas', smoky: 'Smoky', rich: 'Kaya Rasa', creamy: 'Creamy', crispy: 'Renyah',
  fresh: 'Segar', herby: 'Herbal/Rempah', nutty: 'Rasa Kacang', caramelized: 'Karamel',
  aromatic: 'Aromatis', balanced: 'Seimbang', light: 'Ringan',
  'too-sweet': 'Terlalu Manis', 'too-salty': 'Terlalu Asin', 'too-spicy': 'Terlalu Pedas', 'too-oily': 'Terlalu Berminyak',
};
const REACTION_LABELS: Record<string, string> = {
  amazing: 'Luar Biasa!', yummy: 'Enak Banget', good: 'Lumayan', okay: 'Biasa Aja', 'not-for-me': 'Kurang Cocok'
};
const ORDER_LABELS: Record<string, string> = { easy: 'Super Gampang! 😊', okay: 'Lumayan 🙂', difficult: 'Agak Ribet 😕', hard: 'Ribet Banget 😤' };
const WAIT_LABELS = { 'under-10': 'Di bawah 10 menit ⚡', '10-20': '10–20 menit 🕐', '20-30': '20–30 menit ⏳', 'over-30': 'Lebih dari 30 menit 😮‍💨' };
const PAYMENT_LABELS = { easy: 'Smooth ✅', normal: 'Normal 🙂', complicated: 'Ribet 😤' };
const VALUE_LABELS = { 'worth-it': 'Banget worth it! 🤩', 'good-value': 'Lumayan sepadan 👍', expensive: 'Agak mahal 😬', 'not-worth': 'Kurang worth it 😔' };
const RETURN_LABELS = { definitely: '❤️ Pasti balik!', maybe: '🙂 Mungkin', 'probably-not': '👋 Kayaknya enggak' };

function TimelineEvent({ icon, time, title, children, dimmed = false }: {
  icon: string; time?: string; title: string; children?: React.ReactNode; dimmed?: boolean;
}) {
  return (
    <div className={clsx('flex gap-3', dimmed && 'opacity-40')}>
      <div className="flex flex-col items-center">
        <div className="w-9 h-9 rounded-full bg-surface border border-border flex items-center justify-center text-lg flex-shrink-0 shadow-sm">
          {icon}
        </div>
        <div className="w-px flex-1 bg-border mt-1" />
      </div>
      <div className="flex-1 pb-5">
        {time && <p className="text-[10px] text-textSecondary font-medium mb-0.5">{time}</p>}
        <p className="text-sm font-bold text-textPrimary mb-1">{title}</p>
        {children && <div className="space-y-1">{children}</div>}
      </div>
    </div>
  );
}

export function DiningStoryScreen() {
  const { selectedRestaurant: r, currentDraft, visitSession, navigate, saveDraftToJournal, publishReview } = useApp();
  const [visibility, setVisibility] = useState<'private' | 'public'>(
    visitSession?.status === 'verified' ? 'public' : 'private'
  );
  const [publishing, setPublishing] = useState(false);

  if (!r || !currentDraft) return null;

  const isVerified = visitSession?.status === 'verified';
  const canPublish = isVerified && visibility === 'public';

  const formatTime = (iso?: string) =>
    iso ? new Date(iso).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) : undefined;

  const arrivalTime = formatTime(currentDraft.arrivalTime);
  const completionTime = formatTime(currentDraft.completionTime);

  const { orderExperience, waitExperience, foodImpressions = [], enjoyExperience, leaveExperience } = currentDraft;
  const overallRating = currentDraft.overallRating ?? leaveExperience?.overallRating;

  const handlePublish = () => {
    setPublishing(true);
    setTimeout(() => publishReview(), 800);
  };

  const handleSave = () => {
    saveDraftToJournal();
    navigate('journal');
  };

  return (
    <div className="min-h-screen bg-bg pb-36">
      {/* Back button — sembunyikan jika review sudah dipublikasikan */}
      {!currentDraft?.isPublished && (
        <button
          onClick={() => navigate('leave')}
          className="fixed top-4 left-4 z-50 w-9 h-9 rounded-full bg-black/40 backdrop-blur-sm flex items-center justify-center"
        >
          <ArrowLeft className="w-5 h-5 text-white" />
        </button>
      )}
      {/* Restaurant hero */}
      <div className="relative h-40 overflow-hidden">
        <img src={r.coverImage || r.image} alt={r.name} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/10 to-black/70" />
        <div className="absolute bottom-4 left-5 right-5">
          <h1 className="text-white font-extrabold text-xl">{r.name}</h1>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-white/70 text-xs">
              {arrivalTime && completionTime
                ? `${arrivalTime} – ${completionTime}`
                : arrivalTime
                ? `Tiba pukul ${arrivalTime}`
                : new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}
            </span>
            <VerifiedBadge status={visitSession?.status ?? 'personal'} />
          </div>
        </div>
      </div>

      {/* Title */}
      <div className="px-5 pt-5 pb-3">
        <p className="text-[10px] font-bold text-primary uppercase tracking-widest mb-1">My Dining Story</p>
        <h2 className="text-lg font-extrabold text-textPrimary">Perjalanan kulinermu hari ini</h2>
      </div>

      {/* Timeline */}
      <div className="px-5 pt-2">

        {/* ARRIVE */}
        <TimelineEvent icon="🗺️" time={arrivalTime} title="Tiba">
          <p className="text-xs text-textSecondary">
            {isVerified ? '✓ Kunjungan terverifikasi (GPS + QR)' : 'Jurnal pribadi (belum terverifikasi)'}
          </p>
        </TimelineEvent>

        {/* ORDER */}
        {orderExperience?.rating ? (
          <TimelineEvent icon="🍽️" title="Memesan">
            <p className="text-xs text-textPrimary font-medium">{ORDER_LABELS[orderExperience.rating]}</p>
            {orderExperience.tags.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-1">
                {orderExperience.tags.map(t => (
                  <span key={t} className="text-xs bg-gray-100 text-textSecondary px-2 py-0.5 rounded-full">{t}</span>
                ))}
              </div>
            )}
          </TimelineEvent>
        ) : (
          <TimelineEvent icon="🍽️" title="Memesan — dilewati" dimmed />
        )}

        {/* WAIT */}
        {waitExperience?.duration ? (
          <TimelineEvent icon="⏱️" title="Menunggu">
            <p className="text-xs text-textPrimary font-medium">{WAIT_LABELS[waitExperience.duration]}</p>
            {waitExperience.feedback && (
              <p className="text-xs text-textSecondary">{waitExperience.feedback}</p>
            )}
          </TimelineEvent>
        ) : (
          <TimelineEvent icon="⏱️" title="Menunggu — dilewati" dimmed />
        )}

        {/* FOOD MOMENTS */}
        {foodImpressions.length > 0 ? (
          foodImpressions.map((imp, idx) => (
            <TimelineEvent
              key={imp.id}
              icon="🍴"
              time={formatTime(imp.timestamp)}
              title={imp.dishName || `Hidangan ${idx + 1}`}
            >
              <div className="bg-surface rounded-xl border border-border overflow-hidden">
                {imp.photoUrl && (
                  <img src={imp.photoUrl} alt="" className="w-full h-24 object-cover" />
                )}
                <div className="p-3">
                  <div className="flex items-center gap-2 mb-1.5">
                    {imp.reaction && <span className="text-xl">{REACTIONS[imp.reaction]}</span>}
                    {imp.reaction && <span className="text-sm font-semibold text-textPrimary">{REACTION_LABELS[imp.reaction]}</span>}
                    {imp.score && <span className="ml-auto text-xs font-bold text-primary">★ {imp.score}/5</span>}
                  </div>
                  {imp.tasteTags.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {imp.tasteTags.map(t => (
                        <span key={t} className="text-xs bg-primary-soft text-primary px-2 py-0.5 rounded-full font-medium capitalize">
                          {TASTE_TAG_LABELS[t] ?? t.replace('-', ' ')}
                        </span>
                      ))}
                    </div>
                  )}
                  {imp.note && <p className="text-xs text-textSecondary mt-1.5 italic">"{imp.note}"</p>}
                </div>
              </div>

              {/* Edit food moment */}
              <button
                onClick={() => navigate('bite-to-rate')}
                className="flex items-center gap-1 text-xs text-primary mt-1"
              >
                <Edit3 className="w-3 h-3" /> Tambah / edit hidangan
              </button>
            </TimelineEvent>
          ))
        ) : (
          <TimelineEvent icon="🍴" title="Belum ada food moment">
            <button onClick={() => navigate('bite-to-rate')} className="text-xs text-primary font-medium flex items-center gap-1">
              + Tambah hidangan <ChevronRight className="w-3 h-3" />
            </button>
          </TimelineEvent>
        )}

        {/* ENJOY */}
        {enjoyExperience && (enjoyExperience.ambienceTags.length > 0 || enjoyExperience.comfort) ? (
          <TimelineEvent icon="🏛️" title="Suasana">
            {enjoyExperience.ambienceTags.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {enjoyExperience.ambienceTags.map(t => (
                  <span key={t} className="text-xs bg-gray-100 text-textSecondary px-2 py-0.5 rounded-full">{t}</span>
                ))}
              </div>
            )}
            {enjoyExperience.atmosphere && (
              <div className="flex items-center gap-2 mt-1">
                <RatingStars rating={enjoyExperience.atmosphere} size="sm" />
                <span className="text-xs text-textSecondary">Atmosfer</span>
              </div>
            )}
          </TimelineEvent>
        ) : (
          <TimelineEvent icon="🏛️" title="Suasana — dilewati" dimmed />
        )}

        {/* LEAVE */}
        {leaveExperience && (leaveExperience.paymentRating || leaveExperience.valueRating || leaveExperience.wouldReturn) ? (
          <TimelineEvent icon="💳" time={completionTime} title="Pulang">
            {leaveExperience.paymentRating && (
              <p className="text-xs text-textSecondary">Bayar: {PAYMENT_LABELS[leaveExperience.paymentRating]}</p>
            )}
            {leaveExperience.valueRating && (
              <p className="text-xs text-textSecondary">Worth it? {VALUE_LABELS[leaveExperience.valueRating]}</p>
            )}
            {leaveExperience.wouldReturn && (
              <p className="text-xs font-semibold text-textPrimary">{RETURN_LABELS[leaveExperience.wouldReturn]}</p>
            )}
          </TimelineEvent>
        ) : null}

        {/* OVERALL */}
        {overallRating && (
          <div className="flex gap-3 mb-5">
            <div className="w-9 h-9 rounded-full bg-primary flex items-center justify-center text-white font-bold flex-shrink-0">
              ⭐
            </div>
            <div className="flex-1 bg-primary-soft rounded-2xl p-4 border border-primary/20">
              <p className="text-xs font-bold text-primary uppercase tracking-wide mb-1">Overall</p>
              <div className="flex items-center gap-3">
                <RatingStars rating={overallRating} size="md" />
                <span className="text-2xl font-extrabold text-primary">{overallRating}/5</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Visibility + publish */}
      <div className="px-5 pb-4 space-y-3">
        <h3 className="text-sm font-bold text-textPrimary">Siapa yang bisa lihat ini?</h3>
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => setVisibility('private')}
            className={clsx(
              'flex flex-col items-center gap-1.5 p-4 rounded-2xl border-2 transition-all',
              visibility === 'private' ? 'border-sky bg-sky/5' : 'border-border hover:border-sky/50'
            )}
          >
            <EyeOff className={clsx('w-5 h-5', visibility === 'private' ? 'text-sky-600' : 'text-textSecondary')} />
            <span className={clsx('text-sm font-semibold', visibility === 'private' ? 'text-sky-700' : 'text-textSecondary')}>Jurnalku</span>
            <span className="text-xs text-textSecondary text-center">Privat · Hanya kamu</span>
          </button>
          <button
            onClick={() => isVerified && setVisibility('public')}
            className={clsx(
              'flex flex-col items-center gap-1.5 p-4 rounded-2xl border-2 transition-all relative',
              !isVerified && 'opacity-60 cursor-not-allowed',
              visibility === 'public' ? 'border-primary bg-primary-soft' : 'border-border hover:border-primary/50'
            )}
          >
            <Eye className={clsx('w-5 h-5', visibility === 'public' ? 'text-primary' : 'text-textSecondary')} />
            <span className={clsx('text-sm font-semibold', visibility === 'public' ? 'text-primary' : 'text-textSecondary')}>Review Publik</span>
            <span className="text-xs text-textSecondary text-center">Bantu teman-teman</span>
            {!isVerified && (
              <div className="absolute -top-1 -right-1 bg-red-500 text-white text-[9px] px-1.5 py-0.5 rounded-full font-bold">TERKUNCI</div>
            )}
          </button>
        </div>

        {!isVerified && (
          <div className="bg-orange-50 border border-orange-200 rounded-xl p-3 flex gap-2">
            <AlertCircle className="w-4 h-4 text-orange-500 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-orange-700">
              <strong>Kunjungan belum terverifikasi.</strong> Review akan tersimpan sebagai jurnal pribadi tanpa badge Kunjungan Terverifikasi.
            </p>
          </div>
        )}
      </div>

      {/* Fixed CTA */}
      <div className="fixed bottom-0 left-0 right-0 z-30 bg-surface border-t border-border p-4 pb-safe space-y-2">
        {canPublish ? (
          <Button fullWidth size="lg" onClick={handlePublish} disabled={publishing} className="gap-2">
            {publishing ? 'Mempublikasikan...' : '🚀 Publish Review Terverifikasi'}
          </Button>
        ) : (
          <Button fullWidth size="lg" onClick={handleSave} className="gap-2">
            <BookOpen className="w-5 h-5" />
            Simpan ke Jurnalku
          </Button>
        )}
        {canPublish && (
          <button onClick={handleSave} className="w-full text-sm text-textSecondary py-1.5 text-center">
            Simpan sebagai privat aja
          </button>
        )}
        {!overallRating && (
          <button onClick={() => navigate('leave')} className="w-full flex items-center justify-center gap-1.5 text-sm text-primary font-medium py-1">
            <CheckCircle2 className="w-4 h-4" /> Lengkapi rating overall dulu
          </button>
        )}
      </div>
    </div>
  );
}
