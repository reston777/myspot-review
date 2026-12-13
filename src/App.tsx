import { AppProvider, useApp } from './store/AppContext';
import type { Screen } from './types';
import { BottomNav } from './components/navigation/BottomNav';
import { ToastContainer } from './components/ui';
import { OnboardingScreen } from './screens/OnboardingScreen';
import { LoginScreen } from './screens/LoginScreen';
import { RegisterScreen } from './screens/RegisterScreen';
import { HomeScreen } from './screens/HomeScreen';
import { RestaurantDetailScreen } from './screens/RestaurantDetailScreen';
import { VerificationScreen } from './screens/VerificationScreen';
import { ArriveScreen } from './screens/ArriveScreen';
import { OrderScreen } from './screens/OrderScreen';
import { WaitScreen } from './screens/WaitScreen';
import { BiteToRateScreen } from './screens/BiteToRateScreen';
import { EnjoyScreen } from './screens/EnjoyScreen';
import { RestaurantReviewScreen } from './screens/RestaurantReviewScreen';
import { LeaveScreen } from './screens/LeaveScreen';
import { DiningStoryScreen } from './screens/DiningStoryScreen';
import { ReviewSummaryScreen } from './screens/ReviewSummaryScreen';
import { PublishSuccessScreen } from './screens/PublishSuccessScreen';
import { JournalScreen } from './screens/JournalScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { ReviewHubScreen } from './screens/ReviewHubScreen';
import { GpsVerifyScreen } from './screens/GpsVerifyScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { NotificationsScreen } from './screens/NotificationsScreen';

const SHOW_NAV = ['home', 'journal', 'profile', 'review-hub'];

const TAB_SCREENS: Screen[] = ['home', 'journal', 'profile', 'review-hub'];
const SLIDE_UP_SCREENS: Screen[] = ['restaurant-detail', 'arrive', 'gps-verify', 'verification'];
const FULLSCREEN_SCREENS: Screen[] = ['onboarding', 'login', 'register'];

function getTransitionClass(s: Screen): string {
  if (FULLSCREEN_SCREENS.includes(s)) return 'screen-fade';
  if (TAB_SCREENS.includes(s)) return 'screen-fade';
  if (SLIDE_UP_SCREENS.includes(s)) return 'screen-slide-up';
  if (s === 'publish-success') return 'screen-scale-up';
  return 'screen-slide-right';
}

function AppInner() {
  const { screen, toasts, removeToast } = useApp();

  const renderScreen = () => {
    switch (screen) {
      case 'onboarding': return <OnboardingScreen />;
      case 'login': return <LoginScreen />;
      case 'register': return <RegisterScreen />;
      case 'home': return <HomeScreen />;
      case 'restaurant-detail': return <RestaurantDetailScreen />;
      case 'verification': return <VerificationScreen />;
      case 'arrive': return <ArriveScreen />;
      case 'order': return <OrderScreen />;
      case 'wait': return <WaitScreen />;
      case 'bite-to-rate': return <BiteToRateScreen />;
      case 'enjoy': return <EnjoyScreen />;
      case 'restaurant-review': return <RestaurantReviewScreen />;
      case 'leave': return <LeaveScreen />;
      case 'dining-story': return <DiningStoryScreen />;
      case 'review-summary': return <ReviewSummaryScreen />;
      case 'publish-success': return <PublishSuccessScreen />;
      case 'journal': return <JournalScreen />;
      case 'profile': return <ProfileScreen />;
      case 'review-hub': return <ReviewHubScreen />;
      case 'gps-verify': return <GpsVerifyScreen />;
      case 'settings': return <SettingsScreen />;
      case 'notifications': return <NotificationsScreen />;
      default: return <HomeScreen />;
    }
  };

  return (
    <div className="max-w-lg mx-auto relative min-h-screen bg-bg">
      <ToastContainer toasts={toasts} onRemove={removeToast} />
      <div key={screen} className={getTransitionClass(screen)}>
        {renderScreen()}
      </div>
      {SHOW_NAV.includes(screen) && <BottomNav />}
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppInner />
    </AppProvider>
  );
}
