import { useState, useEffect } from 'react';

// --- Firebase Imports ---
import { auth, db } from './utils/firebase/firebase-init';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';

// --- Component Imports ---
import { WelcomeScreen } from './components/WelcomeScreen';
import { AuthScreen } from './components/AuthScreen';
import { ResetPasswordScreen } from './components/ResetPasswordScreen'; 
import { OnboardingManager } from './components/OnboardingManager'; 
import { DashboardScreen } from './components/DashboardScreen';
import { MonitoringScreen } from './components/MonitoringScreen';
import { AppliancesScreen } from './components/AppliancesScreen';
import { AnalyticsScreen } from './components/AnalyticsScreen';
import { AlertsScreen } from './components/AlertsScreen';
import { SettingsScreen } from './components/SettingsScreen';
import { Button } from './components/ui/button';
import { Toaster } from './components/ui/sonner';
import { BillingCycleProvider } from './components/BillingCycleProvider';

// --- Icon Imports ---
import {
  Home, Activity, Plug, TrendingUp, Bell, Settings, Menu, X, Zap
} from 'lucide-react';

type Screen = 'home' | 'monitoring' | 'appliances' | 'analytics' | 'alerts' | 'settings';

export default function App() {
  // --- Simplified State ---
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isOnboarded, setIsOnboarded] = useState<boolean | null>(null);
  
  // View States
  const [showWelcome, setShowWelcome] = useState(true);
  const [isResettingPassword, setIsResettingPassword] = useState(false);
  
  // Navigation State
  const [currentScreen, setCurrentScreen] = useState<Screen>('home');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  // Loading States
  const [authLoading, setAuthLoading] = useState(true);
  const [dataLoading, setDataLoading] = useState(true);

  // ==========================================
  // 1. URL INTERCEPTOR (For Password Resets)
  // ==========================================
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const mode = urlParams.get('mode');

    if (mode === 'resetPassword') {
      setIsResettingPassword(true);
      setShowWelcome(false);
    }
  }, []);

  // ==========================================
  // 2. FIREBASE AUTH & DATA LISTENER
  // ==========================================
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      setAuthLoading(false); 

      if (user) {
        setShowWelcome(false);
        setDataLoading(true);

        try {
          const userDocRef = doc(db, 'users', user.uid);
          const docSnap = await getDoc(userDocRef);

          if (docSnap.exists() && docSnap.data().onboarded === true) {
            setIsOnboarded(true);
          } else {
            setIsOnboarded(false);
          }
        } catch (error) {
          console.error('Error fetching user profile:', error);
          setIsOnboarded(false); 
        } finally {
          setDataLoading(false);
        }
      } else {
        setIsOnboarded(null);
        setDataLoading(false);
        
        if (!isResettingPassword) {
          setShowWelcome(true); 
        }
      }
    });

    return () => unsubscribe();
  }, [isResettingPassword]); 

  // --- Handlers ---
  const handleGetStarted = () => setShowWelcome(false);

  const handleLogout = async () => {
    await signOut(auth);
    setCurrentScreen('home'); 
  };

  const handleBackToLoginFromReset = () => {
    window.history.replaceState({}, document.title, window.location.pathname);
    setIsResettingPassword(false);
    setShowWelcome(false); 
  };

  // --- Navigation Items ---
  const navigationItems = [
    { id: 'home' as Screen, label: 'Home', icon: Home },
    { id: 'monitoring' as Screen, label: 'Monitoring', icon: Activity },
    { id: 'appliances' as Screen, label: 'Appliances', icon: Plug },
    { id: 'analytics' as Screen, label: 'Analytics', icon: TrendingUp },
    { id: 'alerts' as Screen, label: 'Alerts', icon: Bell },
    { id: 'settings' as Screen, label: 'Settings', icon: Settings },
  ];

  // ==========================================
  // ROUTING & RENDER LOGIC
  // ==========================================

  if (isResettingPassword) {
    return <ResetPasswordScreen onBackToLogin={handleBackToLoginFromReset} />;
  }

  if (authLoading || dataLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50">
        <div className="w-16 h-16 bg-gradient-to-br from-[#009cd1] to-[#79e381] rounded-2xl flex items-center justify-center mx-auto mb-4 animate-pulse shadow-lg shadow-[#009cd1]/20">
          <Zap className="w-8 h-8 text-white" />
        </div>
        <p className="text-[#64748B] font-bold tracking-widest text-xs uppercase animate-pulse">Loading SmartWatts...</p>
      </div>
    );
  }

  if (!currentUser) {
    if (showWelcome) {
      return <WelcomeScreen onGetStarted={handleGetStarted} />;
    }
    return <AuthScreen onAuthSuccess={() => {}} />; 
  }

  if (isOnboarded === false) {
    return (
      <OnboardingManager 
        onComplete={() => {
          setIsOnboarded(true); 
        }} 
      />
    );
  }

  return (
    <BillingCycleProvider>
      <div className="min-h-screen bg-slate-50 font-sans">
        <Toaster />
        
        {/* ── Mobile Header ── */}
        <div className="lg:hidden bg-white border-b border-slate-100 px-4 py-3 flex items-center justify-between sticky top-0 z-50 shadow-sm">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center shadow-sm bg-gradient-to-br from-[#009cd1] to-[#79e381]">
              <Zap className="w-4 h-4 text-white" />
            </div>
            <span className="text-lg font-black tracking-tight text-[#0F172A]">
              SmartWatts
            </span>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="text-[#64748B] hover:text-[#0F172A]"
          >
            {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </Button>
        </div>

        {/* ── Mobile Menu ── */}
        {isMobileMenuOpen && (
          <div className="lg:hidden fixed inset-0 top-[61px] bg-white z-40 p-4 shadow-xl">
            <nav className="space-y-2">
              {navigationItems.map((item) => {
                const Icon = item.icon;
                const isActive = currentScreen === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setCurrentScreen(item.id);
                      setIsMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all font-bold ${
                      isActive
                        ? 'bg-gradient-to-r from-[#009cd1] to-[#79e381] text-white shadow-md'
                        : 'text-[#64748B] hover:bg-slate-50 hover:text-[#0F172A]'
                    }`}
                  >
                    <Icon className={`h-5 w-5 ${isActive ? 'text-white' : ''}`} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        )}

        <div className="flex">
          {/* ── Desktop Sidebar ── */}
          <aside className="hidden lg:flex flex-col w-64 bg-white border-r border-slate-100 min-h-screen sticky top-0">
            <div className="p-6">
              
              {/* Premium Logo Section */}
              <div className="flex items-center gap-3 mb-10">
                <div className="w-11 h-11 rounded-xl flex items-center justify-center shadow-lg bg-gradient-to-br from-[#009cd1] to-[#79e381] shadow-[#009cd1]/20">
                  <Zap className="w-5 h-5 text-white" />
                </div>
                <div>
                  <div className="text-xl font-black tracking-tight text-[#0F172A]">
                    SmartWatts
                  </div>
                  <div className="text-[10px] font-extrabold uppercase tracking-widest text-[#009cd1]">Energy Monitor</div>
                </div>
              </div>

              {/* Navigation Links */}
              <nav className="space-y-1.5">
                {navigationItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = currentScreen === item.id;
                  
                  return (
                    <button
                      key={item.id}
                      onClick={() => setCurrentScreen(item.id)}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-bold ${
                        isActive
                          ? 'bg-gradient-to-r from-[#009cd1] to-[#79e381] text-white shadow-md shadow-[#009cd1]/20'
                          : 'text-[#64748B] hover:bg-slate-50 hover:text-[#0F172A]'
                      }`}
                    >
                      <Icon className={`h-5 w-5 ${isActive ? 'text-white' : 'text-[#64748B]'}`} />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
          </aside>

          {/* ── Main Content Area ── */}
          <main className="flex-1 p-4 lg:p-8 max-w-7xl mx-auto w-full pb-24 lg:pb-8">
            {currentScreen === 'home' && <DashboardScreen onNavigate={setCurrentScreen} />}
            {currentScreen === 'monitoring' && <MonitoringScreen />}
            {currentScreen === 'appliances' && <AppliancesScreen />}
            {currentScreen === 'analytics' && <AnalyticsScreen />}
            {currentScreen === 'alerts' && <AlertsScreen />}
            {currentScreen === 'settings' && <SettingsScreen onLogout={handleLogout} />}
          </main>
        </div>

        {/* ── Mobile Bottom Navigation ── */}
        <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-md border-t border-slate-100 px-2 py-2 grid grid-cols-5 gap-1 pb-safe">
          {navigationItems.slice(0, 5).map((item) => {
            const Icon = item.icon;
            const isActive = currentScreen === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setCurrentScreen(item.id)}
                className={`flex flex-col items-center justify-center gap-1 py-2 px-1 rounded-xl transition-colors ${
                  isActive
                    ? 'text-[#009cd1] bg-[#009cd1]/10'
                    : 'text-[#64748B] hover:bg-slate-50'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span className="text-[10px] font-bold tracking-tight">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </BillingCycleProvider>
  );
}