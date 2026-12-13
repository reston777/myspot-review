import { CheckCircle2, Trophy, ChevronRight, Utensils, Star, RotateCcw, Settings, Bell } from 'lucide-react';
import { clsx } from 'clsx';
import { useApp } from '../store/AppContext';
import { Card } from '../components/ui';

const TASTE_TAG_LABELS: Record<string, string> = {
  rich: '🌶️ Kaya Rasa', crispy: '🍟 Renyah', creamy: '🥛 Creamy',
  fresh: '🌿 Segar', savory: '🧂 Gurih', balanced: '⚖️ Seimbang',
  'too-sweet': '🍬 Terlalu Manis', 'too-salty': '🧂 Terlalu Asin'
};

export function ProfileScreen() {
  const { user, getJournalReviews, navigate, clearAllReviews } = useApp();
  const reviews = getJournalReviews();
  const published = reviews.filter(r => r.isPublished).length;
  const verified = reviews.filter(r => r.verificationStatus === 'verified').length;

  return (
    <div className="min-h-screen bg-bg pb-24">
      {/* Top bar with notif + settings */}
      <div className="flex items-center justify-end gap-1 px-4 pt-4 pb-0">
        <button onClick={() => navigate('notifications')} className="w-9 h-9 rounded-full hover:bg-gray-100 flex items-center justify-center transition-colors relative">
          <Bell className="w-5 h-5 text-textSecondary" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-primary" />
        </button>
        <button onClick={() => navigate('settings')} className="w-9 h-9 rounded-full hover:bg-gray-100 flex items-center justify-center transition-colors">
          <Settings className="w-5 h-5 text-textSecondary" />
        </button>
      </div>

      {/* Profile header */}
      <div className="bg-gradient-to-b from-primary/12 to-transparent px-5 pt-3 pb-6">
        <div className="flex items-start gap-4 mb-5">
          <div className="relative">
            <img src={user.avatar} alt={user.name} className="w-20 h-20 rounded-full object-cover ring-2 ring-white ring-offset-2 shadow-card" />
            {verified > 0 && (
              <div className="absolute -bottom-1 -right-1 w-7 h-7 bg-mint rounded-full flex items-center justify-center ring-2 ring-white">
                <CheckCircle2 className="w-4 h-4 text-white" />
              </div>
            )}
          </div>
          <div className="flex-1">
            <h1 className="text-xl font-extrabold text-textPrimary leading-tight">{user.name}</h1>
            <p className="text-sm text-textSecondary font-medium">{user.username}</p>
            <p className="text-xs text-textSecondary mt-1 leading-relaxed">{user.bio}</p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-2.5">
          {[
            { label: 'Review', value: reviews.length, icon: <Star className="w-4 h-4 text-mango" /> },
            { label: 'Dipublikasikan', value: published, icon: <Utensils className="w-4 h-4 text-primary" /> },
            { label: 'Terverifikasi', value: verified, icon: <CheckCircle2 className="w-4 h-4 text-mint" /> },
          ].map(s => (
            <div key={s.label} className="bg-surface rounded-2xl p-3 text-center shadow-card border border-border/40">
              <div className="flex justify-center mb-1">{s.icon}</div>
              <div className="text-2xl font-extrabold text-textPrimary">{s.value}</div>
              <div className="text-xs text-textSecondary font-medium">{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="px-5 py-4 space-y-5">
        {/* Taste Profile */}
        <Card className="p-4">
          <h2 className="text-sm font-bold text-textPrimary mb-3 flex items-center gap-1.5">
            🧪 Profil Selera
          </h2>
          {user.tasteTags.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {user.tasteTags.map(tag => (
                <span key={tag} className="text-sm bg-primary-soft text-primary px-3 py-1.5 rounded-full font-medium">
                  {TASTE_TAG_LABELS[tag] ?? tag}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-sm text-textSecondary">Review lebih banyak makanan untuk membangun profil seleramu</p>
          )}
          <div className="mt-3 pt-3 border-t border-border">
            <p className="text-xs text-textSecondary">Berdasarkan riwayat reviewmu</p>
          </div>
        </Card>

        {/* Achievements */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-bold text-textPrimary flex items-center gap-1.5">
              <Trophy className="w-4 h-4 text-mango" />
              Pencapaian
            </h2>
          </div>
          <div className="space-y-2.5">
            {user.achievements.map(a => (
              <div
                key={a.id}
                className={clsx(
                  'flex items-center gap-3 p-3.5 rounded-xl border transition-all',
                  a.unlocked
                    ? 'bg-surface border-mango/30 shadow-sm'
                    : 'bg-gray-50/60 border-border opacity-70'
                )}
              >
                <div className={clsx(
                  'w-10 h-10 rounded-full flex items-center justify-center text-xl flex-shrink-0',
                  a.unlocked ? 'bg-mango/15' : 'bg-gray-100 grayscale'
                )}>
                  {a.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-textPrimary">{a.title}</p>
                    {a.unlocked && (
                      <span className="text-xs bg-mango/15 text-amber-700 px-1.5 py-0.5 rounded-full font-medium">Terbuka</span>
                    )}
                  </div>
                  <p className="text-xs text-textSecondary">{a.description}</p>
                  {!a.unlocked && a.progress !== undefined && a.total !== undefined && (
                    <div className="mt-1.5">
                      <div className="flex items-center justify-between mb-0.5">
                        <span className="text-xs text-textSecondary">{a.progress}/{a.total}</span>
                      </div>
                      <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-primary rounded-full transition-all"
                          style={{ width: `${(a.progress/a.total)*100}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Taste Discovery */}
        <Card className="p-4">
          <h2 className="text-sm font-bold text-textPrimary mb-3">🗺️ Eksplorasi Selera</h2>
          <div className="space-y-2.5">
            {[
              { label: 'Masakan dicoba', current: 4, total: 10, color: 'bg-primary' },
              { label: 'Kunjungan terverifikasi', current: verified, total: 20, color: 'bg-mint' },
              { label: 'Tag rasa', current: user.tasteTags.length, total: 8, color: 'bg-coral' },
            ].map(item => (
              <div key={item.label}>
                <div className="flex justify-between mb-1">
                  <span className="text-xs text-textSecondary">{item.label}</span>
                  <span className="text-xs font-semibold text-textPrimary">{item.current}/{item.total}</span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className={clsx('h-full rounded-full transition-all', item.color)}
                    style={{ width: `${Math.min((item.current/item.total)*100, 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Quick links */}
        <Card className="divide-y divide-border">
          {[
            { label: '📋 Riwayat Reviewku', action: () => navigate('journal') },
            { label: '🔔 Notifikasi', action: () => {} },
            { label: '⚙️ Pengaturan', action: () => {} },
          ].map(item => (
            <button
              key={item.label}
              onClick={item.action}
              className="w-full flex items-center justify-between px-4 py-3.5 hover:bg-gray-50 transition-colors text-left"
            >
              <span className="text-sm font-medium text-textPrimary">{item.label}</span>
              <ChevronRight className="w-4 h-4 text-textSecondary" />
            </button>
          ))}
        </Card>

        {/* Demo Reset — tampil hanya kalau ada review */}
        {published > 0 && (
          <button
            onClick={() => {
              if (window.confirm('Reset semua data review untuk demo ulang?')) {
                clearAllReviews();
              }
            }}
            className="w-full flex items-center justify-center gap-2 py-3 text-xs text-textSecondary/50 hover:text-red-400 transition-colors"
          >
            <RotateCcw className="w-3 h-3" />
            Reset Demo
          </button>
        )}
      </div>
    </div>
  );
}
