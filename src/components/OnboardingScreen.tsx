import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { 
  ChevronRight, Zap, DollarSign, Lightbulb, 
  Bell, BarChart, Loader2, CheckCircle, Flag 
} from 'lucide-react';
import { toast } from 'sonner';

// --- Firebase Imports ---
import { auth, db } from '../utils/firebase/firebase-init';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, updateDoc } from 'firebase/firestore';

interface OnboardingScreenProps {
  onComplete: () => void;
}

const tourSteps = [
  {
    icon: Zap,
    title: 'Real-time Monitoring',
    description: 'Track voltage, current, power, and energy consumption in real-time for each appliance and your entire household.',
  },
  {
    icon: BarChart,
    title: 'Smart Analytics',
    description: 'View detailed graphs and charts showing daily, weekly, and monthly trends of your electricity usage.',
  },
  {
    icon: DollarSign,
    title: 'Bill Projection',
    description: 'Get accurate projections of your electricity bill based on your current consumption patterns.',
  },
  {
    icon: Lightbulb,
    title: 'Smart Control',
    description: 'Remotely control your appliances and set automatic cut-off thresholds to prevent overconsumption.',
  },
  {
    icon: Bell,
    title: 'Instant Alerts',
    description: 'Receive notifications when thresholds are exceeded or abnormal consumption patterns are detected.',
  },
];

// ── Shared input class matching EnhancedOnboardingScreen ──
const inputClass =
  'w-full border-2 rounded-xl px-4 py-2.5 text-sm font-semibold outline-none transition-all focus:border-[#009CD1] focus:ring-1 focus:ring-[#009CD1] border-[#212529]/20 bg-white text-[#212529]';

export function OnboardingScreen({ onComplete }: OnboardingScreenProps) {
  const [step, setStep] = useState(0);
  const [kwhRate, setKwhRate] = useState('13.47'); // Updated to match Nov 2025 default
  const [budget, setBudget] = useState('3000');
  const [loading, setLoading] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  const totalSteps = tourSteps.length + 1; // 1 setup step + 5 tour steps

  // --- Listen for Auth changes ---
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
    });
    return () => unsubscribe();
  }, []);

  const handleSetupComplete = async () => {
    if (!currentUser) {
      toast.error('User not found. Please log in again.');
      return;
    }

    setLoading(true);
    try {
      const userDocRef = doc(db, 'users', currentUser.uid);

      await updateDoc(userDocRef, {
        kwh_rate: parseFloat(kwhRate),
        budget: parseFloat(budget),
        onboarded: true,
      });
      
      toast.success('Setup complete! Welcome to SmartWatts');
      onComplete();
    } catch (error) {
      console.error('Failed to save settings:', error);
      toast.error('Failed to save settings. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const isTour = step > 0;
  const currentTourStep = isTour ? tourSteps[step - 1] : null;
  const Icon = isTour && currentTourStep ? currentTourStep.icon : Flag;
  const title = isTour ? currentTourStep?.title : 'Welcome to SmartWatts!';
  const description = isTour ? currentTourStep?.description : "Let's set your base preferences before taking a quick tour of the features.";

  return (
    <div className="min-h-screen flex items-center justify-center p-4" 
         style={{ background: 'linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 50%, #ecfdf5 100%)' }}>
      
      <div className="w-full max-w-lg">
        <Card className="border-none shadow-2xl overflow-hidden bg-white">
          
          {/* ── Gradient Header ── */}
          <CardHeader className="pt-6 px-6 pb-4 border-b border-[#1e3a8a]/10"
            style={{ background: 'linear-gradient(135deg, #009CD1, #79e381)' }}>
            <div className="flex items-center gap-3 mb-2">
              <Icon className="h-5 w-5 text-white/80" />
              <span className="text-[10px] font-black uppercase tracking-widest text-white/70">
                Step {step + 1} of {totalSteps}
              </span>
            </div>
            <CardTitle className="text-white text-xl font-black tracking-tight">
              {title}
            </CardTitle>
            <p className="text-sm mt-1.5 text-white/85 leading-relaxed font-medium">
              {description}
            </p>
            {/* Embedded Progress bar */}
            <div className="mt-4 h-1.5 rounded-full bg-white/20 overflow-hidden">
              <div
                className="h-full rounded-full bg-white/90 transition-all duration-500"
                style={{ width: `${((step + 1) / totalSteps) * 100}%` }}
              />
            </div>
          </CardHeader>

          {/* ── Card Content ── */}
          <CardContent className="px-6 py-6 space-y-5">
            
            {step === 0 ? (
              // ── Step 0: Setup Form ──
              <>
                <div className="space-y-1.5">
                  <label className="text-[11px] font-black uppercase flex items-center gap-1.5 text-[#009CD1]">
                    <Zap className="h-3 w-3" /> Your Meralco kWh Rate (₱)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={kwhRate}
                    onChange={(e) => setKwhRate(e.target.value)}
                    placeholder="13.47"
                    className={inputClass}
                  />
                  <p className="text-[11px] text-[#212529]/50 pl-1">
                    Check your latest Meralco bill for your exact rate. As of Nov 2025, the average rate is <strong className="text-[#212529]">₱13.47 per kWh</strong>.
                  </p>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-black uppercase flex items-center gap-1.5 text-[#009CD1]">
                    <DollarSign className="h-3 w-3" /> Monthly Budget Target (₱)
                  </label>
                  <input
                    type="number"
                    step="100"
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                    placeholder="3000"
                    className={inputClass}
                  />
                  <p className="text-[11px] text-[#212529]/50 pl-1">
                    Set a monthly budget to get smart alerts when you're approaching your limit.
                  </p>
                </div>
              </>
            ) : (
              // ── Steps 1-5: Tour Visuals ──
              <div className="py-6 flex justify-center items-center">
                <div className="relative w-36 h-36 flex items-center justify-center rounded-full bg-white shadow-[0_0_40px_rgba(0,156,209,0.15)] border border-[#009CD1]/10">
                  {/* Subtle pulsing background behind the icon */}
                  <div className="absolute inset-0 rounded-full animate-ping opacity-20" 
                       style={{ background: 'linear-gradient(135deg, #009CD1, #79e381)' }}></div>
                  <Icon className="w-16 h-16 text-[#009CD1] relative z-10 drop-shadow-md" />
                </div>
              </div>
            )}

            {/* ── Navigation Buttons ── */}
            <div className="flex flex-col gap-3 pt-2">
              {step < totalSteps - 1 ? (
                <Button
                  onClick={() => setStep(step + 1)}
                  className="w-full h-11 font-bold text-white border-none rounded-xl"
                  style={{ background: 'linear-gradient(135deg, #1e3a8a, #009CD1)' }}
                >
                  {step === 0 ? 'Start Quick Tour' : 'Next Feature'} 
                  <ChevronRight className="ml-1.5 h-4 w-4" />
                </Button>
              ) : (
                <Button
                  onClick={handleSetupComplete}
                  disabled={loading}
                  className="w-full h-11 font-bold text-white border-none rounded-xl shadow-lg shadow-[#79e381]/30 hover:scale-[1.02] transition-transform"
                  style={{ background: 'linear-gradient(135deg, #009CD1, #79e381)' }}
                >
                  {loading ? (
                    <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...</>
                  ) : (
                    <><CheckCircle className="mr-2 h-5 w-5" /> Let's Get Started</>
                  )}
                </Button>
              )}

              {step > 0 && step < totalSteps - 1 && (
                <Button
                  onClick={handleSetupComplete}
                  disabled={loading}
                  variant="outline"
                  className="w-full h-11 font-bold border-2 border-[#212529]/15 text-[#212529] bg-white hover:bg-[#212529]/5 rounded-xl"
                >
                  Skip Tour
                </Button>
              )}
            </div>

          </CardContent>
        </Card>
      </div>
    </div>
  );
}