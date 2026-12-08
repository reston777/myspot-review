import React, { useState } from 'react';
import { ArrowLeft, MapPin, QrCode, CheckCircle2, XCircle, AlertCircle, Zap, BookOpen, Loader2 } from 'lucide-react';
import { clsx } from 'clsx';
import { useApp } from '../store/AppContext';
import { Button, Card } from '../components/ui';

type GPSScenario = 'nearby' | 'far' | 'poor';
type QRScenario = 'valid' | 'expired' | 'invalid';
type Step = 'gps' | 'qr' | 'session';

export function VerificationScreen() {
  const { selectedRestaurant: r, navigate, setVerificationStatus, addToast } = useApp();
  const [step, setStep] = useState<Step>('gps');
  const [gpsScenario, setGpsScenario] = useState<GPSScenario>('nearby');
  const [qrScenario, setQrScenario] = useState<QRScenario>('valid');
  const [gpsChecking, setGpsChecking] = useState(false);
  const [gpsResult, setGpsResult] = useState<null | 'pass' | 'fail' | 'poor'>(null);
  const [qrScanning, setQrScanning] = useState(false);
  const [qrResult, setQrResult] = useState<null | 'pass' | 'fail'>(null);
  const [sessionStarted, setSessionStarted] = useState(false);

  const gpsVerified = gpsResult === 'pass';
  const qrVerified = qrResult === 'pass';

  const handleCheckGPS = () => {
    setGpsChecking(true);
    setTimeout(() => {
      setGpsChecking(false);
      if (gpsScenario === 'nearby') setGpsResult('pass');
      else if (gpsScenario === 'far') setGpsResult('fail');
      else setGpsResult('poor');
    }, 2000);
  };

  const handleScanQR = () => {
    setQrScanning(true);
    setTimeout(() => {
      setQrScanning(false);
      setQrResult(qrScenario === 'valid' ? 'pass' : 'fail');
    }, 1800);
  };

  const handleProceed = () => {
    if (step === 'gps') {
      if (gpsResult === 'pass') setStep('qr');
      else { setVerificationStatus(false, false); }
    } else if (step === 'qr') {
      setStep('session');
    }
  };

  const handleStartSession = () => {
    setSessionStarted(true);
    setVerificationStatus(gpsVerified, qrVerified);
    setTimeout(() => {
      navigate('arrive');
    }, 1200);
  };

  const handleJournalMode = () => {
    setVerificationStatus(false, false);
    addToast('Switched to Personal Journal mode', 'info');
    navigate('arrive');
  };

  if (!r) return null;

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
          {(['gps', 'qr', 'session'] as Step[]).map((s, i) => (
            <React.Fragment key={s}>
              <div className={clsx(
                'flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-full transition-all',
                step === s ? 'bg-primary text-white' :
                (s === 'qr' && step === 'session') || (s === 'gps' && step !== 'gps') ? 'bg-mint/20 text-emerald-700' :
                'bg-gray-100 text-textSecondary'
              )}>
                {s === 'gps' && <MapPin className="w-3 h-3" />}
                {s === 'qr' && <QrCode className="w-3 h-3" />}
                {s === 'session' && <Zap className="w-3 h-3" />}
                {s === 'gps' ? 'GPS' : s === 'qr' ? 'QR Code' : 'Session'}
              </div>
              {i < 2 && <div className="flex-1 h-px bg-border" />}
            </React.Fragment>
          ))}
        </div>
      </div>

      <div className="px-5 py-5 space-y-4">
        {/* Simulation Notice */}
        <div className="bg-sky/10 border border-sky/30 rounded-xl p-3 flex gap-2">
          <AlertCircle className="w-4 h-4 text-sky-600 flex-shrink-0 mt-0.5" />
          <p className="text-xs text-sky-800">
            <strong>Mode Prototipe:</strong> Semua verifikasi disimulasikan. Pilih skenario di bawah untuk mencoba hasil yang berbeda.
          </p>
        </div>

        {/* GPS Step */}
        {step === 'gps' && (
          <div className="space-y-4 animate-fade-in">
            <Card className="p-4">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 bg-primary-soft rounded-full flex items-center justify-center">
                  <MapPin className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold">GPS & Geofencing</h3>
                  <p className="text-xs text-textSecondary">Langkah 1 dari 2</p>
                </div>
              </div>

              {/* Scenario selector */}
              <div className="mb-4">
                <p className="text-xs font-medium text-textSecondary mb-2">Skenario Uji:</p>
                <div className="space-y-2">
                  {([
                    { id: 'nearby', label: 'Dekat restoran (< 50m)', badge: 'Lulus', badgeColor: 'text-emerald-600 bg-emerald-50', desc: 'User ada di dalam geofence' },
                    { id: 'far', label: 'Jauh dari restoran (> 500m)', badge: 'Gagal', badgeColor: 'text-red-600 bg-red-50', desc: 'User di luar geofence' },
                    { id: 'poor', label: 'Sinyal GPS buruk', badge: 'Error', badgeColor: 'text-orange-600 bg-orange-50', desc: 'Tidak bisa verifikasi lokasi' },
                  ] as { id: GPSScenario; label: string; badge: string; badgeColor: string; desc: string }[]).map(s => (
                    <label
                      key={s.id}
                      className={clsx(
                        'flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all',
                        gpsScenario === s.id ? 'border-primary bg-primary-soft' : 'border-border hover:border-primary/40'
                      )}
                    >
                      <input
                        type="radio"
                        name="gps"
                        value={s.id}
                        checked={gpsScenario === s.id}
                        onChange={() => { setGpsScenario(s.id); setGpsResult(null); }}
                        className="sr-only"
                      />
                      <div className={clsx('w-4 h-4 rounded-full border-2 flex items-center justify-center',
                        gpsScenario === s.id ? 'border-primary' : 'border-gray-300'
                      )}>
                        {gpsScenario === s.id && <div className="w-2 h-2 rounded-full bg-primary" />}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium">{s.label}</span>
                          <span className={clsx('text-xs px-2 py-0.5 rounded-full font-medium', s.badgeColor)}>{s.badge}</span>
                        </div>
                        <p className="text-xs text-textSecondary">{s.desc}</p>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              {/* Mock GPS data */}
              <div className="bg-gray-50 rounded-xl p-3 mb-4 font-mono text-xs space-y-1 text-textSecondary">
                <div className="flex justify-between">
                  <span>Restaurant coords:</span>
                  <span className="text-textPrimary">{r.lat.toFixed(4)}, {r.lng.toFixed(4)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Your coords:</span>
                  <span className="text-textPrimary">
                    {gpsScenario === 'nearby'
                      ? `${(r.lat + 0.0003).toFixed(4)}, ${(r.lng + 0.0002).toFixed(4)}`
                      : gpsScenario === 'far'
                      ? `${(r.lat - 0.0120).toFixed(4)}, ${(r.lng + 0.0085).toFixed(4)}`
                      : '±0.0000, ±0.0000'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Distance:</span>
                  <span className={clsx(
                    gpsScenario === 'nearby' ? 'text-emerald-600' : gpsScenario === 'far' ? 'text-red-500' : 'text-orange-500'
                  )}>
                    {gpsScenario === 'nearby' ? '34m' : gpsScenario === 'far' ? '1.4 km' : 'Unknown'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Accuracy:</span>
                  <span className={gpsScenario === 'poor' ? 'text-orange-500' : 'text-emerald-600'}>
                    {gpsScenario === 'poor' ? '±120m (poor)' : '±8m (good)'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Geofence radius:</span>
                  <span>100m</span>
                </div>
              </div>

              {gpsResult && (
                <div className={clsx(
                  'flex items-center gap-2 p-3 rounded-xl mb-4 animate-fade-in',
                  gpsResult === 'pass' ? 'bg-mint/10 text-emerald-700' : 'bg-red-50 text-red-700'
                )}>
                  {gpsResult === 'pass'
                    ? <CheckCircle2 className="w-5 h-5 text-mint flex-shrink-0" />
                    : <XCircle className="w-5 h-5 flex-shrink-0" />}
                  <div>
                    <p className="text-sm font-semibold">
                      {gpsResult === 'pass' ? 'Lokasi terverifikasi!' :
                       gpsResult === 'poor' ? 'Sinyal GPS terlalu lemah' : 'Di luar area restoran'}
                    </p>
                    <p className="text-xs opacity-80">
                      {gpsResult === 'pass' ? `Kamu ${gpsScenario === 'nearby' ? '34m' : '0m'} dari ${r.name}` :
                       gpsResult === 'poor' ? 'Pindah ke area terbuka dan coba lagi ya' :
                       'Sepertinya kamu terlalu jauh dari restoran ini'}
                    </p>
                  </div>
                </div>
              )}

              <div className="flex flex-col gap-2">
                <Button
                  fullWidth
                  onClick={handleCheckGPS}
                  disabled={gpsChecking}
                  variant={gpsResult === 'pass' ? 'secondary' : 'primary'}
                >
                  {gpsChecking ? (
                    <span className="flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Mengecek lokasi...
                    </span>
                  ) : gpsResult ? 'Cek Ulang Lokasi' : 'Cek Lokasinya'}
                </Button>

                {gpsResult === 'pass' && (
                  <Button fullWidth onClick={handleProceed}>
                    Lanjut ke QR Scan →
                  </Button>
                )}

                {(gpsResult === 'fail' || gpsResult === 'poor') && (
                  <>
                    <p className="text-xs text-textSecondary text-center">Lokasi tidak bisa diverifikasi?</p>
                    <Button fullWidth variant="secondary" onClick={handleJournalMode}>
                      <BookOpen className="w-4 h-4 mr-1.5" />
                      Simpan sebagai Jurnal
                    </Button>
                  </>
                )}
              </div>
            </Card>
          </div>
        )}

        {/* QR Step */}
        {step === 'qr' && (
          <div className="space-y-4 animate-fade-in">
            <Card className="p-4">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 bg-primary-soft rounded-full flex items-center justify-center">
                  <QrCode className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold">Verifikasi QR Dinamis</h3>
                  <p className="text-xs text-textSecondary">Langkah 2 dari 2 · GPS ✓ lulus</p>
                </div>
              </div>

              <p className="text-xs text-textSecondary mb-4">
                Scan QR code yang ada di {r.name}. Kodenya berubah setiap 15 menit untuk mencegah check-in palsu.
              </p>

              {/* QR Scanner mockup */}
              <div className="relative mb-4 mx-auto w-48 h-48 rounded-2xl border-2 border-dashed border-primary/40 flex items-center justify-center bg-gray-50 overflow-hidden">
                {qrScanning ? (
                  <div className="flex flex-col items-center gap-2">
                    <Loader2 className="w-8 h-8 text-primary animate-spin" />
                    <span className="text-xs text-primary font-medium">Scanning...</span>
                    <div className="absolute top-0 left-0 right-0 h-0.5 bg-primary/60 animate-bounce" style={{ animation: 'scan 1s ease-in-out infinite' }} />
                  </div>
                ) : qrResult === 'pass' ? (
                  <div className="flex flex-col items-center gap-2 animate-bounce-in">
                    <CheckCircle2 className="w-10 h-10 text-mint" />
                    <span className="text-xs text-emerald-700 font-semibold">QR Valid!</span>
                  </div>
                ) : qrResult === 'fail' ? (
                  <div className="flex flex-col items-center gap-2 animate-fade-in">
                    <XCircle className="w-10 h-10 text-red-500" />
                    <span className="text-xs text-red-600 font-semibold">QR Tidak Valid</span>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-2">
                    <QrCode className="w-12 h-12 text-gray-300" />
                    <span className="text-xs text-textSecondary">Arahkan ke QR code</span>
                  </div>
                )}
                {/* Corner indicators */}
                {!qrResult && !qrScanning && (
                  <>
                    <div className="absolute top-2 left-2 w-5 h-5 border-t-2 border-l-2 border-primary rounded-tl" />
                    <div className="absolute top-2 right-2 w-5 h-5 border-t-2 border-r-2 border-primary rounded-tr" />
                    <div className="absolute bottom-2 left-2 w-5 h-5 border-b-2 border-l-2 border-primary rounded-bl" />
                    <div className="absolute bottom-2 right-2 w-5 h-5 border-b-2 border-r-2 border-primary rounded-br" />
                  </>
                )}
              </div>

              {/* Scenario selector */}
              <div className="mb-4">
                <p className="text-xs font-medium text-textSecondary mb-2">Skenario Uji:</p>
                <div className="grid grid-cols-3 gap-2">
                  {([
                    { id: 'valid', label: 'QR Valid', color: 'emerald' },
                    { id: 'expired', label: 'Kedaluwarsa', color: 'orange' },
                    { id: 'invalid', label: 'Tidak Valid', color: 'red' },
                  ] as { id: QRScenario; label: string; color: string }[]).map(s => (
                    <button
                      key={s.id}
                      onClick={() => { setQrScenario(s.id); setQrResult(null); }}
                      className={clsx(
                        'py-2 px-2 rounded-xl text-xs font-medium border transition-all',
                        qrScenario === s.id
                          ? s.color === 'emerald' ? 'border-emerald-400 bg-emerald-50 text-emerald-700'
                            : s.color === 'orange' ? 'border-orange-400 bg-orange-50 text-orange-700'
                            : 'border-red-400 bg-red-50 text-red-700'
                          : 'border-border text-textSecondary'
                      )}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              {qrResult && (
                <div className={clsx(
                  'flex items-center gap-2 p-3 rounded-xl mb-4 animate-fade-in',
                  qrResult === 'pass' ? 'bg-mint/10 text-emerald-700' : 'bg-red-50 text-red-700'
                )}>
                  {qrResult === 'pass'
                    ? <CheckCircle2 className="w-5 h-5 text-mint flex-shrink-0" />
                    : <XCircle className="w-5 h-5 flex-shrink-0" />}
                  <div>
                    <p className="text-sm font-semibold">
                      {qrResult === 'pass' ? 'QR berhasil terverifikasi!' : qrScenario === 'expired' ? 'QR code kedaluwarsa' : 'QR code tidak valid'}
                    </p>
                    <p className="text-xs opacity-80">
                      {qrResult === 'pass' ? `Terverifikasi di ${r.name} · Token valid` :
                       qrScenario === 'expired' ? 'Minta QR code baru ke staf ya' : 'QR ini bukan milik restoran ini'}
                    </p>
                  </div>
                </div>
              )}

              <div className="flex flex-col gap-2">
                <Button
                  fullWidth
                  onClick={handleScanQR}
                  disabled={qrScanning}
                  variant={qrResult === 'pass' ? 'secondary' : 'primary'}
                >
                  {qrScanning ? (
                    <span className="flex items-center gap-2"><Loader2 className="w-4 h-4 animate-spin" /> Memindai...</span>
                  ) : qrResult ? 'Scan Ulang' : 'Simulasi Scan QR'}
                </Button>

                {qrResult === 'pass' && (
                  <Button fullWidth onClick={handleProceed}>
                    Mulai Sesi Kunjungan →
                  </Button>
                )}

                {qrResult === 'fail' && (
                  <Button fullWidth variant="secondary" onClick={handleJournalMode}>
                    <BookOpen className="w-4 h-4 mr-1.5" />
                    Simpan sebagai Jurnal
                  </Button>
                )}
              </div>
            </Card>
          </div>
        )}

        {/* Session Step */}
        {step === 'session' && (
          <div className="space-y-4 animate-fade-in">
            <Card className="p-5">
              <div className="text-center mb-5">
                <div className="w-16 h-16 bg-mint/15 rounded-full flex items-center justify-center mx-auto mb-3 animate-bounce-in">
                  <CheckCircle2 className="w-9 h-9 text-mint" />
                </div>
                <h3 className="text-base font-bold text-textPrimary">Kunjungan Terverifikasi! 🎉</h3>
                <p className="text-sm text-textSecondary mt-1">GPS & QR keduanya sudah oke!</p>
              </div>

              <div className="bg-gray-50 rounded-xl p-4 mb-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-textSecondary">Restaurant</span>
                  <span className="text-xs font-semibold">{r.name}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-textSecondary">Kunjungan dimulai</span>
                  <span className="text-xs font-semibold">{new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-textSecondary">Status GPS</span>
                  <span className="flex items-center gap-1 text-xs font-semibold text-emerald-600">
                    <CheckCircle2 className="w-3 h-3" /> Lulus
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-textSecondary">Status QR</span>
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
