import { useState } from 'react';
import { ArrowLeft, MapPin, Clock, Star, ChevronRight, MessageSquare, Navigation, Zap } from 'lucide-react';
import { useApp, reviewCooldown } from '../store/AppContext';
import { getReviewsByRestaurant } from '../data/reviews';
import { Card, RatingStars, VerifiedBadge, Button, PriceLevel } from '../components/ui';
import { MapModal } from '../components/ui/MapModal';
import type { Review } from '../types';
import { getCommunityJourneyStats } from '../data/communityJourneyStats';

const REACTIONS: Record<string, string> = {
  amazing: '🤩', yummy: '😋', good: '🙂', okay: '😐'
};
const TASTE_TAG_LABELS: Record<string, string> = {
  sweet: 'Manis', sour: 'Asam', savory: 'Gurih', bitter: 'Pahit', umami: 'Umami',
  spicy: 'Pedas', smoky: 'Smoky', rich: 'Kaya Rasa', creamy: 'Creamy', crispy: 'Renyah',
  fresh: 'Segar', herby: 'Herbal/Rempah', nutty: 'Rasa Kacang', caramelized: 'Karamel',
  aromatic: 'Aromatis', balanced: 'Seimbang', light: 'Ringan',
  'too-sweet': 'Terlalu Manis', 'too-salty': 'Terlalu Asin', 'too-spicy': 'Terlalu Pedas', 'too-oily': 'Terlalu Berminyak',
};

type RatingResult = { score: number; count: number };

// Map weighted distribution → 1–5 score
function scoreFromDist(dist: Array<{ key: string; pct: number }>, map: Record<string, number>): number {
  return dist.reduce((s, d) => s + (map[d.key] ?? 3) * d.pct, 0) / 100;
}

function avg(nums: number[]): number | null {
  const valid = nums.filter(n => !isNaN(n));
  return valid.length ? valid.reduce((a, b) => a + b, 0) / valid.length : null;
}

function computeRatings(
  userRevs: Review[],
  communityStats: ReturnType<typeof getCommunityJourneyStats>,
  fallback: { food: number; service: number; ambience: number; value: number }
) {
  const totalCount = (communityStats?.visitorCount ?? 0) + userRevs.length;

  // ── Community journey → scores ──────────────────────────────────────────
  // Makanan: "would return" is the strongest proxy for food quality
  const cFood = communityStats
    ? scoreFromDist(communityStats.wouldReturn, { definitely: 5, maybe: 3.5, 'probably-not': 1.5 })
    : null;
  // Pelayanan: ordering ease directly measures service quality
  const cService = communityStats
    ? scoreFromDist(communityStats.orderRating, { easy: 5, okay: 3.75, difficult: 2.5, hard: 1.25 })
    : null;
  // Suasana: average of find-ease comfort + wait-time comfort
  const cAmbience = communityStats
    ? (scoreFromDist(communityStats.findEase,    { easy: 5, okay: 3.5, hard: 2 })
     + scoreFromDist(communityStats.waitDuration, { 'under-10': 5, '10-20': 4, '20-30': 3, 'over-30': 2 })) / 2
    : null;
  // Harga: value-for-money rating
  const cValue = communityStats
    ? scoreFromDist(communityStats.valueRating, { 'worth-it': 5, 'good-value': 4, expensive: 2.5, 'not-worth': 1.5 })
    : null;

  // ── My Journey → scores ─────────────────────────────────────────────────
  const uFood    = avg(userRevs.flatMap(r => r.foodImpressions.flatMap(fi => fi.score != null ? [fi.score] : [])));
  const orderMap: Record<string, number> = { easy: 5, okay: 3.75, difficult: 2.5, hard: 1.25 };
  const uService = avg(userRevs.flatMap(r => r.orderExperience?.rating ? [orderMap[r.orderExperience.rating] ?? 3] : []));
  const uAmbience = avg(userRevs.flatMap(r => r.enjoyExperience?.atmosphere ? [r.enjoyExperience.atmosphere] : []));
  const valueMap: Record<string, number> = { 'worth-it': 5, 'good-value': 4, expensive: 2.5, 'not-worth': 1.5 };
  const uValue   = avg(userRevs.flatMap(r => r.leaveExperience?.valueRating ? [valueMap[r.leaveExperience.valueRating] ?? 3] : []));

  // ── Merge: weight community higher if large sample, else blend equally ──
  const merge = (community: number | null, personal: number | null, fb: number): RatingResult => {
    const sources = [community, personal].filter((s): s is number => s != null);
    const final = sources.length ? sources.reduce((a, b) => a + b, 0) / sources.length : fb;
    return { score: parseFloat(final.toFixed(1)), count: totalCount };
  };

  return {
    food:     merge(cFood,    uFood,    fallback.food),
    service:  merge(cService, uService, fallback.service),
    ambience: merge(cAmbience,uAmbience,fallback.ambience),
    value:    merge(cValue,   uValue,   fallback.value),
    totalCount,
  };
}

function verdict(score: number): { label: string; color: string; bg: string } {
  if (score >= 4.5) return { label: 'Luar Biasa',  color: 'text-emerald-700', bg: 'bg-emerald-50' };
  if (score >= 4.0) return { label: 'Sangat Baik', color: 'text-emerald-600', bg: 'bg-emerald-50' };
  if (score >= 3.5) return { label: 'Baik',        color: 'text-sky-700',     bg: 'bg-sky-50'     };
  if (score >= 3.0) return { label: 'Lumayan',     color: 'text-orange-600',  bg: 'bg-orange-50'  };
  return                    { label: 'Perlu Dicek', color: 'text-red-500',     bg: 'bg-red-50'     };
}

function VerdictCard({ emoji, label, rating }: { emoji: string; label: string; rating: RatingResult }) {
  const v = verdict(rating.score);
  return (
    <div className={`${v.bg} rounded-2xl p-3.5 flex flex-col gap-1.5`}>
      <span className="text-2xl leading-none">{emoji}</span>
      <span className="text-[11px] text-textSecondary font-medium">{label}</span>
      <span className={`text-sm font-bold ${v.color}`}>{v.label}</span>
      <span className="text-[11px] text-textSecondary">{rating.score} / 5</span>
    </div>
  );
}

function mostCommon(arr: string[]): string | null {
  if (!arr.length) return null;
  const freq = new Map<string, number>();
  for (const x of arr) freq.set(x, (freq.get(x) ?? 0) + 1);
  let maxKey = arr[0], maxVal = 0;
  for (const [k, v] of freq) if (v > maxVal) { maxVal = v; maxKey = k; }
  return maxKey;
}

function topN(arr: string[], n: number): string[] {
  const freq = new Map<string, number>();
  for (const x of arr) freq.set(x, (freq.get(x) ?? 0) + 1);
  return [...freq.entries()].sort((a, b) => b[1] - a[1]).slice(0, n).map(([k]) => k);
}

const FIND_EASE_LABELS: Record<string, string> = {
  easy: 'Sangat Gampang 😊', okay: 'Lumayan 🤔', hard: 'Agak Susah 😕',
};
const ORDER_RATING_LABELS: Record<string, string> = {
  easy: 'Super Gampang!', okay: 'Lumayan', difficult: 'Agak Ribet', hard: 'Ribet Banget',
};
const DURATION_LABELS: Record<string, string> = {
  'under-10': '< 10 menit ⚡', '10-20': '10–20 menit', '20-30': '20–30 menit', 'over-30': '> 30 menit',
};
const RETURN_LABELS_SHORT: Record<string, string> = {
  definitely: 'Pasti Balik! ❤️', maybe: 'Mungkin 🙂', 'probably-not': 'Kayaknya Enggak 👋',
};

interface JourneyInsights {
  findEase: string | null;
  orderRating: string | null;
  orderTags: string[];
  myDishes: string[];
  duration: string | null;
  topTasteTags: string[];
  ambienceTags: string[];
  wouldReturn: string | null;
  valueRating: string | null;
  count: number;
}

function computeJourneyInsights(
  userRevs: Review[],
  publicRevs: ReturnType<typeof getReviewsByRestaurant>
): JourneyInsights | null {
  if (userRevs.length === 0) return null;
  const findEases    = userRevs.flatMap(r => r.orderExperience?.findEase ? [r.orderExperience.findEase as string] : []);
  const orderRatings = userRevs.flatMap(r => r.orderExperience?.rating ? [r.orderExperience.rating as string] : []);
  const allOrderTags = userRevs.flatMap(r => r.orderExperience?.tags ?? []);
  const dishNames    = [...new Set(userRevs.flatMap(r => r.foodImpressions.flatMap(fi => fi.dishName ? [fi.dishName] : [])))];
  const durations    = userRevs.flatMap(r => r.waitExperience?.duration ? [r.waitExperience.duration as string] : []);
  const userTaste    = userRevs.flatMap(r => r.foodImpressions.flatMap(fi => fi.tasteTags as string[]));
  const pubTaste     = publicRevs.flatMap(r => r.tasteTags as string[]);
  const allAmbience  = userRevs.flatMap(r => r.enjoyExperience?.ambienceTags ?? []);
  const wouldReturns = userRevs.flatMap(r => r.leaveExperience?.wouldReturn ? [r.leaveExperience.wouldReturn as string] : []);
  const valueRatings = userRevs.flatMap(r => r.leaveExperience?.valueRating ? [r.leaveExperience.valueRating as string] : []);
  return {
    findEase:     mostCommon(findEases),
    orderRating:  mostCommon(orderRatings),
    orderTags:    topN(allOrderTags, 2),
    myDishes:     dishNames,
    duration:     mostCommon(durations),
    topTasteTags: topN([...userTaste, ...pubTaste], 4),
    ambienceTags: topN(allAmbience, 3),
    wouldReturn:  mostCommon(wouldReturns),
    valueRating:  mostCommon(valueRatings),
    count: userRevs.length,
  };
}

function JourneyChip({ children, variant = 'default' }: { children: React.ReactNode; variant?: 'positive' | 'negative' | 'default' }) {
  const cls = variant === 'positive' ? 'bg-emerald-50 text-emerald-700'
    : variant === 'negative' ? 'bg-red-50 text-red-600'
    : 'bg-gray-100 text-textSecondary';
  return <span className={`${cls} text-xs px-2.5 py-1 rounded-full font-medium`}>{children}</span>;
}

function JourneyMilestone({ icon, title, subtitle, children, isLast = false }: {
  icon: string; title: string; subtitle?: string; children?: React.ReactNode; isLast?: boolean;
}) {
  return (
    <div className="flex gap-3">
      <div className="flex flex-col items-center">
        <div className="w-9 h-9 rounded-full bg-surface border border-border flex items-center justify-center text-lg flex-shrink-0 shadow-sm">
          {icon}
        </div>
        {!isLast && <div className="w-px flex-1 bg-border mt-1 min-h-[12px]" />}
      </div>
      <div className="flex-1 pb-4">
        {subtitle && <p className="text-[10px] font-semibold text-textSecondary uppercase tracking-wider mb-0.5">{subtitle}</p>}
        <p className="text-sm font-bold text-textPrimary mb-1.5">{title}</p>
        {children && <div className="space-y-1.5">{children}</div>}
      </div>
    </div>
  );
}

function StatBar({ pct, positive = false }: { pct: number; positive?: boolean }) {
  return (
    <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
      <div
        className={`h-full rounded-full ${positive ? 'bg-emerald-400' : 'bg-primary'}`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

function CommunityJourneyCard({ restaurantId }: { restaurantId: string }) {
  const stats = getCommunityJourneyStats(restaurantId);
  if (!stats) return null;

  const top = <T extends { count: number }>(arr: T[]): T => arr.slice().sort((a, b) => b.count - a.count)[0];

  const topFind    = top(stats.findEase);
  const topOrder   = top(stats.orderRating);
  const topWait    = top(stats.waitDuration);
  const topReturn  = top(stats.wouldReturn);
  const topValue   = top(stats.valueRating);

  const milestones = [true, true, stats.topDishes.length > 0, true, stats.topTasteTags.length > 0, stats.topAmbienceTags.length > 0, true];
  const lastIdx = milestones.filter(Boolean).length - 1;
  let idx = -1;

  return (
    <Card className="p-4">
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="text-[10px] font-bold text-textSecondary uppercase tracking-widest mb-0.5">Komunitas</p>
          <h3 className="text-base font-bold text-textPrimary">Community Journey</h3>
        </div>
        <span className="text-xs text-textSecondary bg-gray-100 px-2.5 py-1 rounded-full font-medium">
          {stats.visitorCount} pengunjung
        </span>
      </div>

      {/* Find ease */}
      <JourneyMilestone icon="🗺️" subtitle="Kemudahan menemukan tempat" title="Menemukan Resto" isLast={++idx === lastIdx}>
        <div className="flex items-center gap-2 mb-1">
          <span className="text-sm font-semibold text-textPrimary">{topFind.label}</span>
          <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full font-bold">{topFind.pct}%</span>
        </div>
        <StatBar pct={topFind.pct} positive={topFind.key === 'easy'} />
      </JourneyMilestone>

      {/* Order */}
      <JourneyMilestone icon="🍽️" subtitle="Proses pemesanan" title="Memesan" isLast={++idx === lastIdx}>
        <div className="flex items-center gap-2 mb-1">
          <span className="text-sm font-semibold text-textPrimary">{topOrder.label}</span>
          <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full font-bold">{topOrder.pct}%</span>
        </div>
        <StatBar pct={topOrder.pct} positive={topOrder.key === 'easy'} />
        {stats.topOrderTags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-2">
            {stats.topOrderTags.slice(0, 3).map(t => <JourneyChip key={t}>{t}</JourneyChip>)}
          </div>
        )}
      </JourneyMilestone>

      {/* Top dishes */}
      {stats.topDishes.length > 0 && (
        <JourneyMilestone icon="🍜" subtitle="Hidangan yang dicoba" title="Menu Populer" isLast={++idx === lastIdx}>
          <div className="space-y-2">
            {stats.topDishes.slice(0, 3).map(({ name, count }) => (
              <div key={name} className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-textPrimary">{name}</span>
                <span className="text-[11px] text-textSecondary bg-gray-100 px-2 py-0.5 rounded-full">{count}× disebut</span>
              </div>
            ))}
          </div>
        </JourneyMilestone>
      )}

      {/* Wait */}
      <JourneyMilestone icon="⏱️" subtitle="Waktu tunggu pesanan" title="Waktu Tunggu" isLast={++idx === lastIdx}>
        <div className="flex items-center gap-2 mb-1">
          <span className="text-sm font-semibold text-textPrimary">{topWait.label}</span>
          <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full font-bold">{topWait.pct}%</span>
        </div>
        <StatBar pct={topWait.pct} positive={topWait.key === 'under-10'} />
      </JourneyMilestone>

      {/* Taste tags */}
      {stats.topTasteTags.length > 0 && (
        <JourneyMilestone icon="🍴" subtitle="Profil cita rasa" title="Karakter Rasa" isLast={++idx === lastIdx}>
          <div className="flex flex-wrap gap-1.5">
            {stats.topTasteTags.slice(0, 5).map(({ tag, count }) => (
              <span key={tag} className="text-xs bg-gray-100 text-textSecondary px-2.5 py-1 rounded-full font-medium">
                {TASTE_TAG_LABELS[tag] ?? tag} <span className="text-[10px] opacity-60">({count})</span>
              </span>
            ))}
          </div>
        </JourneyMilestone>
      )}

      {/* Ambience */}
      {stats.topAmbienceTags.length > 0 && (
        <JourneyMilestone icon="🏛️" subtitle="Suasana tempat" title="Suasana" isLast={++idx === lastIdx}>
          <div className="flex flex-wrap gap-1.5">
            {stats.topAmbienceTags.map(t => <JourneyChip key={t}>{t}</JourneyChip>)}
          </div>
        </JourneyMilestone>
      )}

      {/* Would return + value */}
      <JourneyMilestone icon="💳" subtitle="Mau balik lagi?" title="Worth It?" isLast={++idx === lastIdx}>
        <div className="flex items-center gap-2 mb-1">
          <span className="text-sm font-semibold text-emerald-700">{topReturn.label} ❤️</span>
          <span className="text-xs bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full font-bold">{topReturn.pct}%</span>
        </div>
        <StatBar pct={topReturn.pct} positive />
        <p className="text-xs text-textSecondary mt-1">{topValue.label} · {topValue.pct}%</p>
      </JourneyMilestone>
    </Card>
  );
}

export function RestaurantDetailScreen() {
  const { selectedRestaurant: r, navigate, startVisit, getJournalReviews, userLocation } = useApp();
  const [showAllReviews, setShowAllReviews] = useState(false);
  const [showMap, setShowMap] = useState(false);

  if (!r) {
    navigate('home');
    return null;
  }

  const publicReviews = getReviewsByRestaurant(r.id);
  const displayedReviews = showAllReviews ? publicReviews : publicReviews.slice(0, 3);

  const allUserReviews = getJournalReviews();
  const userReviewsForRestaurant = allUserReviews.filter(rv => rv.restaurantId === r.id && !rv.isDraft);
  const { canReview, nextDate } = reviewCooldown(allUserReviews, r.id);
  const communityStats = getCommunityJourneyStats(r.id);
  const ratings = computeRatings(userReviewsForRestaurant, communityStats, r.ratings);
  const journeyInsights = computeJourneyInsights(userReviewsForRestaurant, publicReviews);

  return (
    <>
    {showMap && (
      <MapModal
        restaurant={r}
        userLocation={userLocation}
        onClose={() => setShowMap(false)}
      />
    )}
    <div className="min-h-screen bg-bg pb-4">
      {/* Cover Image — taller, more immersive */}
      <div className="relative h-64">
        <img src={r.coverImage} alt={r.name} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-black/30" />
        <button
          onClick={() => navigate('home')}
          className="absolute top-12 left-4 w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-md active:scale-95"
        >
          <ArrowLeft className="w-5 h-5 text-textPrimary" />
        </button>
        {/* Distance chip */}
        <div className="absolute top-12 right-4 bg-black/50 backdrop-blur-sm text-white text-xs font-bold px-3 py-1.5 rounded-full flex items-center gap-1">
          <MapPin className="w-3 h-3" />
          {r.distance}
        </div>
        <div className="absolute bottom-5 left-4 right-4">
          <h1 className="text-[1.6rem] font-extrabold text-white mb-1.5 leading-tight">{r.name}</h1>
          <div className="flex items-center gap-2">
            <span className="bg-white/25 backdrop-blur-sm text-white text-xs font-semibold px-3 py-1 rounded-full">{r.cuisine}</span>
            <PriceLevel value={r.priceRange} className="[&_.material-icons-round]:text-white/90" />
            <div className="flex items-center gap-1 ml-auto bg-black/40 backdrop-blur-sm px-2.5 py-1 rounded-full">
              <Star className="w-3.5 h-3.5 text-mango fill-mango" />
              <span className="text-white text-xs font-bold">{r.rating}</span>
              <span className="text-white/60 text-xs">({r.reviewCount})</span>
            </div>
          </div>
        </div>
      </div>

      <div className="px-5 py-5 space-y-5">
        {/* Info Card */}
        <Card className="p-4">
          <div className="space-y-2 mb-3.5">
            <div className="flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5 text-textSecondary flex-shrink-0" />
              <span className="text-sm text-textSecondary">{r.address}</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-3.5 h-3.5 text-textSecondary flex-shrink-0" />
              <span className="text-sm text-textSecondary">{r.openHours}</span>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5 pt-3 border-t border-border/60">
            {r.tags.map(tag => (
              <span key={tag} className="text-xs bg-gray-100 text-textSecondary px-2.5 py-1 rounded-full font-medium">{tag}</span>
            ))}
          </div>
          <button
            onClick={() => setShowMap(true)}
            className="mt-3.5 flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-primary-soft text-primary text-sm font-semibold active:scale-[0.98] transition-transform"
          >
            <Navigation className="w-4 h-4" />
            Petunjuk Arah
          </button>
        </Card>

        {/* Rating Breakdown */}
        <Card className="p-4">
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-[10px] font-bold text-textSecondary uppercase tracking-widest mb-0.5">Rincian Rating</p>
              <h3 className="text-base font-bold text-textPrimary">Detail Penilaian</h3>
            </div>
            <span className="text-xs text-textSecondary bg-gray-100 px-2.5 py-1 rounded-full font-medium">
              {ratings.totalCount} ulasan
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <VerdictCard emoji="🍽️" label="Makanan"   rating={ratings.food}     />
            <VerdictCard emoji="🤝" label="Pelayanan" rating={ratings.service}  />
            <VerdictCard emoji="🌿" label="Suasana"   rating={ratings.ambience} />
            <VerdictCard emoji="💰" label="Harga"     rating={ratings.value}    />
          </div>
        </Card>

        {/* Journey Insights — only shown when user has published reviews for this restaurant */}
        {journeyInsights && (() => {
          const milestones = [
            journeyInsights.findEase,
            journeyInsights.orderRating,
            journeyInsights.myDishes.length > 0,
            journeyInsights.duration,
            journeyInsights.topTasteTags.length > 0,
            journeyInsights.ambienceTags.length > 0,
            journeyInsights.wouldReturn,
          ].filter(Boolean);
          const lastIdx = milestones.length - 1;
          let idx = -1;

          return (
            <Card className="p-4">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-[10px] font-bold text-textSecondary uppercase tracking-widest mb-0.5">Perjalananku</p>
                  <h3 className="text-base font-bold text-textPrimary">My Journey</h3>
                </div>
                <span className="text-xs text-textSecondary bg-gray-100 px-2.5 py-1 rounded-full font-medium">
                  {journeyInsights.count}× kunjungan
                </span>
              </div>

              {journeyInsights.findEase && (
                <JourneyMilestone
                  icon="🗺️"
                  subtitle="Kemudahan menemukan tempat"
                  title={FIND_EASE_LABELS[journeyInsights.findEase]}
                  isLast={++idx === lastIdx}
                />
              )}

              {journeyInsights.orderRating && (
                <JourneyMilestone
                  icon="🍽️"
                  subtitle="Proses pemesanan"
                  title={ORDER_RATING_LABELS[journeyInsights.orderRating]}
                  isLast={++idx === lastIdx}
                >
                  {journeyInsights.orderTags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {journeyInsights.orderTags.map(t => <JourneyChip key={t}>{t}</JourneyChip>)}
                    </div>
                  )}
                </JourneyMilestone>
              )}

              {journeyInsights.myDishes.length > 0 && (
                <JourneyMilestone icon="🍜" subtitle="Hidangan yang dipesan" title="Menu yang Dicoba" isLast={++idx === lastIdx}>
                  <div className="flex flex-wrap gap-1.5">
                    {journeyInsights.myDishes.map(d => (
                      <span key={d} className="bg-primary/10 text-primary text-xs px-2.5 py-1 rounded-full font-semibold">{d}</span>
                    ))}
                  </div>
                </JourneyMilestone>
              )}

              {journeyInsights.duration && (
                <JourneyMilestone
                  icon="⏱️"
                  subtitle="Waktu tunggu pesanan"
                  title={DURATION_LABELS[journeyInsights.duration]}
                  isLast={++idx === lastIdx}
                />
              )}

              {journeyInsights.topTasteTags.length > 0 && (
                <JourneyMilestone
                  icon="🍴"
                  subtitle="Profil cita rasa"
                  title="Karakter Rasa"
                  isLast={++idx === lastIdx}
                >
                  <div className="flex flex-wrap gap-1.5">
                    {journeyInsights.topTasteTags.map(t => (
                      <JourneyChip key={t}>{TASTE_TAG_LABELS[t] ?? t.replace('-', ' ')}</JourneyChip>
                    ))}
                  </div>
                </JourneyMilestone>
              )}

              {journeyInsights.ambienceTags.length > 0 && (
                <JourneyMilestone
                  icon="🏛️"
                  subtitle="Suasana tempat"
                  title="Suasana"
                  isLast={++idx === lastIdx}
                >
                  <div className="flex flex-wrap gap-1.5">
                    {journeyInsights.ambienceTags.map(t => <JourneyChip key={t}>{t}</JourneyChip>)}
                  </div>
                </JourneyMilestone>
              )}

              {journeyInsights.wouldReturn && (
                <JourneyMilestone
                  icon="💳"
                  subtitle="Mau balik lagi?"
                  title={RETURN_LABELS_SHORT[journeyInsights.wouldReturn]}
                  isLast={++idx === lastIdx}
                >
                  {journeyInsights.valueRating && (
                    <p className="text-xs text-textSecondary">
                      {({ 'worth-it': 'Banget worth it! 🤩', 'good-value': 'Lumayan sepadan 👍', expensive: 'Agak mahal 😬', 'not-worth': 'Kurang worth it 😔' } as Record<string, string>)[journeyInsights.valueRating]}
                    </p>
                  )}
                </JourneyMilestone>
              )}
            </Card>
          );
        })()}

        {/* Community Journey */}
        <CommunityJourneyCard restaurantId={r.id} />

        {/* Highlights */}
        <div>
          <div className="mb-3">
            <p className="text-[10px] font-bold text-textSecondary uppercase tracking-widest mb-0.5">Yang bikin jatuh cinta</p>
            <h3 className="text-base font-bold text-textPrimary">Keunggulan ({r.highlights.length})</h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {r.highlights.map(h => (
              <span key={h} className="flex items-center gap-1.5 text-xs bg-primary-soft text-primary px-3 py-1.5 rounded-full font-semibold">
                ✦ {h}
              </span>
            ))}
          </div>
        </div>

        {/* Reviews */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-[10px] font-bold text-textSecondary uppercase tracking-widest mb-0.5">Komunitas</p>
              <h3 className="text-base font-bold text-textPrimary flex items-center gap-1.5">
                <MessageSquare className="w-4 h-4 text-primary" />
                Ulasan ({publicReviews.length})
              </h3>
            </div>
            {publicReviews.length > 0 && publicReviews.length < 5 && (
              <span className="text-xs bg-primary-soft text-primary font-semibold px-2.5 py-1 rounded-full">
                Baru {publicReviews.length} reviewer · Jadilah ke-{publicReviews.length + 1}!
              </span>
            )}
            {publicReviews.length >= 5 && (
              <span className="text-xs text-textSecondary">
                {publicReviews.length} orang sudah review di sini
              </span>
            )}
          </div>

          {publicReviews.length === 0 && (
            <div className="bg-primary-soft border border-primary/20 rounded-2xl p-6 flex flex-col items-center text-center gap-3 mb-3">
              <span className="text-3xl">✍️</span>
              <div>
                <p className="text-sm font-bold text-primary">Jadilah reviewer pertama!</p>
                <p className="text-xs text-textSecondary mt-1">Belum ada yang review di sini. Review kamu akan jadi referensi pertama untuk komunitas.</p>
              </div>
            </div>
          )}

          <div className="space-y-3">
            {displayedReviews.map(rev => (
              <Card key={rev.id} className="p-4">
                <div className="flex items-start gap-3">
                  <img src={rev.userAvatar} alt={rev.userName} className="w-9 h-9 rounded-full object-cover ring-1 ring-border" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-textPrimary">{rev.userName}</span>
                      <VerifiedBadge status={rev.verificationStatus} />
                    </div>
                    <div className="flex items-center gap-2 mt-0.5">
                      <RatingStars rating={rev.overallRating} />
                      {rev.reaction && <span className="text-base">{REACTIONS[rev.reaction]}</span>}
                    </div>
                    {rev.tasteTags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-1.5">
                        {rev.tasteTags.map(t => (
                          <span key={t} className="text-xs bg-gray-100 text-textSecondary px-2 py-0.5 rounded-full capitalize">
                            {TASTE_TAG_LABELS[t] ?? t.replace('-', ' ')}
                          </span>
                        ))}
                      </div>
                    )}
                    <p className="text-xs text-textSecondary mt-1.5 leading-relaxed line-clamp-3">{rev.note}</p>
                    {rev.photos[0] && (
                      <img src={rev.photos[0]} alt="" className="mt-2 w-full h-20 object-cover rounded-xl" />
                    )}
                    <p className="text-xs text-textSecondary/50 mt-2">{new Date(rev.visitDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
          {publicReviews.length > 3 && (
            <button
              onClick={() => setShowAllReviews(!showAllReviews)}
              className="w-full mt-3 py-3 text-sm text-primary font-semibold flex items-center justify-center gap-1.5 hover:bg-primary-soft rounded-2xl transition"
            >
              {showAllReviews ? 'Sembunyikan' : `Lihat semua ${publicReviews.length} ulasan`}
              <ChevronRight className={`w-4 h-4 transition-transform ${showAllReviews ? 'rotate-90' : ''}`} />
            </button>
          )}
        </div>
      </div>

      {/* Sticky CTA */}
      <div className="sticky bottom-0 z-30 bg-surface/95 backdrop-blur-md border-t border-border/60 px-5 py-4 pb-safe">
        {canReview ? (
          <Button size="lg" fullWidth onClick={() => startVisit(r)} className="gap-2 shadow-feature">
            <Zap className="w-5 h-5" />
            Review di {r.name} Sekarang!
          </Button>
        ) : (
          <div className="w-full flex flex-col items-center gap-1 py-2.5 px-4 bg-gray-100 border border-border rounded-2xl">
            <span className="text-sm font-semibold text-textSecondary">Sudah review minggu ini</span>
            <span className="text-xs text-textTertiary">
              Bisa review lagi pada{' '}
              <span className="font-semibold text-textSecondary">
                {nextDate!.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' })}
              </span>
            </span>
          </div>
        )}
      </div>
    </div>
    </>
  );
}
