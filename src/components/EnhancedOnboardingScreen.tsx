import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Label } from './ui/label';
import { Progress } from './ui/progress';
import {
  ChevronRight, ChevronLeft, Home, Zap, TrendingDown,
  DollarSign, CheckCircle, Loader2, AlertCircle,
  Calendar as CalendarIcon, FileText, Search, Check,
} from 'lucide-react';
import { toast } from 'sonner';
import { auth, db } from '../utils/firebase/firebase-init';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, updateDoc } from 'firebase/firestore';

interface EnhancedOnboardingScreenProps {
  onComplete: () => void;
}

const METRO_MANILA_AVERAGE = {
  studio: 180, oneBedroom: 300, twoBedroom: 500,
  threeBedroom: 700, fourBedroom: 900,
};

const COMMON_APPLIANCES = [
  { name: 'Air Conditioner (1.0 HP)', avgWatts: 746,  avgHours: 8,    category: 'cooling' },
  { name: 'Air Conditioner (1.5 HP)', avgWatts: 1119, avgHours: 8,    category: 'cooling' },
  { name: 'Refrigerator (Standard)',  avgWatts: 150,  avgHours: 24,   category: 'cooling' },
  { name: 'Refrigerator (Inverter)',  avgWatts: 90,   avgHours: 24,   category: 'cooling' },
  { name: 'Electric Fan (Standard)', avgWatts: 75,   avgHours: 10,   category: 'cooling' },
  { name: 'Television (LED 32")',     avgWatts: 60,   avgHours: 6,    category: 'entertainment' },
  { name: 'Television (LED 50")',     avgWatts: 100,  avgHours: 6,    category: 'entertainment' },
  { name: 'Computer/Laptop',         avgWatts: 100,  avgHours: 8,    category: 'electronics' },
  { name: 'Gaming Console (PS5/Xbox)',avgWatts: 200,  avgHours: 2,    category: 'entertainment' },
  { name: 'WiFi Router',             avgWatts: 10,   avgHours: 24,   category: 'electronics' },
  { name: 'Cellphone Charger',       avgWatts: 15,   avgHours: 4,    category: 'electronics' },
  { name: 'Rice Cooker',             avgWatts: 400,  avgHours: 1,    category: 'kitchen' },
  { name: 'Induction Cooker',        avgWatts: 1800, avgHours: 1,    category: 'kitchen' },
  { name: 'Microwave',               avgWatts: 1200, avgHours: 0.5,  category: 'kitchen' },
  { name: 'Electric Kettle',         avgWatts: 1500, avgHours: 0.25, category: 'kitchen' },
  { name: 'Air Fryer',               avgWatts: 1500, avgHours: 0.5,  category: 'kitchen' },
  { name: 'Washing Machine',         avgWatts: 500,  avgHours: 1,    category: 'appliances' },
  { name: 'Water Heater (Shower)',   avgWatts: 3500, avgHours: 0.25, category: 'appliances' },
  { name: 'Iron',                    avgWatts: 1000, avgHours: 0.5,  category: 'appliances' },
  { name: 'Hair Dryer',              avgWatts: 1600, avgHours: 0.25, category: 'appliances' },
  { name: 'LED Lights (per bulb)',   avgWatts: 10,   avgHours: 6,    category: 'lighting' },
];

const DEFAULT_RATE = '13.47';

const getOrdinal = (n: number) => {
  const s = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
};

const STEPS = [
  { id: 0, label: 'Baseline',  Icon: Home },
  { id: 1, label: 'Billing',   Icon: TrendingDown },
  { id: 2, label: 'Appliances',Icon: Zap },
  { id: 3, label: 'Budget',    Icon: DollarSign },
];

// ── Shared input class matching BillingCycleScreen ──────────────────────────
const inputClass =
  'w-full border-2 rounded-xl px-4 py-2.5 text-sm font-semibold outline-none transition-all focus:border-[#009CD1] focus:ring-1 focus:ring-[#009CD1] border-[#212529]/20 bg-white text-[#212529]';

export function EnhancedOnboardingScreen({ onComplete }: EnhancedOnboardingScreenProps) {
  const [step, setStep]       = useState(0);
  const [loading, setLoading] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  const [monthlyKwh, setMonthlyKwh] = useState('');
  const [month1, setMonth1]         = useState('');
  const [month2, setMonth2]         = useState('');
  const [month3, setMonth3]         = useState('');
  const [billingDate, setBillingDate] = useState(new Date().toISOString().split('T')[0]);
  const [step2Error, setStep2Error] = useState('');
  const [selectedAppliances, setSelectedAppliances] = useState<string[]>([]);
  const [budget, setBudget]         = useState('');
  const [kwhRate, setKwhRate]       = useState(DEFAULT_RATE);

  const totalSteps = 4;

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, user => setCurrentUser(user ?? null));
    return () => unsub();
  }, []);

  const calculateEstimatedBudget = () => {
    if (selectedAppliances.length === 0) return 3000;
    const kwh = selectedAppliances.reduce((t, name) => {
      const a = COMMON_APPLIANCES.find(x => x.name === name);
      return a ? t + (a.avgWatts * a.avgHours * 30) / 1000 : t;
    }, 0);
    return Math.round(kwh * parseFloat(kwhRate || DEFAULT_RATE));
  };

  const validateStep2 = () => {
    if (!month1 || !month2 || !month3) {
      setStep2Error('Please fill in all 3 months of consumption history.');
      return false;
    }
    if (!billingDate) {
      setStep2Error('Please select a billing cut-off date.');
      return false;
    }
    setStep2Error('');
    return true;
  };

  const handleNext = () => {
    if (step === 1 && !validateStep2()) return;
    if (step < totalSteps - 1) {
      setStep(step + 1);
      if (step === 2 && !budget) setBudget(calculateEstimatedBudget().toString());
    }
  };

  const handleBack = () => {
    if (step > 0) { setStep(step - 1); setStep2Error(''); }
  };

  const handleComplete = async () => {
    if (!currentUser) { toast.error('Not logged in. Please restart setup.'); return; }
    setLoading(true);
    try {
      const cycleDay = parseInt(billingDate.split('-')[2]);
      const data: Record<string, any> = {
        kwh_rate: parseFloat(kwhRate || DEFAULT_RATE),
        budget: parseFloat(budget || '0'),
        registered_appliances: selectedAppliances,
        onboarded: true,
        billing_history: [
          { month: -3, kwh: parseFloat(month1) },
          { month: -2, kwh: parseFloat(month2) },
          { month: -1, kwh: parseFloat(month3) },
        ],
        billing_cycle_day: cycleDay,
      };
      if (monthlyKwh) data.baseline_kwh = parseFloat(monthlyKwh);
      await updateDoc(doc(db, 'users', currentUser.uid), data);
      toast.success('Setup complete! Welcome to SmartWatts');
      onComplete();
    } catch {
      toast.error('Failed to save settings. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getDisplayDay = () => {
    if (!billingDate) return '1st';
    return getOrdinal(parseInt(billingDate.split('-')[2]));
  };

  // ── Step content ──────────────────────────────────────────────────────────

  const stepContent = [

    // ── Step 0: Baseline ──
    <CardContent key={0} className="px-6 py-5 space-y-5">
      <div className="space-y-1.5">
        <label className="text-[11px] font-black uppercase flex items-center gap-1.5 text-[#009CD1]">
          <Home className="h-3 w-3" /> Average Monthly Consumption (kWh)
        </label>
        <input
          type="number" step="1"
          value={monthlyKwh}
          onChange={e => setMonthlyKwh(e.target.value)}
          className={inputClass}
          placeholder="e.g. 180"
        />
        <p className="text-xs text-[#212529]/50 pl-1">
          Found on your Meralco bill under "Total kWh Consumed"
        </p>
      </div>

      <div className="rounded-xl border border-[#212529]/10 overflow-hidden shadow-sm">
        <div className="px-4 py-2.5 text-[10px] font-black uppercase tracking-widest text-white text-center"
          style={{ background: 'linear-gradient(135deg,#009CD1,#79e381)' }}>
          Metro Manila Average Guide (Nov 2025)
        </div>
        {[
          { label: 'Studio / 1BR (20–35 sqm)', est: '~₱2,425/mo', kwh: METRO_MANILA_AVERAGE.studio },
          { label: '2BR (40–55 sqm)',           est: '~₱4,040/mo', kwh: METRO_MANILA_AVERAGE.oneBedroom },
          { label: '3BR (60–80 sqm)',           est: '~₱6,735/mo', kwh: METRO_MANILA_AVERAGE.twoBedroom },
          { label: '4BR (90–120 sqm)',          est: '~₱9,430/mo', kwh: METRO_MANILA_AVERAGE.threeBedroom },
          { label: '5BR+ (120+ sqm)',           est: '~₱12,120+/mo', kwh: METRO_MANILA_AVERAGE.fourBedroom },
        ].map((row, i) => (
          <div key={row.label} className={`flex justify-between items-center px-4 py-3 ${i % 2 === 0 ? 'bg-white' : 'bg-[#212529]/5'}`}>
            <div>
              <p className="text-xs font-semibold text-[#212529]">{row.label}</p>
              <p className="text-[10px] text-[#212529]/50">{row.est}</p>
            </div>
            <p className="text-sm font-black text-[#009CD1]">{row.kwh} kWh/mo</p>
          </div>
        ))}
      </div>
    </CardContent>,

    // ── Step 1: Billing history + cycle ──
    <CardContent key={1} className="px-6 py-5 space-y-5">
      {/* Billing date */}
      <div className="rounded-xl border-2 border-[#30bee1]/30 bg-[#30bee1]/5 px-4 py-3.5 space-y-2">
        <label className="text-[11px] font-black uppercase flex items-center gap-1.5 text-[#009CD1]">
          <CalendarIcon className="h-3 w-3" /> Next Billing Cut-off Date
        </label>
        <input
          type="date"
          value={billingDate}
          onChange={e => setBillingDate(e.target.value)}
          className={inputClass}
          required
        />
        <div className="flex items-start gap-2 text-xs text-[#1e3a8a] bg-[#009CD1]/10 rounded-lg px-3 py-2">
          <CheckCircle className="h-3.5 w-3.5 mt-0.5 flex-shrink-0 text-[#009CD1]" />
          <span>System will auto-reset on the <strong>{getDisplayDay()}</strong> of every month.</span>
        </div>
      </div>

      {/* Bill guide */}
      <div className="rounded-xl border-2 border-[#212529]/10 bg-[#212529]/5 px-4 py-3.5">
        <div className="flex items-start gap-3">
          <div className="p-2 bg-white rounded-xl border border-[#212529]/10 flex-shrink-0">
            <FileText className="h-4 w-4 text-[#1e3a8a]" />
          </div>
          <div>
            <p className="text-xs font-black text-[#212529] flex items-center gap-1.5 mb-1">
              Check your Physical Bill <Search className="h-3 w-3 text-[#212529]/40" />
            </p>
            <p className="text-[11px] text-[#212529]/60 leading-relaxed">
              Look for the <strong className="text-[#212529]">"Consumption History"</strong> table on the left side of your Meralco bill for accurate projected readings.
            </p>
          </div>
        </div>
      </div>

      {/* 3-month history */}
      <div className="space-y-2">
        <label className="text-[11px] font-black uppercase flex items-center gap-1.5 text-[#009CD1]">
          <TrendingDown className="h-3 w-3" /> Consumption History — Last 3 Months
          <span className="text-red-500 normal-case font-black">*</span>
        </label>
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: '3 mo ago', val: month1, set: (v: string) => { setMonth1(v); setStep2Error(''); } },
            { label: '2 mo ago', val: month2, set: (v: string) => { setMonth2(v); setStep2Error(''); } },
            { label: 'Last mo',  val: month3, set: (v: string) => { setMonth3(v); setStep2Error(''); } },
          ].map(f => (
            <div key={f.label} className="space-y-1">
              <p className="text-[10px] font-bold text-[#212529]/50 uppercase tracking-widest">{f.label}</p>
              <input
                type="number" value={f.val} placeholder="kWh"
                onChange={e => f.set(e.target.value)}
                className={`${inputClass} ${step2Error && !f.val ? 'border-red-400' : ''}`}
              />
            </div>
          ))}
        </div>
      </div>

      {step2Error && (
        <div className="flex items-center gap-2 text-red-600 text-xs font-semibold bg-red-50 border border-red-200 px-3 py-2.5 rounded-xl">
          <AlertCircle className="h-4 w-4 flex-shrink-0" />
          {step2Error}
        </div>
      )}
    </CardContent>,

    // ── Step 2: Appliances ──
    <CardContent key={2} className="px-6 py-5 space-y-4">
      <div className="rounded-xl border-2 border-[#30bee1]/30 bg-[#30bee1]/5 px-4 py-2.5 text-xs font-semibold text-[#1e3a8a]">
        Nov 2025 rate: <strong>₱{kwhRate}/kWh</strong> — estimates based on average daily usage.
      </div>
      <div className="max-h-[360px] overflow-y-auto space-y-2 pr-1">
        {COMMON_APPLIANCES.map(appliance => {
          const isSelected = selectedAppliances.includes(appliance.name);
          const monthlyKwhVal = (appliance.avgWatts * appliance.avgHours * 30) / 1000;
          const monthlyCost = monthlyKwhVal * parseFloat(kwhRate || DEFAULT_RATE);
          return (
            <div
              key={appliance.name}
              onClick={() => setSelectedAppliances(
                isSelected
                  ? selectedAppliances.filter(a => a !== appliance.name)
                  : [...selectedAppliances, appliance.name]
              )}
              className="cursor-pointer"
            >
              <div
                className="rounded-xl border-2 px-3 py-2.5 flex items-center justify-between transition-all"
                style={{
                  borderColor: isSelected ? '#009CD1' : 'rgba(33,37,41,0.12)',
                  backgroundColor: isSelected ? 'rgba(0,156,209,0.06)' : 'white',
                }}
              >
                <div className="flex items-center gap-2.5">
                  <div
                    className="w-5 h-5 rounded-md border-2 flex-shrink-0 flex items-center justify-center transition-all"
                    style={{
                      borderColor: isSelected ? '#009CD1' : 'rgba(33,37,41,0.2)',
                      backgroundColor: isSelected ? '#009CD1' : 'white',
                    }}
                  >
                    {isSelected && <Check className="h-3 w-3 text-white" />}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-[#212529]">{appliance.name}</p>
                    <p className="text-[10px] text-[#212529]/50">{appliance.avgWatts}W × {appliance.avgHours}h/day</p>
                  </div>
                </div>
                <div className="text-right flex-shrink-0 ml-2">
                  <p className="text-xs font-black text-[#009CD1]">₱{monthlyCost.toFixed(0)}</p>
                  <p className="text-[10px] text-[#212529]/40">{monthlyKwhVal.toFixed(1)} kWh/mo</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      {selectedAppliances.length > 0 && (
        <div className="text-center text-xs font-bold text-[#009CD1]">
          {selectedAppliances.length} appliance{selectedAppliances.length > 1 ? 's' : ''} selected
        </div>
      )}
    </CardContent>,

    // ── Step 3: Budget ──
    <CardContent key={3} className="px-6 py-5 space-y-5">
      <div className="space-y-1.5">
        <label className="text-[11px] font-black uppercase flex items-center gap-1.5 text-[#009CD1]">
          <Zap className="h-3 w-3" /> Meralco Rate (₱/kWh)
        </label>
        <input
          type="number" step="0.01"
          value={kwhRate}
          onChange={e => setKwhRate(e.target.value)}
          className={inputClass}
          placeholder={DEFAULT_RATE}
        />
        <p className="text-[11px] text-[#212529]/50 pl-1">
          Metro Manila average for Nov 2025 is <strong className="text-[#212529]">₱{DEFAULT_RATE}/kWh</strong>.
        </p>
      </div>

      <div className="space-y-1.5">
        <label className="text-[11px] font-black uppercase flex items-center gap-1.5 text-[#009CD1]">
          <DollarSign className="h-3 w-3" /> Monthly Budget (₱)
        </label>
        <input
          type="number" step="100"
          value={budget}
          onChange={e => setBudget(e.target.value)}
          className={inputClass}
          placeholder={calculateEstimatedBudget().toString()}
        />
      </div>

      {selectedAppliances.length > 0 && (
        <div className="rounded-xl border-2 border-[#79e381]/40 bg-[#79e381]/10 px-4 py-4">
          <p className="text-[10px] font-black uppercase text-[#1e3a8a] mb-1">Estimated Monthly Cost</p>
          <p className="text-3xl font-black text-[#1e3a8a]">₱{calculateEstimatedBudget().toFixed(2)}</p>
          <p className="text-[11px] text-[#212529]/50 mt-1">
            Based on {selectedAppliances.length} appliance{selectedAppliances.length > 1 ? 's' : ''} at ₱{kwhRate}/kWh
          </p>
          <button
            type="button"
            className="mt-2 text-xs font-bold text-[#009CD1] hover:text-[#1e3a8a] transition-colors"
            onClick={() => setBudget(calculateEstimatedBudget().toString())}
          >
            Use this as my budget →
          </button>
        </div>
      )}
    </CardContent>,
  ];

  const stepIcons = [Home, TrendingDown, Zap, DollarSign];
  const stepTitles = [
    'Monthly Baseline',
    'Billing & Cycle Setup',
    'Register Appliances',
    'Set Monthly Budget',
  ];
  const stepSubs = [
    'Enter your average monthly electricity consumption.',
    'Set your billing cycle and enter your last 3 months of usage.',
    'Select the appliances you want to monitor and track.',
    'Set a realistic monthly budget to manage your spending.',
  ];

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: 'linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 50%, #ecfdf5 100%)' }}>
      <div className="w-full max-w-lg">

        {/* ── Step progress indicator — matches BillingCycleScreen ── */}
        <div className="flex items-center justify-center gap-2 mb-6 overflow-x-auto pb-1">
          {STEPS.map((s, i) => {
            const isCompleted = step > s.id;
            const isCurrent   = step === s.id;
            return (
              <div key={s.id} className="flex items-center gap-2">
                <div className="flex flex-col items-center gap-1">
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-black transition-all"
                    style={{
                      backgroundColor: isCompleted ? '#79e381' : isCurrent ? '#009CD1' : 'rgba(33,37,41,0.1)',
                      color:           isCompleted ? '#1e3a8a'  : isCurrent ? 'white'   : 'rgba(33,37,41,0.3)',
                      boxShadow:       isCurrent   ? '0 0 14px rgba(0,156,209,0.45)' : 'none',
                    }}
                  >
                    {isCompleted ? <Check className="h-3.5 w-3.5" /> : s.id + 1}
                  </div>
                  <span
                    className="text-[9px] font-bold uppercase tracking-widest"
                    style={{ color: isCurrent ? '#009CD1' : 'rgba(33,37,41,0.35)' }}
                  >
                    {s.label}
                  </span>
                </div>
                {i < STEPS.length - 1 && (
                  <div
                    className="w-8 h-0.5 mb-4 rounded-full"
                    style={{ backgroundColor: step > s.id ? '#79e381' : 'rgba(33,37,41,0.12)' }}
                  />
                )}
              </div>
            );
          })}
        </div>

        {/* ── Card — matches BillingCycleScreen card style ── */}
        <Card className="border-none shadow-2xl overflow-hidden bg-white">

          {/* Gradient header — same as BillingCycleScreen */}
          <CardHeader className="pt-6 px-6 pb-4 border-b border-[#1e3a8a]/10"
            style={{ background: 'linear-gradient(135deg, #009CD1, #79e381)' }}>
            <div className="flex items-center gap-3 mb-2">
              {(() => { const Icon = stepIcons[step]; return <Icon className="h-5 w-5 text-white/80" />; })()}
              <span className="text-[10px] font-black uppercase tracking-widest text-white/70">
                Step {step + 1} of {totalSteps}
              </span>
            </div>
            <CardTitle className="text-white text-xl font-black tracking-tight">
              {stepTitles[step]}
            </CardTitle>
            <p className="text-sm mt-1.5 text-white/85 leading-relaxed font-medium">
              {stepSubs[step]}
            </p>
            {/* Thin progress bar inside header */}
            <div className="mt-4 h-1.5 rounded-full bg-white/20 overflow-hidden">
              <div
                className="h-full rounded-full bg-white/70 transition-all duration-500"
                style={{ width: `${((step + 1) / totalSteps) * 100}%` }}
              />
            </div>
          </CardHeader>

          {stepContent[step]}
        </Card>

        {/* ── Navigation buttons ── */}
        <div className="flex gap-3 mt-4">
          {step > 0 && (
            <Button
              onClick={handleBack}
              variant="outline"
              className="flex-1 h-11 font-bold border-2 border-[#212529]/15 text-[#212529] bg-white hover:bg-[#212529]/5 rounded-xl"
            >
              <ChevronLeft className="mr-1.5 h-4 w-4" /> Back
            </Button>
          )}
          {step < totalSteps - 1 ? (
            <Button
              onClick={handleNext}
              className="flex-1 h-11 font-bold text-white border-none rounded-xl"
              style={{ background: 'linear-gradient(135deg, #1e3a8a, #009CD1)' }}
            >
              Next <ChevronRight className="ml-1.5 h-4 w-4" />
            </Button>
          ) : (
            <Button
              onClick={handleComplete}
              disabled={loading}
              className="flex-1 h-11 font-bold text-white border-none rounded-xl"
              style={{ background: 'linear-gradient(135deg, #009CD1, #79e381)' }}
            >
              {loading
                ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...</>
                : <><CheckCircle className="mr-2 h-4 w-4" /> Complete Setup</>
              }
            </Button>
          )}
        </div>

        <div className="text-center mt-3">
          <button
            onClick={onComplete}
            disabled={loading}
            className="text-xs font-semibold text-[#212529]/40 hover:text-[#009CD1] transition-colors"
          >
            Skip and finish later
          </button>
        </div>

      </div>
    </div>
  );
}