import { useState, useEffect } from 'react';
import { WelcomeScreen } from './components/WelcomeScreen';
import { AuthScreen } from './components/AuthScreen';
import { BaselineSetupDialog } from './components/BaselineSetupDialog';
import { EnhancedOnboardingScreen } from './components/EnhancedOnboardingScreen';
import { OnboardingScreen } from './components/OnboardingScreen';
import { DashboardScreen } from './components/DashboardScreen';
import { MonitoringScreen } from './components/MonitoringScreen';
import { AppliancesScreen } from './components/AppliancesScreen';
import { AnalyticsScreen } from './components/AnalyticsScreen';
import { AlertsScreen } from './components/AlertsScreen';
import { SettingsScreen } from './components/SettingsScreen';
import { Button } from './components/ui/button';
import { Toaster } from './components/ui/sonner';
import {
  Home,
  Activity,
  Plug,
  TrendingUp,
  Bell,
  Settings,
  Menu,
  X,
  Zap,
} from 'lucide-react';
import { authAPI, setAuthToken, userAPI } from './utils/api';

type Screen = 'home' | 'monitoring' | 'appliances' | 'analytics' | 'alerts' | 'settings';

export default function App() {
  const [showWelcome, setShowWelcome] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [showBaselineDialog, setShowBaselineDialog] = useState(false);
  const [showEnhancedOnboarding, setShowEnhancedOnboarding] = useState(false);
  const [needsOnboarding, setNeedsOnboarding] = useState(false);
  const [currentScreen, setCurrentScreen] = useState<Screen>('home');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const session = await authAPI.getSession();
      if (session?.access_token) {
        setAuthToken(session.access_token);
        setIsAuthenticated(true);

        // Check if user needs onboarding
        const profile = await userAPI.getProfile();
        if (!profile.profile?.onboarded) {
          setNeedsOnboarding(true);
        }
      } else {
        // No session, show welcome screen
        setShowWelcome(true);
      }
    } catch (error) {
      console.error('Auth check failed:', error);
      setShowWelcome(true);
    } finally {
      setLoading(false);
    }
  };

  const handleGetStarted = () => {
    setShowWelcome(false);
    setShowAuth(true);
  };

  const handleAuthSuccess = async (user: any, isNewUser: boolean) => {
    setShowAuth(false);
    setIsAuthenticated(true);
    
    // Show baseline dialog for new users after login
    if (isNewUser) {
      setShowBaselineDialog(true);
    } else {
      // Existing users might not have completed onboarding
      try {
        const profile = await userAPI.getProfile();
        if (!profile.profile?.onboarded) {
          setShowBaselineDialog(true);
        }
      } catch (error) {
        console.error('Failed to check onboarding status:', error);
      }
    }
  };

  const handleSetupBaseline = () => {
    setShowBaselineDialog(false);
    setShowEnhancedOnboarding(true);
  };

  const handleSkipBaseline = () => {
    setShowBaselineDialog(false);
    setNeedsOnboarding(false);
  };

  const handleEnhancedOnboardingComplete = () => {
    setShowEnhancedOnboarding(false);
    setNeedsOnboarding(false);
  };

  const handleOnboardingComplete = () => {
    setNeedsOnboarding(false);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setShowWelcome(true);
    setCurrentScreen('home');
  };

  const navigationItems = [
    { id: 'home' as Screen, label: 'Home', icon: Home },
    { id: 'monitoring' as Screen, label: 'Monitoring', icon: Activity },
    { id: 'appliances' as Screen, label: 'Appliances', icon: Plug },
    { id: 'analytics' as Screen, label: 'Analytics', icon: TrendingUp },
    { id: 'alerts' as Screen, label: 'Alerts', icon: Bell },
    { id: 'settings' as Screen, label: 'Settings', icon: Settings },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-green-500 rounded-2xl flex items-center justify-center mx-auto mb-4 animate-pulse">
            <Zap className="w-8 h-8 text-white" />
          </div>
          <p className="text-muted-foreground">Loading SmartWatts...</p>
        </div>
      </div>
    );
  }

  if (showWelcome) {
    return <WelcomeScreen onGetStarted={handleGetStarted} />;
  }

  if (showAuth) {
    return <AuthScreen onAuthSuccess={handleAuthSuccess} />;
  }

  if (showEnhancedOnboarding) {
    return <EnhancedOnboardingScreen onComplete={handleEnhancedOnboardingComplete} />;
  }

  if (!isAuthenticated) {
    return <AuthScreen onAuthSuccess={handleAuthSuccess} />;
  }

  if (needsOnboarding) {
    return <OnboardingScreen onComplete={handleOnboardingComplete} />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Toaster />
      
      {/* Mobile Header */}
      <div className="lg:hidden bg-white border-b px-4 py-3 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-green-500 rounded-lg flex items-center justify-center">
            <Zap className="w-5 h-5 text-white" />
          </div>
          <span className="text-lg">SmartWatts</span>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        >
          {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </Button>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 top-[57px] bg-white z-40 p-4">
          <nav className="space-y-2">
            {navigationItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setCurrentScreen(item.id);
                    setIsMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                    currentScreen === item.id
                      ? 'bg-blue-50 text-blue-600'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      )}

      <div className="flex">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block w-64 bg-white border-r min-h-screen sticky top-0">
          <div className="p-6">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-green-500 rounded-xl flex items-center justify-center">
                <Zap className="w-6 h-6 text-white" />
              </div>
              <div>
                <div className="text-xl">SmartWatts</div>
                <div className="text-xs text-muted-foreground">Energy Monitor</div>
              </div>
            </div>

            <nav className="space-y-2">
              {navigationItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => setCurrentScreen(item.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                      currentScreen === item.id
                        ? 'bg-blue-50 text-blue-600'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-4 lg:p-8 max-w-7xl mx-auto w-full">
          {currentScreen === 'home' && <DashboardScreen onNavigate={setCurrentScreen} />}
          {currentScreen === 'monitoring' && <MonitoringScreen />}
          {currentScreen === 'appliances' && <AppliancesScreen />}
          {currentScreen === 'analytics' && <AnalyticsScreen />}
          {currentScreen === 'alerts' && <AlertsScreen />}
          {currentScreen === 'settings' && <SettingsScreen onLogout={handleLogout} />}
        </main>
      </div>

      {/* Baseline Setup Dialog */}
      <BaselineSetupDialog
        open={showBaselineDialog}
        onSetupNow={handleSetupBaseline}
        onSkip={handleSkipBaseline}
      />

      {/* Mobile Bottom Navigation */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t px-2 py-2 grid grid-cols-5 gap-1">
        {navigationItems.slice(0, 5).map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => setCurrentScreen(item.id)}
              className={`flex flex-col items-center gap-1 py-2 px-1 rounded-lg transition-colors ${
                currentScreen === item.id
                  ? 'text-blue-600 bg-blue-50'
                  : 'text-gray-600'
              }`}
            >
              <Icon className="h-5 w-5" />
              <span className="text-xs">{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}