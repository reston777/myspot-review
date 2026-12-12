import React from 'react';
import { clsx } from 'clsx';

// PriceLevel — coin icons dari Material Icons Round
export const PriceLevel = ({ value, className }: { value: string; className?: string }) => {
  const count = value.length; // '₹' = 1, '₹₹' = 2, dst
  return (
    <span className={clsx('inline-flex items-center gap-0.5', className)}>
      {Array.from({ length: count }).map((_, i) => (
        <span key={i} className="material-icons-round text-[13px] text-caramel leading-none">monetization_on</span>
      ))}
    </span>
  );
};

// Button
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
}
export const Button = ({ variant = 'primary', size = 'md', fullWidth, className, children, ...props }: ButtonProps) => {
  return (
    <button
      className={clsx(
        'inline-flex items-center justify-center font-semibold rounded-full transition-all active:scale-[0.97] select-none disabled:opacity-50 disabled:cursor-not-allowed',
        {
          'bg-primary text-white hover:bg-primary-hover shadow-sm': variant === 'primary',
          'bg-primary-soft text-primary hover:bg-primary-soft/70': variant === 'secondary',
          'bg-transparent text-textSecondary hover:bg-gray-100': variant === 'ghost',
          'bg-red-50 text-red-600 hover:bg-red-100': variant === 'danger',
          'px-4 py-2 text-xs min-h-[34px] gap-1': size === 'sm',
          'px-5 py-3 text-sm min-h-[44px] gap-1.5': size === 'md',
          'px-7 py-4 text-base min-h-[54px] gap-2': size === 'lg',
          'w-full': fullWidth,
        },
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
};

// Badge
interface BadgeProps {
  variant?: 'verified' | 'personal' | 'failed' | 'cuisine' | 'tag' | 'espresso';
  children: React.ReactNode;
  className?: string;
}
export const Badge = ({ variant = 'tag', children, className }: BadgeProps) => (
  <span className={clsx(
    'inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold',
    {
      'bg-mint/15 text-emerald-700': variant === 'verified',
      'bg-sky/15 text-sky-700': variant === 'personal',
      'bg-red-100 text-red-600': variant === 'failed',
      'bg-gray-100 text-textSecondary': variant === 'cuisine' || variant === 'tag',
      'bg-primary-soft text-primary': variant === 'espresso',
    },
    className
  )}>
    {children}
  </span>
);

// Card
interface CardProps {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  onClick?: () => void;
  hover?: boolean;
}
export const Card = ({ children, className, style, onClick, hover }: CardProps) => (
  <div
    onClick={onClick}
    style={style}
    className={clsx(
      'bg-surface rounded-2xl shadow-card border border-border/40',
      hover && 'cursor-pointer hover:shadow-card-hover transition-all duration-150 active:scale-[0.97]',
      className
    )}
  >
    {children}
  </div>
);

// Rating Stars
export const RatingStars = ({ rating, size = 'sm' }: { rating: number; size?: 'sm' | 'md' | 'lg' }) => {
  return (
    <div className="flex items-center gap-0.5">
      {[1,2,3,4,5].map(i => (
        <svg key={i} className={clsx(
          'fill-current',
          i <= Math.floor(rating) ? 'text-mango' : i - 0.5 <= rating ? 'text-mango/60' : 'text-gray-200',
          size === 'sm' && 'w-3 h-3',
          size === 'md' && 'w-4 h-4',
          size === 'lg' && 'w-5 h-5',
        )} viewBox="0 0 20 20">
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
        </svg>
      ))}
    </div>
  );
};

// Verified Visit Badge
export const VerifiedBadge = ({ status }: { status: string }) => {
  if (status === 'verified') return (
    <span className="inline-flex items-center gap-1 px-3 py-1.5 bg-white text-emerald-700 rounded-full text-xs font-bold shadow-md">
      <svg className="w-3.5 h-3.5 text-emerald-500" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/>
      </svg>
      Kunjungan Terverifikasi
    </span>
  );
  if (status === 'personal') return (
    <span className="inline-flex items-center gap-1 px-3 py-1.5 bg-white/90 text-sky-700 rounded-full text-xs font-bold shadow-md">
      <svg className="w-3 h-3" viewBox="0 0 20 20" fill="currentColor">
        <path d="M9 4.804A7.968 7.968 0 005.5 4c-1.255 0-2.443.29-3.5.804v10A7.969 7.969 0 015.5 14c1.669 0 3.218.51 4.5 1.385A7.962 7.962 0 0114.5 14c1.255 0 2.443.29 3.5.804v-10A7.968 7.968 0 0014.5 4c-1.255 0-2.443.29-3.5.804V12a1 1 0 11-2 0V4.804z"/>
      </svg>
      Jurnal Pribadi
    </span>
  );
  return null;
};

// Progress Bar
export const ProgressBar = ({ current, total, label }: { current: number; total: number; label?: string }) => (
  <div className="space-y-1">
    {label && <p className="text-xs text-textSecondary">{label}</p>}
    <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
      <div
        className="h-full bg-primary rounded-full transition-all duration-500"
        style={{ width: `${(current / total) * 100}%` }}
      />
    </div>
  </div>
);

// Autosave Indicator
export const AutosaveIndicator = ({ saved }: { saved: boolean | null }) => {
  if (saved === null) return null;
  return (
    <div className={clsx(
      'flex items-center gap-1 text-xs transition-opacity duration-300',
      saved ? 'text-mint opacity-100' : 'text-textSecondary opacity-70'
    )}>
      <div className={clsx('w-1.5 h-1.5 rounded-full', saved ? 'bg-mint' : 'bg-gray-300')} />
      {saved ? 'Tersimpan' : 'Menyimpan...'}
    </div>
  );
};

// Loading Skeleton
export const Skeleton = ({ className }: { className?: string }) => (
  <div className={clsx('skeleton rounded-xl', className)} />
);

// Empty State
export const EmptyState = ({ icon, title, description, action }: {
  icon: string; title: string; description: string; action?: React.ReactNode;
}) => (
  <div className="flex flex-col items-center justify-center py-12 px-6 text-center">
    <span className="text-5xl mb-4">{icon}</span>
    <h3 className="text-base font-semibold text-textPrimary mb-1">{title}</h3>
    <p className="text-sm text-textSecondary mb-4">{description}</p>
    {action}
  </div>
);

// Toast
export const ToastContainer = ({ toasts, onRemove }: {
  toasts: Array<{ id: string; message: string; type: 'success' | 'error' | 'info' }>;
  onRemove: (id: string) => void;
}) => (
  <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 flex flex-col gap-2 w-[90vw] max-w-sm pointer-events-none">
    {toasts.map(t => (
      <div
        key={t.id}
        onClick={() => onRemove(t.id)}
        className={clsx(
          'flex items-center gap-2 px-4 py-3 rounded-full shadow-lg text-sm font-medium pointer-events-auto cursor-pointer animate-slide-up',
          t.type === 'success' && 'bg-emerald-600 text-white',
          t.type === 'error' && 'bg-red-600 text-white',
          t.type === 'info' && 'bg-primary text-white',
        )}
      >
        {t.type === 'success' && '✓ '}
        {t.type === 'error' && '✕ '}
        {t.type === 'info' && 'ℹ '}
        {t.message}
      </div>
    ))}
  </div>
);

// Rating Picker (1-5 circles)
export const RatingPicker = ({ value, onChange, label }: {
  value?: number; onChange: (v: number) => void; label?: string;
}) => (
  <div className="space-y-2">
    {label && <p className="text-sm font-medium text-textPrimary">{label}</p>}
    <div className="flex items-center gap-2">
      {[1,2,3,4,5].map(n => (
        <button
          key={n}
          onClick={() => onChange(n)}
          className={clsx(
            'w-11 h-11 rounded-full font-bold text-sm transition-all active:scale-95',
            value === n
              ? 'bg-primary text-white shadow-sm scale-110'
              : 'bg-gray-100 text-textSecondary hover:bg-primary-soft hover:text-primary'
          )}
        >
          {n}
        </button>
      ))}
    </div>
  </div>
);

// Bottom Sheet
interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
}
export const BottomSheet = ({ open, onClose, title, children }: BottomSheetProps) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-40 flex flex-col justify-end">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-surface rounded-t-3xl shadow-xl animate-slide-up max-h-[85vh] flex flex-col">
        <div className="flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 bg-gray-200 rounded-full" />
        </div>
        {title && (
          <div className="px-5 py-3 border-b border-border">
            <h3 className="text-base font-semibold text-textPrimary">{title}</h3>
          </div>
        )}
        <div className="overflow-y-auto pb-safe">{children}</div>
      </div>
    </div>
  );
};
