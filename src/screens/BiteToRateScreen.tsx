import { useState, useEffect, useCallback, useRef } from 'react';
import { ArrowLeft, Camera, ChevronRight, X, Check, Zap, Plus, Image } from 'lucide-react';
import { clsx } from 'clsx';
import { useApp } from '../store/AppContext';
import { Button, AutosaveIndicator, VerifiedBadge } from '../components/ui';
import type { Reaction, TasteTag, FoodImpression } from '../types';

type BiteStep = 'reaction' | 'taste' | 'score' | 'capture' | 'complete';

const REACTIONS: { id: Reaction; emoji: string; label: string; color: string; bg: string }[] = [
  { id: 'amazing', emoji: '🤩', label: 'Luar Biasa!', color: 'text-orange-500', bg: 'bg-orange-50 border-orange-200 hover:bg-orange-100' },
  { id: 'yummy', emoji: '😋', label: 'Enak Banget', color: 'text-pink-500', bg: 'bg-pink-50 border-pink-200 hover:bg-pink-100' },
  { id: 'good', emoji: '🙂', label: 'Lumayan', color: 'text-sky-500', bg: 'bg-sky-50 border-sky-200 hover:bg-sky-100' },
  { id: 'okay', emoji: '😐', label: 'Biasa Aja', color: 'text-gray-500', bg: 'bg-gray-50 border-gray-200 hover:bg-gray-100' },
  { id: 'not-for-me', emoji: '😖', label: 'Kurang Cocok', color: 'text-red-500', bg: 'bg-red-50 border-red-200 hover:bg-red-100' },
];

const TASTE_TAGS: { id: TasteTag; label: string; emoji: string }[] = [
  // 5 rasa dasar
  { id: 'sweet',       label: 'Manis',           emoji: '🍯' },
  { id: 'sour',        label: 'Asam',             emoji: '🍋' },
  { id: 'savory',      label: 'Gurih',            emoji: '🧂' },
  { id: 'bitter',      label: 'Pahit',            emoji: '☕' },
  { id: 'umami',       label: 'Umami',            emoji: '🍜' },
  // karakter tambahan
  { id: 'spicy',       label: 'Pedas',            emoji: '🌶️' },
  { id: 'smoky',       label: 'Smoky',            emoji: '🔥' },
  { id: 'rich',        label: 'Kaya Rasa',        emoji: '🌟' },
  { id: 'creamy',      label: 'Creamy',           emoji: '🥛' },
  { id: 'crispy',      label: 'Renyah',           emoji: '🍟' },
  { id: 'fresh',       label: 'Segar',            emoji: '🌿' },
  { id: 'herby',       label: 'Herbal/Rempah',    emoji: '🌱' },
  { id: 'nutty',       label: 'Rasa Kacang',      emoji: '🥜' },
  { id: 'caramelized', label: 'Karamel',          emoji: '🍮' },
  { id: 'aromatic',    label: 'Aromatis',         emoji: '🌺' },
  { id: 'balanced',    label: 'Seimbang',         emoji: '⚖️' },
  { id: 'light',       label: 'Ringan',           emoji: '🌸' },
  // karakter negatif
  { id: 'too-sweet',   label: 'Terlalu Manis',    emoji: '🍬' },
  { id: 'too-salty',   label: 'Terlalu Asin',     emoji: '🧂' },
  { id: 'too-spicy',   label: 'Terlalu Pedas',    emoji: '🔥' },
  { id: 'too-oily',    label: 'Terlalu Berminyak', emoji: '🫙' },
];

const FOOD_SCORES = [
  { score: 1, emoji: '😞', label: 'Buruk', color: 'text-red-500', bg: 'bg-red-50 border-red-200' },
  { score: 2, emoji: '😕', label: 'Kurang', color: 'text-orange-500', bg: 'bg-orange-50 border-orange-200' },
  { score: 3, emoji: '😊', label: 'Lumayan', color: 'text-yellow-500', bg: 'bg-yellow-50 border-yellow-200' },
  { score: 4, emoji: '😄', label: 'Enak!', color: 'text-sky-500', bg: 'bg-sky-50 border-sky-200' },
  { score: 5, emoji: '🤩', label: 'Sempurna!', color: 'text-primary', bg: 'bg-primary-soft border-primary/30' },
];

const FOOD_PHOTOS = [
  'https://images.unsplash.com/photo-1567529684892-09290a1b2d05?w=400&h=300&fit=crop&q=80',
  'https://images.unsplash.com/photo-1569050467447-ce54b3bbc37d?w=400&h=300&fit=crop&q=80',
  'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&h=300&fit=crop&q=80',
  'https://images.unsplash.com/photo-1555072956-7758afb20e8f?w=400&h=300&fit=crop&q=80',
];

const STEPS: BiteStep[] = ['reaction', 'taste', 'score', 'capture', 'complete'];

const stepLabels: Record<BiteStep, { title: string; subtitle: string }> = {
  reaction: { title: "Hidangan apa yang kamu cicipi? 🍴", subtitle: "Tulis nama hidangan, lalu pilih kesanmu" },
  taste: { title: "Yang paling berkesan? ✨", subtitle: "Pilih yang cocok" },
  score: { title: "Kasih nilai berapa? ⭐", subtitle: "Nilai dari 1 sampai 5" },
  capture: { title: "Mau diingat buat nanti? 📸", subtitle: "Tambah foto atau catatan" },
  complete: { title: "Hidangan tercatat! 🎉", subtitle: "Mau tambah hidangan lain?" },
};

function newImpressionId() { return `imp_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`; }

export function BiteToRateScreen() {
  const { selectedRestaurant: r, visitSession, navigate, updateDraftImpression, currentDraft } = useApp();

  const [impressionId, setImpressionId] = useState(() => newImpressionId());
  const [dishName, setDishName] = useState('');
  const [step, setStep] = useState<BiteStep>('reaction');
  const [reaction, setReaction] = useState<Reaction | undefined>();
  const [tasteTags, setTasteTags] = useState<TasteTag[]>([]);
  const [score, setScore] = useState<number | undefined>();
  const [note, setNote] = useState('');
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);
  const [saved, setSaved] = useState<boolean | null>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => setSelectedPhoto(ev.target?.result as string);
    reader.readAsDataURL(file);
    e.target.value = '';
  };
  const [reactionAnim, setReactionAnim] = useState(false);

  const stepIdx = STEPS.indexOf(step);
  const momentCount = currentDraft?.foodImpressions?.length ?? 0;

  const save = useCallback(() => {
    const imp: FoodImpression = {
      id: impressionId,
      dishName: dishName || undefined,
      reaction,
      tasteTags,
      score,
      photoUrl: selectedPhoto ?? undefined,
      note: note || undefined,
      timestamp: new Date().toISOString(),
    };
    updateDraftImpression(imp);
    setSaved(true);
    setTimeout(() => setSaved(null), 2000);
  }, [reaction, tasteTags, score, selectedPhoto, note, dishName, impressionId, updateDraftImpression]);

  useEffect(() => {
    if (reaction === undefined && tasteTags.length === 0 && score === undefined && !selectedPhoto && !note && !dishName) return;
    save();
  }, [reaction, tasteTags, score, selectedPhoto, note, dishName]);

  const handleReaction = (r: Reaction) => {
    setReaction(r);
    setReactionAnim(true);
    setTimeout(() => setReactionAnim(false), 600);
  };

  const toggleTag = (tag: TasteTag) => {
    setTasteTags(prev => prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]);
  };

  const goNext = () => {
    const nextIdx = stepIdx + 1;
    if (nextIdx < STEPS.length) setStep(STEPS[nextIdx]);
    else navigate('enjoy');
  };

  const goBack = () => {
    if (step === 'complete') { setStep('capture'); return; }
    if (stepIdx > 0) setStep(STEPS[stepIdx - 1]);
    else navigate('wait');
  };

  const startNewMoment = () => {
    setImpressionId(newImpressionId());
    setDishName('');
    setReaction(undefined);
    setTasteTags([]);
    setScore(undefined);
    setNote('');
    setSelectedPhoto(null);
    setStep('reaction');
  };

  if (!r) return null;

  return (
    <div className="min-h-screen bg-bg">
      {/* Header */}
      <div className="bg-surface/95 backdrop-blur-md px-5 pt-5 pb-4 border-b border-border/60 sticky top-0 z-20">
        <div className="flex items-center justify-between mb-3">
          <button onClick={goBack} className="flex items-center gap-1.5 text-sm text-textSecondary font-medium">
            <ArrowLeft className="w-4 h-4" /> Kembali
          </button>
          <div className="flex items-center gap-2">
            <AutosaveIndicator saved={saved} />
            <VerifiedBadge status={visitSession?.status ?? 'personal'} />
          </div>
        </div>

        {/* Progress bar */}
        <div className="flex gap-1.5 mb-1">
          {STEPS.filter(s => s !== 'complete').map((s, i) => (
            <div
              key={s}
              className={clsx(
                'h-1.5 rounded-full transition-all duration-300',
                i < stepIdx ? 'bg-primary flex-1' :
                i === stepIdx ? 'bg-primary flex-[2]' : 'bg-gray-200 flex-1'
              )}
            />
          ))}
        </div>

        {/* Moment counter */}
        {momentCount > 0 && step !== 'complete' && (
          <p className="text-xs text-primary font-medium mt-1">
            {momentCount} hidangan sudah tercatat
          </p>
        )}

        <h2 className="text-xl font-extrabold text-textPrimary leading-tight mt-2">{stepLabels[step].title}</h2>
        <p className="text-sm text-textSecondary mt-0.5 font-medium">{stepLabels[step].subtitle}</p>
      </div>

      <div className="px-5 py-6">
        {/* STEP 1: Reaction */}
        {step === 'reaction' && (
          <div className="animate-fade-in space-y-4">
            {/* Dish name input — wajib diisi */}
            <div>
              <label className="block text-xs font-semibold text-textSecondary mb-1.5">
                Nama hidangan <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                value={dishName}
                onChange={e => setDishName(e.target.value)}
                placeholder="Misal: Nasi Goreng Kampung, Es Teh Tarik..."
                className={clsx(
                  'w-full px-4 py-3 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition bg-surface',
                  dishName ? 'border-primary/50' : 'border-border'
                )}
              />
              {!dishName && (
                <p className="text-xs text-textSecondary mt-1">Isi dulu nama hidangannya ya 👆</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              {REACTIONS.map(rx => (
                <button
                  key={rx.id}
                  onClick={() => handleReaction(rx.id)}
                  className={clsx(
                    'flex flex-col items-center justify-center gap-2 p-4 rounded-2xl border-2 transition-all min-h-[100px] active:scale-95',
                    reaction === rx.id
                      ? `border-transparent ${rx.bg.split(' ')[0]} shadow-lg scale-105`
                      : `border-border ${rx.bg}`,
                    reaction === rx.id && reactionAnim && 'animate-bounce-in'
                  )}
                >
                  <span className={clsx('transition-transform duration-300', reaction === rx.id ? 'text-4xl' : 'text-3xl')}>
                    {rx.emoji}
                  </span>
                  <span className={clsx('text-xs font-semibold', reaction === rx.id ? rx.color : 'text-textSecondary')}>
                    {rx.label}
                  </span>
                </button>
              ))}
            </div>

            {reaction && (
              <div className="text-center animate-fade-in">
                <span className="text-sm text-textSecondary">
                  Kamu pilih <strong className="text-textPrimary">{REACTIONS.find(r => r.id === reaction)?.label}</strong>!
                </span>
              </div>
            )}

            <div className="flex flex-col gap-2">
              <Button fullWidth size="lg" onClick={goNext} disabled={!dishName || !reaction}>
                {!dishName ? 'Isi nama hidangan dulu ya' : reaction ? <>Lanjut: Karakter Rasa <ChevronRight className="w-5 h-5 ml-1" /></> : 'Pilih reaksinya dulu yuk'}
              </Button>
              {dishName && !reaction && (
                <button onClick={goNext} className="text-sm text-textSecondary py-2 text-center">Lewati reaksi</button>
              )}
            </div>
          </div>
        )}

        {/* STEP 2: Taste Tags */}
        {step === 'taste' && (
          <div className="animate-fade-in space-y-4">
            <div className="flex flex-wrap gap-2">
              {TASTE_TAGS.map(tag => (
                <button
                  key={tag.id}
                  onClick={() => toggleTag(tag.id)}
                  className={clsx(
                    'flex items-center gap-1.5 px-3.5 py-2.5 rounded-full border text-sm font-medium transition-all active:scale-95',
                    tasteTags.includes(tag.id)
                      ? 'bg-primary text-white border-primary shadow-sm'
                      : 'bg-surface text-textSecondary border-border hover:border-primary/40'
                  )}
                >
                  <span>{tag.emoji}</span> {tag.label}
                  {tasteTags.includes(tag.id) && <X className="w-3.5 h-3.5" />}
                </button>
              ))}
            </div>

            {tasteTags.length > 0 && (
              <div className="bg-primary-soft rounded-xl p-3 animate-fade-in">
                <p className="text-xs text-primary font-medium">{tasteTags.length} tag terpilih</p>
              </div>
            )}

            <div className="flex flex-col gap-2">
              <Button fullWidth size="lg" onClick={goNext}>
                Lanjut: Kasih Nilai <ChevronRight className="w-5 h-5 ml-1" />
              </Button>
              <button onClick={goNext} className="text-sm text-textSecondary py-2 text-center">Lewati dulu</button>
            </div>
          </div>
        )}

        {/* STEP 3: Food Score */}
        {step === 'score' && (
          <div className="animate-fade-in space-y-4">
            <div className="grid grid-cols-5 gap-2">
              {FOOD_SCORES.map(fs => (
                <button
                  key={fs.score}
                  onClick={() => setScore(fs.score)}
                  className={clsx(
                    'flex flex-col items-center gap-1.5 p-3 rounded-2xl border-2 transition-all active:scale-95',
                    score === fs.score ? `${fs.bg} shadow-lg scale-110` : 'border-border hover:border-primary/30'
                  )}
                >
                  <span className="text-2xl">{fs.emoji}</span>
                  <span className={clsx('text-xs font-semibold', score === fs.score ? fs.color : 'text-textSecondary')}>{fs.score}</span>
                </button>
              ))}
            </div>

            {score && (
              <div className="text-center animate-fade-in">
                <span className="text-2xl">{FOOD_SCORES.find(f => f.score === score)?.emoji}</span>
                <p className="text-sm font-semibold text-textPrimary mt-1">{FOOD_SCORES.find(f => f.score === score)?.label}</p>
              </div>
            )}

            <div className="flex flex-col gap-2">
              <Button fullWidth size="lg" onClick={goNext} disabled={!score}>
                {score ? <>Lanjut: Abadikan <ChevronRight className="w-5 h-5 ml-1" /></> : 'Pilih nilainya dulu'}
              </Button>
              <button onClick={goNext} className="text-sm text-textSecondary py-2 text-center">Lewati dulu</button>
            </div>
          </div>
        )}

        {/* STEP 4: Capture */}
        {step === 'capture' && (
          <div className="animate-fade-in space-y-4">
            <div>
              <p className="text-sm font-medium text-textPrimary mb-2">Tambah foto</p>
              {/* Hidden file inputs */}
              <input
                ref={cameraInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={handleFileSelected}
              />
              <input
                ref={galleryInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleFileSelected}
              />

              {selectedPhoto && !FOOD_PHOTOS.includes(selectedPhoto) ? (
                <div className="relative rounded-xl overflow-hidden aspect-video mb-2">
                  <img src={selectedPhoto} alt="Foto kamu" className="w-full h-full object-cover" />
                  <button
                    onClick={() => setSelectedPhoto(null)}
                    className="absolute top-2 right-2 w-7 h-7 bg-black/50 rounded-full flex items-center justify-center"
                  >
                    <X className="w-4 h-4 text-white" />
                  </button>
                </div>
              ) : (
                <div className="flex gap-2 mb-2">
                  <button
                    onClick={() => cameraInputRef.current?.click()}
                    className="flex-1 py-3 rounded-xl border-2 border-dashed border-border hover:border-primary/50 flex flex-col items-center justify-center gap-1 transition-all"
                  >
                    <Camera className="w-5 h-5 text-primary" />
                    <span className="text-xs text-primary font-medium">Kamera</span>
                  </button>
                  <button
                    onClick={() => galleryInputRef.current?.click()}
                    className="flex-1 py-3 rounded-xl border-2 border-dashed border-border hover:border-primary/50 flex flex-col items-center justify-center gap-1 transition-all"
                  >
                    <Image className="w-5 h-5 text-primary" />
                    <span className="text-xs text-primary font-medium">Galeri</span>
                  </button>
                </div>
              )}

              <div className="grid grid-cols-4 gap-2">
                {FOOD_PHOTOS.map((url, i) => (
                  <button
                    key={i}
                    onClick={() => setSelectedPhoto(url === selectedPhoto ? null : url)}
                    className={clsx(
                      'aspect-square rounded-xl overflow-hidden border-2 transition-all relative',
                      selectedPhoto === url ? 'border-primary scale-105 shadow-md' : 'border-transparent'
                    )}
                  >
                    <img src={url} alt="" className="w-full h-full object-cover" />
                    {selectedPhoto === url && (
                      <div className="absolute inset-0 bg-primary/20 flex items-center justify-center">
                        <div className="w-7 h-7 bg-primary rounded-full flex items-center justify-center">
                          <Check className="w-4 h-4 text-white" />
                        </div>
                      </div>
                    )}
                  </button>
                ))}
              </div>
              <p className="text-xs text-textSecondary mt-1.5">Ambil foto langsung atau pilih dari galeri</p>
            </div>

            <div>
              <p className="text-sm font-medium text-textPrimary mb-2">Tambahkan catatan singkat</p>
              <textarea
                value={note}
                onChange={e => setNote(e.target.value)}
                placeholder="Apa yang bikin gigitan ini spesial?"
                rows={3}
                className="w-full px-3 py-2.5 rounded-xl border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition resize-none"
              />
            </div>

            {(reaction || tasteTags.length > 0 || score) && (
              <div className="bg-primary-soft rounded-xl p-3 animate-fade-in">
                <p className="text-xs font-semibold text-primary mb-2">
                  {dishName ? `"${dishName}" sejauh ini:` : 'Bite kamu sejauh ini:'}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {reaction && (
                    <span className="text-xs bg-white px-2.5 py-1 rounded-full text-textPrimary font-medium border border-border">
                      {REACTIONS.find(r => r.id === reaction)?.emoji} {REACTIONS.find(r => r.id === reaction)?.label}
                    </span>
                  )}
                  {score && (
                    <span className="text-xs bg-white px-2.5 py-1 rounded-full text-textPrimary font-medium border border-border">
                      ★ {score}/5
                    </span>
                  )}
                  {tasteTags.map(t => (
                    <span key={t} className="text-xs bg-white px-2.5 py-1 rounded-full text-textPrimary font-medium border border-border capitalize">
                      {TASTE_TAGS.find(tt => tt.id === t)?.label ?? t}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-col gap-2 pb-8">
              <Button fullWidth size="lg" onClick={() => setStep('complete')} className="gap-2">
                <Check className="w-5 h-5" />
                Simpan Hidangan Ini
              </Button>
              <button onClick={() => setStep('complete')} className="text-sm text-textSecondary py-2 text-center">
                Lewati & simpan
              </button>
            </div>
          </div>
        )}

        {/* STEP COMPLETE: Summary + choice */}
        {step === 'complete' && (
          <div className="animate-fade-in space-y-5">
            {/* Success animation */}
            <div className="text-center py-4">
              <div className="text-5xl mb-2">🎉</div>
              <h3 className="text-lg font-bold text-textPrimary">
                {dishName ? `"${dishName}" sudah dicatat!` : 'Hidangan sudah dicatat!'}
              </h3>
              <p className="text-sm text-textSecondary mt-1">
                Total {(currentDraft?.foodImpressions?.length ?? 1)} hidangan di kunjungan ini
              </p>
            </div>

            {/* Food moment card */}
            <div className="bg-surface rounded-2xl shadow-card p-4 border border-border">
              {selectedPhoto && (
                <img src={selectedPhoto} alt="" className="w-full h-32 object-cover rounded-xl mb-3" />
              )}
              <div className="flex items-center gap-2 mb-2">
                {reaction && <span className="text-2xl">{REACTIONS.find(r => r.id === reaction)?.emoji}</span>}
                {reaction && <span className="text-sm font-semibold text-textPrimary">{REACTIONS.find(r => r.id === reaction)?.label}</span>}
                {score && <span className="text-sm font-bold text-textSecondary">★ {score}/5</span>}
              </div>
              {dishName && <p className="text-xs font-medium text-textSecondary mb-1.5">{dishName}</p>}
              {tasteTags.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {tasteTags.map(t => (
                    <span key={t} className="text-xs bg-primary-soft text-primary px-2.5 py-1 rounded-full font-medium capitalize">
                      {TASTE_TAGS.find(tt => tt.id === t)?.label ?? t}
                    </span>
                  ))}
                </div>
              )}
              {note && <p className="text-xs text-textSecondary mt-2 italic">"{note}"</p>}
            </div>

            {/* Choice buttons */}
            <div className="space-y-3 pb-6">
              <button
                onClick={startNewMoment}
                className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl border-2 border-dashed border-primary/30 text-primary font-semibold text-sm hover:bg-primary-soft transition-all active:scale-[0.98]"
              >
                <Plus className="w-5 h-5" />
                Tambah hidangan lain
              </button>

              <Button fullWidth size="lg" onClick={() => navigate('enjoy')} className="gap-2">
                <Zap className="w-5 h-5" />
                Lanjut ke Suasana Resto
              </Button>

              <button onClick={() => navigate('leave')} className="w-full text-sm text-textSecondary py-2 text-center">
                Langsung ke halaman terakhir
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
