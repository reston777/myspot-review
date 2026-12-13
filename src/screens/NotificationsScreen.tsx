import { ArrowLeft, Bell, CheckCircle2, Heart, Star, UserPlus, MapPin } from 'lucide-react';
import { clsx } from 'clsx';
import { useApp } from '../store/AppContext';

type NotifType = 'like' | 'verified' | 'follower' | 'review' | 'nearby';

interface Notif {
  id: string;
  type: NotifType;
  title: string;
  body: string;
  time: string;
  read: boolean;
}

const SAMPLE_NOTIFS: Notif[] = [
  {
    id: '1', type: 'verified', read: false,
    title: 'Kunjungan Terverifikasi! ✅',
    body: 'Review Wheels Coffee Roasters - Juanda (Dago) kamu sudah terverifikasi GPS.',
    time: 'Baru saja',
  },
  {
    id: '2', type: 'like', read: false,
    title: 'Review kamu disukai',
    body: '3 orang menyukai review Nasi Goreng kamu di Wheels Coffee.',
    time: '5 menit lalu',
  },
  {
    id: '3', type: 'nearby', read: false,
    title: 'Resto populer di dekatmu 📍',
    body: 'Loewy — 4.8★ — Hanya 1.2 km dari lokasi kamu sekarang.',
    time: '1 jam lalu',
  },
  {
    id: '4', type: 'follower', read: true,
    title: 'Follower baru',
    body: '@foodie.bdg mulai mengikuti kamu.',
    time: '2 jam lalu',
  },
  {
    id: '5', type: 'review', read: true,
    title: 'Jadilah reviewer pertama!',
    body: 'Kopi Seniman Bandung belum punya review. Kamu yang pertama?',
    time: 'Kemarin',
  },
];

const NOTIF_ICON: Record<NotifType, React.ReactNode> = {
  like: <Heart className="w-5 h-5 text-red-500" />,
  verified: <CheckCircle2 className="w-5 h-5 text-emerald-500" />,
  follower: <UserPlus className="w-5 h-5 text-primary" />,
  review: <Star className="w-5 h-5 text-mango" />,
  nearby: <MapPin className="w-5 h-5 text-primary" />,
};

const NOTIF_BG: Record<NotifType, string> = {
  like: 'bg-red-50',
  verified: 'bg-emerald-50',
  follower: 'bg-primary/8',
  review: 'bg-mango/10',
  nearby: 'bg-primary/8',
};

export function NotificationsScreen() {
  const { navigate } = useApp();
  const unread = SAMPLE_NOTIFS.filter(n => !n.read).length;

  return (
    <div className="min-h-screen bg-bg pb-10">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-surface border-b border-border flex items-center gap-3 px-4 py-4">
        <button onClick={() => navigate('profile')} className="w-9 h-9 rounded-full hover:bg-gray-100 flex items-center justify-center transition-colors">
          <ArrowLeft className="w-5 h-5 text-textPrimary" />
        </button>
        <div className="flex-1">
          <h1 className="text-base font-bold text-textPrimary">Notifikasi</h1>
          {unread > 0 && <p className="text-xs text-textSecondary">{unread} belum dibaca</p>}
        </div>
        <button className="text-xs text-primary font-semibold px-2 py-1">Tandai semua</button>
      </div>

      {SAMPLE_NOTIFS.length === 0 ? (
        <div className="flex flex-col items-center justify-center pt-24 gap-3 px-8 text-center">
          <Bell className="w-12 h-12 text-gray-200" />
          <p className="text-sm font-semibold text-textSecondary">Belum ada notifikasi</p>
          <p className="text-xs text-textSecondary">Aktivitas terbaru akan muncul di sini</p>
        </div>
      ) : (
        <div className="divide-y divide-border/40">
          {SAMPLE_NOTIFS.map(notif => (
            <div
              key={notif.id}
              className={clsx(
                'flex gap-3 px-4 py-4 transition-colors active:bg-gray-50 cursor-pointer',
                !notif.read && 'bg-primary/[0.03]'
              )}
            >
              <div className={clsx('w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0', NOTIF_BG[notif.type])}>
                {NOTIF_ICON[notif.type]}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <p className={clsx('text-sm leading-snug', notif.read ? 'font-medium text-textPrimary' : 'font-bold text-textPrimary')}>
                    {notif.title}
                  </p>
                  {!notif.read && <span className="w-2 h-2 rounded-full bg-primary flex-shrink-0 mt-1.5" />}
                </div>
                <p className="text-xs text-textSecondary mt-0.5 leading-relaxed">{notif.body}</p>
                <p className="text-[10px] text-textSecondary/60 mt-1 font-medium">{notif.time}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
