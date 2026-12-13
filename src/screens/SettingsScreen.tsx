import { useState } from 'react';
import { ArrowLeft, User, Bell, Shield, Trash2, ChevronRight, LogOut, Moon, Globe, HelpCircle, FileText } from 'lucide-react';
import { clsx } from 'clsx';
import { useApp } from '../store/AppContext';

function ToggleSwitch({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!value)}
      className={clsx(
        'relative w-11 h-6 rounded-full transition-colors duration-200 flex-shrink-0',
        value ? 'bg-primary' : 'bg-gray-200'
      )}
    >
      <span
        className={clsx(
          'absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-200',
          value ? 'translate-x-5' : 'translate-x-0'
        )}
      />
    </button>
  );
}

function SettingRow({
  icon, label, sublabel, onPress, toggle, toggleValue, onToggle, danger
}: {
  icon: React.ReactNode;
  label: string;
  sublabel?: string;
  onPress?: () => void;
  toggle?: boolean;
  toggleValue?: boolean;
  onToggle?: (v: boolean) => void;
  danger?: boolean;
}) {
  return (
    <button
      onClick={onPress}
      className={clsx(
        'w-full flex items-center gap-3 px-4 py-3.5 transition-colors active:bg-gray-50',
        danger ? 'text-red-500' : 'text-textPrimary',
        onPress ? 'cursor-pointer' : 'cursor-default'
      )}
    >
      <span className={clsx('flex-shrink-0', danger ? 'text-red-500' : 'text-textSecondary')}>
        {icon}
      </span>
      <div className="flex-1 text-left">
        <p className={clsx('text-sm font-medium', danger ? 'text-red-500' : 'text-textPrimary')}>{label}</p>
        {sublabel && <p className="text-xs text-textSecondary mt-0.5">{sublabel}</p>}
      </div>
      {toggle ? (
        <ToggleSwitch value={toggleValue ?? false} onChange={onToggle ?? (() => {})} />
      ) : onPress ? (
        <ChevronRight className="w-4 h-4 text-textSecondary flex-shrink-0" />
      ) : null}
    </button>
  );
}

export function SettingsScreen() {
  const { navigate, user } = useApp();
  const [notifReview, setNotifReview] = useState(true);
  const [notifPromo, setNotifPromo] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  return (
    <div className="min-h-screen bg-bg pb-10">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-surface border-b border-border flex items-center gap-3 px-4 py-4">
        <button onClick={() => navigate('profile')} className="w-9 h-9 rounded-full hover:bg-gray-100 flex items-center justify-center transition-colors">
          <ArrowLeft className="w-5 h-5 text-textPrimary" />
        </button>
        <h1 className="text-base font-bold text-textPrimary">Pengaturan</h1>
      </div>

      <div className="space-y-3 pt-4 px-5">

        {/* Akun */}
        <div className="bg-surface rounded-2xl shadow-card border border-border/40 overflow-hidden">
          <p className="text-[10px] font-bold text-textSecondary uppercase tracking-widest px-4 pt-3.5 pb-1">Akun</p>
          <SettingRow
            icon={<User className="w-5 h-5" />}
            label="Edit Profil"
            sublabel={user.username}
            onPress={() => {}}
          />
          <div className="h-px bg-border/40 mx-4" />
          <SettingRow
            icon={<Shield className="w-5 h-5" />}
            label="Privasi & Keamanan"
            sublabel="Password, visibilitas akun"
            onPress={() => {}}
          />
          <div className="h-px bg-border/40 mx-4" />
          <SettingRow
            icon={<Globe className="w-5 h-5" />}
            label="Bahasa"
            sublabel="Bahasa Indonesia"
            onPress={() => {}}
          />
        </div>

        {/* Notifikasi */}
        <div className="bg-surface rounded-2xl shadow-card border border-border/40 overflow-hidden">
          <p className="text-[10px] font-bold text-textSecondary uppercase tracking-widest px-4 pt-3.5 pb-1">Notifikasi</p>
          <SettingRow
            icon={<Bell className="w-5 h-5" />}
            label="Review & aktivitas"
            sublabel="Like, komentar, follower baru"
            toggle
            toggleValue={notifReview}
            onToggle={setNotifReview}
          />
          <div className="h-px bg-border/40 mx-4" />
          <SettingRow
            icon={<Bell className="w-5 h-5" />}
            label="Rekomendasi & promo"
            sublabel="Resto baru, penawaran spesial"
            toggle
            toggleValue={notifPromo}
            onToggle={setNotifPromo}
          />
        </div>

        {/* Tampilan */}
        <div className="bg-surface rounded-2xl shadow-card border border-border/40 overflow-hidden">
          <p className="text-[10px] font-bold text-textSecondary uppercase tracking-widest px-4 pt-3.5 pb-1">Tampilan</p>
          <SettingRow
            icon={<Moon className="w-5 h-5" />}
            label="Mode Gelap"
            sublabel="Segera hadir"
            toggle
            toggleValue={darkMode}
            onToggle={setDarkMode}
          />
        </div>

        {/* Bantuan */}
        <div className="bg-surface rounded-2xl shadow-card border border-border/40 overflow-hidden">
          <p className="text-[10px] font-bold text-textSecondary uppercase tracking-widest px-4 pt-3.5 pb-1">Bantuan</p>
          <SettingRow
            icon={<HelpCircle className="w-5 h-5" />}
            label="Pusat Bantuan"
            onPress={() => {}}
          />
          <div className="h-px bg-border/40 mx-4" />
          <SettingRow
            icon={<FileText className="w-5 h-5" />}
            label="Syarat & Ketentuan"
            onPress={() => {}}
          />
        </div>

        {/* Danger zone */}
        <div className="bg-surface rounded-2xl shadow-card border border-border/40 overflow-hidden">
          <SettingRow
            icon={<LogOut className="w-5 h-5" />}
            label="Keluar"
            onPress={() => navigate('login')}
            danger
          />
          <div className="h-px bg-red-50 mx-4" />
          <SettingRow
            icon={<Trash2 className="w-5 h-5" />}
            label="Hapus Akun"
            sublabel="Tindakan ini tidak bisa dibatalkan"
            onPress={() => setShowDeleteConfirm(true)}
            danger
          />
        </div>

        <p className="text-center text-xs text-textSecondary pt-2">bite-to-rate by myspot.id · v0.1.0 MVP</p>
      </div>

      {/* Delete confirm modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-end justify-center">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setShowDeleteConfirm(false)} />
          <div className="relative bg-surface rounded-t-3xl w-full max-w-lg p-6 space-y-4">
            <div className="text-center">
              <div className="text-4xl mb-3">⚠️</div>
              <h2 className="text-lg font-bold text-textPrimary">Hapus akun?</h2>
              <p className="text-sm text-textSecondary mt-1">Semua review dan data kamu akan hilang permanen.</p>
            </div>
            <button className="w-full py-3.5 rounded-2xl bg-red-500 text-white font-semibold text-sm active:scale-[0.98] transition-all">
              Ya, hapus akun saya
            </button>
            <button onClick={() => setShowDeleteConfirm(false)} className="w-full py-3 text-sm font-medium text-textSecondary">
              Batal
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
