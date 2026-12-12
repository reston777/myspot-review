import { useState, useMemo, useEffect, useRef } from 'react';
import { Search, MapPin, Star, ChevronRight, CheckCircle2, Navigation, Loader2 } from 'lucide-react';
import { clsx } from 'clsx';
import { useApp } from '../store/AppContext';
import { RESTAURANTS } from '../data/restaurants';
import { PUBLIC_REVIEWS } from '../data/reviews';
import { Card, Badge, RatingStars, VerifiedBadge } from '../components/ui';

const REACTIONS: Record<string, string> = {
  amazing: '🤩', yummy: '😋', good: '🙂', okay: '😐'
};

const CITIES = ['Semua', 'Jakarta', 'Bandung'] as const;
type City = typeof CITIES[number];

function haversineDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371000;
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δφ = ((lat2 - lat1) * Math.PI) / 180;
  const Δλ = ((lon2 - lon1) * Math.PI) / 180;
  const a = Math.sin(Δφ / 2) ** 2 + Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function formatDistance(meters: number): string {
  return meters < 1000 ? `${Math.round(meters)} m` : `${(meters / 1000).toFixed(1)} km`;
}

export function HomeScreen() {
  const { navigate, user, getJournalReviews, userLocation, locationStatus, requestUserLocation } = useApp();
  const [search, setSearch] = useState('');
  const CITY_CENTERS: Record<string, { lat: number; lng: number }> = {
    Jakarta: { lat: -6.2088, lng: 106.8456 },
    Bandung: { lat: -6.9175, lng: 107.6191 },
  };

  const [city, setCity] = useState<City>('Jakarta');
  const [cityAutoSet, setCityAutoSet] = useState(false);
  const [showAll, setShowAll] = useState(false);

  const locationActive = locationStatus === 'granted' && userLocation !== null;

  // Auto-select city based on GPS
  useEffect(() => {
    if (!locationActive || !userLocation || cityAutoSet) return;
    const nearest = Object.entries(CITY_CENTERS).reduce<{ name: string; dist: number }>(
      (best, [name, center]) => {
        const d = haversineDistance(userLocation.lat, userLocation.lng, center.lat, center.lng);
        return d < best.dist ? { name, dist: d } : best;
      },
      { name: 'Jakarta', dist: Infinity }
    );
    if (nearest.name === 'Bandung' || nearest.name === 'Jakarta') {
      setCity(nearest.name as City);
    }
    setCityAutoSet(true);
  }, [locationActive, userLocation, cityAutoSet]);

  const [headerVisible, setHeaderVisible] = useState(true);
  const lastScrollY = useRef(0);
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      if (y < 10) setHeaderVisible(true);
      else if (y < lastScrollY.current - 4) setHeaderVisible(true);
      else if (y > lastScrollY.current + 4) setHeaderVisible(false);
      lastScrollY.current = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const reviewedIds = new Set(
    getJournalReviews()
      .filter(rv => !rv.isDraft)
      .map(rv => rv.restaurantId)
  );

  // Real distance map when location is active
  const distanceMap = useMemo(() => {
    if (!locationActive || !userLocation) return null;
    const map = new Map<string, number>();
    for (const r of RESTAURANTS) {
      map.set(r.id, haversineDistance(userLocation.lat, userLocation.lng, r.lat, r.lng));
    }
    return map;
  }, [locationActive, userLocation]);

  const byCity = city === 'Semua'
    ? RESTAURANTS
    : RESTAURANTS.filter(r => !r.city || r.city === city);

  const filtered = search
    ? byCity.filter(r =>
        r.name.toLowerCase().includes(search.toLowerCase()) ||
        r.cuisine.toLowerCase().includes(search.toLowerCase())
      )
    : byCity;

  // Sort by real distance when location active
  const sorted = useMemo(() => {
    if (!distanceMap) return filtered;
    return [...filtered].sort((a, b) => (distanceMap.get(a.id) ?? Infinity) - (distanceMap.get(b.id) ?? Infinity));
  }, [filtered, distanceMap]);

  const LIMIT = 20;
  const displayed = showAll ? sorted : sorted.slice(0, LIMIT);

  const recentReviews = PUBLIC_REVIEWS.slice(0, 4);

  // Sentiment score per restaurant
  const sentimentMap = useMemo(() => {
    const scores = new Map<string, number>();
    for (const rv of PUBLIC_REVIEWS) {
      const base = rv.reaction === 'amazing' ? 3 : rv.reaction === 'yummy' ? 2 : rv.reaction === 'good' ? 1 : 0;
      const returnBonus = rv.experience?.wouldReturn ? 2 : 0;
      const ratingBonus = rv.overallRating >= 4.5 ? 2 : rv.overallRating >= 4 ? 1 : 0;
      scores.set(rv.restaurantId, (scores.get(rv.restaurantId) ?? 0) + base + returnBonus + ratingBonus);
    }
    return scores;
  }, []);

  // Top recommended: unreviewed, sorted by sentiment + proximity
  // Filter ketat per kota — seed resto tanpa city field = Jakarta
  const recommendedPool = city === 'Semua'
    ? RESTAURANTS
    : RESTAURANTS.filter(r => r.city === city || (!r.city && city === 'Jakarta'));

  const recommended = useMemo(() => {
    return [...recommendedPool]
      .filter(r => !reviewedIds.has(r.id))
      .sort((a, b) => {
        // Featured restaurants always first
        if (a.featured && !b.featured) return -1;
        if (!a.featured && b.featured) return 1;
        const scoreA = sentimentMap.get(a.id) ?? 0;
        const scoreB = sentimentMap.get(b.id) ?? 0;
        const distA = distanceMap?.get(a.id) ?? 99999;
        const distB = distanceMap?.get(b.id) ?? 99999;
        // Weighted: 60% sentiment, 40% proximity (normalized to 5km)
        const proxA = Math.max(0, 1 - distA / 5000) * 10;
        const proxB = Math.max(0, 1 - distB / 5000) * 10;
        return (scoreB * 0.6 + proxB * 0.4) - (scoreA * 0.6 + proxA * 0.4);
      })
      .slice(0, 8);
  }, [recommendedPool, reviewedIds, sentimentMap, distanceMap]);

  return (
    <div className="min-h-screen bg-bg pb-20">
      {/* Header */}
      <div className={`bg-surface/95 backdrop-blur-md px-5 pt-5 pb-4 sticky top-0 z-20 border-b border-border/60 transition-transform duration-300 ${headerVisible ? 'translate-y-0' : '-translate-y-full'}`}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="flex items-center gap-1.5 mb-0.5">
              <span className="text-2xl font-extrabold tracking-tight text-primary">bite-to-rate</span>
            </div>
            <p className="text-xs text-textSecondary font-medium">by myspot.id</p>
          </div>
          <div className="flex items-center gap-2.5">
            {/* Location indicator */}
            <button
              onClick={locationActive ? undefined : requestUserLocation}
              className={clsx(
                'flex items-center gap-1.5 h-9 px-3 rounded-full text-xs font-semibold transition-all',
                locationStatus === 'requesting'
                  ? 'bg-primary-soft text-primary'
                  : locationActive
                  ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                  : locationStatus === 'denied'
                  ? 'bg-red-50 text-red-500 ring-1 ring-red-200'
                  : 'bg-gray-100 text-textSecondary'
              )}
              title={
                locationActive ? 'Lokasi aktif' :
                locationStatus === 'denied' ? 'Izin lokasi ditolak' :
                locationStatus === 'requesting' ? 'Mengecek lokasi...' :
                'Aktifkan lokasi'
              }
            >
              {locationStatus === 'requesting'
                ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
                : <Navigation className={clsx('w-3.5 h-3.5', locationActive ? 'fill-emerald-600' : '')} />
              }
              <span className="hidden sm:inline">
                {locationActive ? 'Lokasi aktif' : locationStatus === 'denied' ? 'Ditolak' : 'Lokasi'}
              </span>
            </button>
            <button
              onClick={() => navigate('profile')}
              className="w-10 h-10 rounded-full overflow-hidden ring-2 ring-primary ring-offset-1"
            >
              <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
            </button>
          </div>
        </div>
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-textSecondary" />
          <input
            type="text"
            value={search}
            onChange={e => { setSearch(e.target.value); setShowAll(false); }}
            placeholder="Cari restoran, masakan..."
            className="w-full pl-11 pr-4 py-3.5 bg-gray-50 border border-border rounded-2xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary/60 focus:bg-white transition-all"
          />
        </div>
        {/* City filter */}
        <div className="flex gap-2 mt-3">
          {CITIES.map(c => (
            <button
              key={c}
              onClick={() => { setCity(c); setShowAll(false); }}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
                city === c
                  ? 'bg-primary text-white shadow-sm'
                  : 'bg-gray-100 text-textSecondary hover:bg-gray-200'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="px-5 pt-5 pb-4 space-y-7">
        {/* Recommended Carousel */}
        {!search && recommended.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="text-[10px] font-bold text-primary uppercase tracking-widest mb-0.5">Rekomendasi Untukmu</p>
                <h2 className="text-xl font-bold text-textPrimary leading-none">Wajib Dicoba! 🔥</h2>
              </div>
              <span className="text-[10px] text-textSecondary font-medium">Berdasarkan sentimen komunitas</span>
            </div>
            <div
              className="overflow-x-auto pb-2 -mx-5"
              style={{ scrollbarWidth: 'none' }}
            >
              <div className="flex gap-3" style={{ paddingLeft: '20px', paddingRight: '16px' }}>
              {recommended.map(r => {

                const score = sentimentMap.get(r.id) ?? 0;
                const dist = distanceMap?.get(r.id);
                const label = score >= 10 ? '🔥 Trending' : score >= 5 ? '⭐ Highly Rated' : dist && dist < 1000 ? '📍 Terdekat' : '✨ Populer';
                return (
                  <div
                    key={r.id}
                    onClick={() => navigate('restaurant-detail', r)}
                    className="flex-shrink-0 w-44 rounded-2xl overflow-hidden relative cursor-pointer active:scale-95 transition-transform shadow-card"
                    style={{ height: '220px' }}
                  >
                    <img src={r.image} alt={r.name} className="absolute inset-0 w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                    {/* Top label */}
                    <div className="absolute top-2.5 left-2.5">
                      <span className="text-[10px] font-bold bg-black/50 backdrop-blur-sm text-white px-2 py-0.5 rounded-full">
                        {label}
                      </span>
                    </div>
                    {/* Bottom info */}
                    <div className="absolute bottom-0 left-0 right-0 p-3">
                      <p className="text-white font-bold text-sm leading-tight mb-0.5 line-clamp-1">{r.name}</p>
                      <p className="text-white/70 text-[11px] mb-2">{r.cuisine} · {dist ? formatDistance(dist) : r.distance}</p>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1">
                          <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
                          <span className="text-white text-[11px] font-semibold">{r.rating}</span>
                        </div>
                        <button
                          onClick={e => { e.stopPropagation(); navigate('restaurant-detail', r); }}
                          className="text-[10px] font-bold bg-white text-primary px-2.5 py-1 rounded-full active:scale-95"
                        >
                          Review!
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
              </div>
            </div>
          </div>
        )}

        {/* Nearby Restaurants */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-[10px] font-bold text-primary uppercase tracking-widest mb-0.5">
                {search ? 'Hasil Pencarian' : 'Jelajahi'}
              </p>
              <h2 className="text-xl font-bold text-textPrimary leading-none">
                {search ? `"${search}"` : locationActive ? 'Terdekat dari Lokasiku' : 'Restoran Terdekat'}
              </h2>
            </div>
            {!search && !showAll && filtered.length > LIMIT && (
              <button
                onClick={() => setShowAll(true)}
                className="text-xs text-primary font-semibold flex items-center gap-0.5 bg-primary-soft px-3 py-1.5 rounded-full"
              >
                Lihat semua <ChevronRight className="w-3 h-3" />
              </button>
            )}
          </div>
          <div className="space-y-3">
            {displayed.map((r, i) => (
              <Card key={r.id} hover onClick={() => navigate('restaurant-detail', r)} className="overflow-hidden stagger-item" style={{ animationDelay: `${i * 55}ms` }}>
                <div className="flex gap-3.5 p-3.5">
                  <div className="relative flex-shrink-0">
                    <img
                      src={r.image}
                      alt={r.name}
                      className="w-[76px] h-[76px] rounded-xl object-cover"
                    />
                    {reviewedIds.has(r.id) && (
                      <div className="absolute -top-1.5 -right-1.5 bg-mint text-white text-[9px] font-bold w-5 h-5 rounded-full flex items-center justify-center shadow-sm ring-2 ring-surface">
                        <CheckCircle2 className="w-3 h-3" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0 py-0.5">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <h3 className="font-bold text-[0.9rem] text-textPrimary truncate leading-snug">{r.name}</h3>
                      {reviewedIds.has(r.id) && (
                        <span className="text-[10px] font-semibold text-emerald-600 flex items-center gap-0.5 flex-shrink-0">
                          <CheckCircle2 className="w-3 h-3" /> Sudah Review
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 mt-1">
                      <Badge variant="cuisine">{r.cuisine}</Badge>
                      <span className="text-xs text-textSecondary font-medium">{r.priceRange}</span>
                    </div>
                    <div className="flex items-center gap-1.5 mt-1.5">
                      <RatingStars rating={r.rating} />
                      <span className="text-xs font-bold text-textPrimary">{r.rating}</span>
                      <span className="text-xs text-textSecondary">({r.reviewCount})</span>
                    </div>
                    <div className="flex items-center gap-1 mt-1.5">
                      <MapPin className="w-3 h-3 text-textSecondary flex-shrink-0" />
                      <span className="text-xs text-textSecondary truncate">
                        {distanceMap ? formatDistance(distanceMap.get(r.id) ?? 0) : r.distance} · {r.address.split(',')[0]}
                      </span>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
            {filtered.length === 0 && (
              <div className="text-center py-10 text-textSecondary text-sm">
                <span className="text-3xl block mb-3">🔍</span>
                Restoran "{search}" tidak ditemukan
              </div>
            )}
            {!showAll && filtered.length > LIMIT && (
              <button
                onClick={() => setShowAll(true)}
                className="w-full py-3 text-sm font-semibold text-primary bg-primary-soft rounded-2xl active:scale-[0.98] transition-transform"
              >
                Lihat semua {filtered.length} restoran di {city} →
              </button>
            )}
          </div>
        </section>

        {/* Popular This Week */}
        {!search && (
          <section>
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-[10px] font-bold text-coral uppercase tracking-widest mb-0.5">Lagi Hits</p>
                <h2 className="text-xl font-bold text-textPrimary leading-none">Populer Minggu Ini</h2>
              </div>
            </div>
            <div className="flex gap-3 overflow-x-auto scrollbar-hide -mx-5 px-5 pb-1">
              {RESTAURANTS.sort((a,b) => b.reviewCount - a.reviewCount).slice(0, 4).map(r => (
                <div
                  key={r.id}
                  onClick={() => navigate('restaurant-detail', r)}
                  className="flex-shrink-0 w-44 bg-surface rounded-2xl shadow-card border border-border/40 overflow-hidden cursor-pointer active:scale-[0.98] transition-transform"
                >
                  <div className="relative">
                    <img src={r.image} alt={r.name} className="w-full h-[110px] object-cover" />
                    <div className="absolute bottom-2 right-2 bg-black/60 backdrop-blur-sm text-white px-2 py-0.5 rounded-full flex items-center gap-1">
                      <Star className="w-2.5 h-2.5 text-mango fill-mango" />
                      <span className="text-[10px] font-bold">{r.rating}</span>
                    </div>
                    {reviewedIds.has(r.id) && (
                      <div className="absolute top-2 left-2 bg-mint/90 backdrop-blur-sm text-white text-[9px] font-bold px-2 py-0.5 rounded-full flex items-center gap-0.5">
                        <CheckCircle2 className="w-2.5 h-2.5" /> Sudah Review
                      </div>
                    )}
                  </div>
                  <div className="p-3">
                    <h3 className="font-bold text-xs text-textPrimary truncate leading-snug">{r.name}</h3>
                    <p className="text-[10px] text-textSecondary mt-0.5">{r.cuisine} · {r.priceRange}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Recent Community Reviews */}
        {!search && (
          <section className="pb-2">
            <div className="mb-4">
              <p className="text-[10px] font-bold text-sky uppercase tracking-widest mb-0.5">Komunitas</p>
              <h2 className="text-xl font-bold text-textPrimary leading-none">Kata Teman-teman</h2>
            </div>
            <div className="space-y-3">
              {recentReviews.map(review => {
                const restaurant = RESTAURANTS.find(r => r.id === review.restaurantId);
                return (
                  <Card key={review.id} hover onClick={() => navigate('restaurant-detail', restaurant)} className="p-4">
                    <div className="flex items-start gap-3">
                      <img src={review.userAvatar} alt={review.userName} className="w-9 h-9 rounded-full object-cover flex-shrink-0 ring-1 ring-border" />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-bold text-textPrimary">{review.userName}</span>
                          <VerifiedBadge status={review.verificationStatus} />
                        </div>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span className="text-xs text-textSecondary font-medium">{restaurant?.name}</span>
                          {review.reaction && <span className="text-sm">{REACTIONS[review.reaction]}</span>}
                        </div>
                        <p className="text-xs text-textSecondary mt-1.5 leading-relaxed line-clamp-2">{review.note}</p>
                        {review.photos[0] && (
                          <img src={review.photos[0]} alt="" className="mt-2.5 w-full h-24 object-cover rounded-xl" />
                        )}
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
