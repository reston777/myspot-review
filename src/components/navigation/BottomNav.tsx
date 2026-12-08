import React from 'react';
import { clsx } from 'clsx';
import { Home, BookOpen, User, PlusCircle } from 'lucide-react';
import { useApp } from '../../store/AppContext';
import type { Screen } from '../../types';

const NAV_ITEMS: { screen: Screen; label: string; icon: React.FC<{ className?: string }> }[] = [
  { screen: 'home', label: 'Jelajahi', icon: ({ className }) => <Home className={className} /> },
  { screen: 'journal', label: 'Jurnal', icon: ({ className }) => <BookOpen className={className} /> },
  { screen: 'profile', label: 'Profil', icon: ({ className }) => <User className={className} /> },
];

export function BottomNav() {
  const { screen, navigate, selectedRestaurant, startVisit, getJournalReviews } = useApp();

  const REVIEW_SCREENS: Screen[] = ['restaurant-detail', 'verification', 'arrive', 'order', 'wait', 'bite-to-rate', 'enjoy', 'leave', 'restaurant-review', 'review-summary', 'dining-story', 'publish-success'];
  const reviewActive = REVIEW_SCREENS.includes(screen);

  const handleReviewPress = () => {
    if (screen === 'restaurant-detail' && selectedRestaurant) {
      const alreadyReviewed = getJournalReviews().some(rv => rv.restaurantId === selectedRestaurant.id && !rv.isDraft);
      if (alreadyReviewed) {
        navigate('journal');
      } else {
        startVisit(selectedRestaurant);
      }
    } else if (selectedRestaurant) {
      navigate('restaurant-detail');
    } else {
      navigate('home');
    }
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-30 bg-surface border-t border-border shadow-nav pb-safe">
      <div className="max-w-lg mx-auto flex items-center justify-around px-4 py-2">
        {NAV_ITEMS.slice(0, 2).map(item => (
          <NavBtn key={item.screen} item={item} active={screen === item.screen} />
        ))}

        {/* Center CTA */}
        <button
          onClick={handleReviewPress}
          className={clsx(
            'flex flex-col items-center gap-1 px-4 py-1 min-w-[44px] transition-colors',
            reviewActive ? 'text-primary' : 'text-textSecondary'
          )}
          aria-label="Start Review"
        >
          <PlusCircle className={clsx('w-5 h-5', reviewActive && 'stroke-[2.5]')} />
          <span className={clsx('text-[10px]', reviewActive ? 'font-semibold' : 'font-medium')}>Review!</span>
        </button>

        {NAV_ITEMS.slice(2).map(item => (
          <NavBtn key={item.screen} item={item} active={screen === item.screen} />
        ))}
      </div>
    </nav>
  );
}

function NavBtn({ item, active }: { item: typeof NAV_ITEMS[0]; active: boolean }) {
  const { navigate } = useApp();
  return (
    <button
      onClick={() => navigate(item.screen)}
      className={clsx(
        'flex flex-col items-center gap-1 px-4 py-1 min-w-[44px] transition-colors',
        active ? 'text-primary' : 'text-textSecondary'
      )}
    >
      <item.icon className={clsx('w-5 h-5', active && 'stroke-[2.5]')} />
      <span className={clsx('text-[10px]', active ? 'font-semibold' : 'font-medium')}>{item.label}</span>
    </button>
  );
}
