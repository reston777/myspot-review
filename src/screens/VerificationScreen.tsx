import React, { useState } from 'react';
import { ArrowLeft, MapPin, CheckCircle2, XCircle, AlertCircle, Zap, BookOpen, Loader2, Navigation } from 'lucide-react';
import { clsx } from 'clsx';
import { useApp } from '../store/AppContext';
import { Button, Card } from '../components/ui';

const GEOFENCE_RADIUS = 300; // meters

function haversineDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371000;
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δφ = ((lat2 - lat1) * Math.PI) / 180;
  const Δλ = ((lon2 - lon1) * Math.PI) / 180;
  const a = Math.sin(Δφ / 2) ** 2 + Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

type GPSStatus = 'idle' | 'checking' | 'pass' | 'fail' | 'denied' | 'unavailable';

export function VerificationScreen() {
  const { selectedRestaurant: r, navigate, setVerificationStatus, addToast } = useApp();
  const [gpsStatus, setGpsStatus] = useState<GPSStatus>('idle');
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number; accuracy: number } | null>(null);
  const [distance, setDistance] = useState<number | null>(null);
  const [sessionStarted, setSessionStarted] = useState(false);

  if (!r) return null;

  const handleCheckGPS = () => {
    if (!navigator.geolocation) {
      setGpsStatus('unavailable');
      return;
    }
    setGpsStatus('checking');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude, accuracy } = pos.coords;
        const dist = haversineDistance(latitude, longitude, r.lat, r.lng);
        setUserCoords({ lat: latitude, lng: longitude, accuracy });
        setDistance(dist);
        setGpsStatus(dist <= GEOFENCE_RADIUS ? 'pass' : 'fail');
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) setGpsStatus('denied');
        else setGpsStatus('unavailable');
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  const handleStartSession = () => {
    setSessionStarted(true);
    setVerificationStatus(true, true);
    setTimeout(() => navigate('arrive'), 1200);
  };

  const handleJournalMode = () => {
    setVerificationStatus(false, false);
    addToast('Disimpan sebagai jurnal pribadi', 'info');
    navigate('arrive');
  };

  const formatDistance = (m: number) =>
    m >= 1000 ? `${(m / 1000).toFixed(1)} km` : `${Math.round(m)} m`;

  return (
    <div className="min-h-screen bg-bg pb-24">
      {/* Header */}
      <div className="bg-surface/95 backdrop-blur-md px-5 pt-14 pb-4 border-b border-border/60 sticky top-0 z-20">
        <button onClick={() => navigate('restaurant-detail')} className="mb-4 flex items-center gap-1.5 text-sm text-textSecondary font-medium">
          <ArrowLeft className="w-4 h-4" /> Kembali
        </button>
        <h1 className="text-xl font-extrabold text-textPrimary leading-tight">Verifikasi Kunjunganmu</h1>
        <p className="text-sm text-textSecondary mt-0.5 font-medium">{r.name}</p>

        {/* Step indicators */}
        <div className="flex items-center gap-2 mt-4">
          <div className={clsx(
            'flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-full',
            gpsStatus === 'pass' ? 'bg-mint/20 text-emerald-700' : 'bg-primary text-white'
          )}>
            <MapPin className="w-3 h-3" /> GPS
          </div>
          <div className="flex-1 h-px bg-border" />
          <div className={clsx(
            'flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-full',
            gpsStatus === 'pass' ? 'bg-primary text-white' : 'bg-gray-100 text-textSecondary'
          )}>
            <Zap className="w-3 h-3" /> Session
          </div>
        </div>
      </div>

      <div className="px-5 py-5 space-y-4">
        {gpsStatus !== 'pass' ? (
          /* GPS Step */
          <div className="space-y-4 animate-fade-in">
            <Card className="p-4">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 bg-primary-soft rounded-full flex items-center justify-center">
                  <MapPin className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold">GPS & Geofencing</h3>
                  <p className="text-xs text-textSecondary">Konfirmasi kamu ada di sini</p>
                </div>
              </div>

              {/* Restaurant coords */}
              <div className="bg-gray-50 rounded-xl p-3 mb-4 font-mono text-xs space-y-1 text-textSecondary">
                <div className="flex justify-between">
                  <span>Koordinat restoran</span>
                  <span className="text-textPrimary">{r.lat.toFixed(4)}, {r.lng.toFixed(4)}</span>
                </div>
                {userCoords && (
                  <>
                    <div className="flex justify-between">
                      <span>Koordinat kamu</span>
                      <span className="text-textPrimary">{userCoords.lat.toFixed(4)}, {userCoords.lng.toFixed(4)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Jarak</span>
                      <span className={clsx(
                        gpsStatus === 'pass' ? 'text-emerald-600' : 'text-red-500'
                      )}>
                        {distance !== null ? formatDistance(distance) : '—'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Akurasi GPS</span>
                      <span className={userCoords.accuracy <= 50 ? 'text-emerald-600' : userCoords.accuracy <= 100 ? 'text-orange-500' : 'text-red-500'}>
                        ±{Math.round(userCoords.accuracy)}m
                      </span>
                    </div>
                  </>
                )}
                <div className="flex justify-between">
                  <span>Radius geofence</span>
                  <span>{GEOFENCE_RADIUS}m</span>
                </div>
              </div>

              {/* Result message */}
              {(gpsStatus === 'fail' || gpsStatus === 'denied' || gpsStatus === 'unavailable') && (
                <div className="flex items-start gap-2 p-3 rounded-xl bg-red-50 text-red-700 mb-4 animate-fade-in">
                  <XCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold">
                      {gpsStatus === 'fail' ? 'Di luar area restoran' :
                       gpsStatus === 'denied' ? 'Izin lokasi ditolak' :
                       'GPS tidak tersedia'}
                    </p>
                    <p className="text-xs opacity-80 mt-0.5">
                      {gpsStatus === 'fail'
                        ? `Kamu ${distance !== null ? formatDistance(distance) : '—'} dari ${r.name}. Pastikan kamu sudah sampai ya.`
                        : gpsStatus === 'denied'
                        ? 'Aktifkan izin lokasi di pengaturan browser, lalu coba lagi.'
                        : 'GPS tidak bisa digunakan di perangkat ini.'}
                    </p>
                  </div>
                </div>
              )}

              <div className="flex flex-col gap-2">
                <Button
                  fullWidth
                  onClick={handleCheckGPS}
                  disabled={gpsStatus === 'checking'}
                  variant={gpsStatus === 'fail' || gpsStatus === 'denied' || gpsStatus === 'unavailable' ? 'secondary' : 'primary'}
                >
                  {gpsStatus === 'checking' ? (
                    <span className="flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Mengecek lokasi...
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <Navigation className="w-4 h-4" />
                      {gpsStatus === 'idle' ? 'Cek Lokasiku' : 'Cek Ulang Lokasi'}
                    </span>
                  )}
                </Button>

                {(gpsStatus === 'fail' || gpsStatus === 'denied' || gpsStatus === 'unavailable') && (
                  <>
                    <p className="text-xs text-textSecondary text-center">Tidak bisa verifikasi lokasi?</p>
                    <Button fullWidth variant="secondary" onClick={handleJournalMode}>
                      <BookOpen className="w-4 h-4 mr-1.5" />
                      Simpan sebagai Jurnal Pribadi
                    </Button>
                  </>
                )}
              </div>
            </Card>

            {gpsStatus === 'idle' && (
              <div className="flex items-start gap-2 bg-sky/10 border border-sky/30 rounded-xl p-3">
                <AlertCircle className="w-4 h-4 text-sky-600 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-sky-800">
                  Browser akan meminta izin akses lokasi. Pastikan kamu sudah di dalam atau dekat {r.name}.
                </p>
              </div>
            )}
          </div>
        ) : (
          /* Session Step — GPS passed */
          <div className="space-y-4 animate-fade-in">
            <Card className="p-5">
              <div className="text-center mb-5">
                <div className="w-16 h-16 bg-mint/15 rounded-full flex items-center justify-center mx-auto mb-3">
                  <CheckCircle2 className="w-9 h-9 text-mint" />
                </div>
                <h3 className="text-base font-bold text-textPrimary">Kunjungan Terverifikasi! 🎉</h3>
                <p className="text-sm text-textSecondary mt-1">Lokasi GPS kamu sudah dikonfirmasi.</p>
              </div>

              <div className="bg-gray-50 rounded-xl p-4 mb-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-textSecondary">Restoran</span>
                  <span className="text-xs font-semibold">{r.name}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-textSecondary">Kunjungan dimulai</span>
                  <span className="text-xs font-semibold">
                    {new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-textSecondary">Jarak terukur</span>
                  <span className="text-xs font-semibold text-emerald-600">
                    {distance !== null ? formatDistance(distance) : '—'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-textSecondary">Status GPS</span>
                  <span className="flex items-center gap-1 text-xs font-semibold text-emerald-600">
                    <CheckCircle2 className="w-3 h-3" /> Lulus
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-textSecondary">Badge review</span>
                  <span className="flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-mint/15 px-2 py-0.5 rounded-full">
                    ✓ Kunjungan Terverifikasi
                  </span>
                </div>
              </div>

              {sessionStarted ? (
                <div className="flex items-center justify-center gap-2 py-3 text-primary">
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span className="text-sm font-medium">Memulai perjalanan kuliner...</span>
                </div>
              ) : (
                <Button fullWidth size="lg" onClick={handleStartSession} className="gap-2">
                  <Zap className="w-5 h-5" />
                  Yuk, Mulai Perjalanan! 🚀
                </Button>
              )}
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
