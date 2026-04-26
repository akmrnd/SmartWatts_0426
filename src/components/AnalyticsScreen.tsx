import { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Progress } from './ui/progress';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer, Cell, ComposedChart, Line, ReferenceLine, PieChart, Pie
} from 'recharts';
import { 
  Loader2, AlertCircle, X, Zap, Lightbulb, Leaf, Info, ZapOff, PieChart as PieChartIcon, Trophy, Tv, SlidersHorizontal, TrendingUp, TrendingDown, Minus, Activity
} from 'lucide-react';
import { auth, db } from '../utils/firebase/firebase-init';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, onSnapshot, collection, query, where, orderBy } from 'firebase/firestore';

// ==========================================
// MAIN ANALYTICS SCREEN
// ==========================================
const DEFAULT_MERALCO_RATE = 11.90;
const APPLIANCE_COLORS = ['#009CD1', '#79e381', '#30bee1', '#1e3a8a', '#6ee7b7'];

const COMMON_APPLIANCES = [
  { name: "Inverter Aircon (1.5HP)", watts: 1100 },
  { name: "Standard Aircon (1HP)", watts: 900 },
  { name: "Electric Fan", watts: 65 },
  { name: "Smart TV (55\")", watts: 120 },
  { name: "Desktop PC", watts: 250 },
  { name: "Refrigerator", watts: 150 },
  { name: "Washing Machine", watts: 500 },
  { name: "Rice Cooker", watts: 400 }
];

interface UserProfile { budget?: number; kwh_rate?: number; }
interface MainlineReading { energy?: number; power?: number; timestamp: any; }
interface ApplianceData { id: string; name: string; energy?: number; power?: number; }
interface DailyDataPoint { time: string; rawDate: Date; power: number; energy: number; cost: number; trend?: number; }

function calculateBill(energyKWh: number, ratePerKWh: number): number { return energyKWh * ratePerKWh; }

const formatToPhTime = (date: Date, period: 'day' | 'week' | 'month') => {
  if (period === 'day') return date.toLocaleTimeString('en-US', { hour: 'numeric', hour12: true, timeZone: 'Asia/Manila' });
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'Asia/Manila' });
};

function applyLinearRegression(data: DailyDataPoint[], key: 'energy' | 'power'): DailyDataPoint[] {
  const n = data.length;
  if (n <= 1) return data;
  let sumX = 0, sumY = 0, sumXY = 0, sumXX = 0;
  data.forEach((point, i) => { const y = point[key] || 0; sumX += i; sumY += y; sumXY += i * y; sumXX += i * i; });
  const denominator = (n * sumXX - sumX * sumX);
  if (denominator === 0) return data.map(p => ({ ...p, trend: 0 }));
  const m = (n * sumXY - sumX * sumY) / denominator;
  const b = (sumY - m * sumX) / n;
  return data.map((point, i) => ({ ...point, trend: Math.max(0, parseFloat((m * i + b).toFixed(3))) }));
}

// ── Design tokens mirroring WelcomeScreen / DashboardScreen ──
const lightFrostStyle: React.CSSProperties = {
  background: 'rgba(255, 255, 255, 0.75)',
  backdropFilter: 'blur(12px)',
  WebkitBackdropFilter: 'blur(12px)',
  borderColor: 'rgba(255, 255, 255, 0.7)',
  borderWidth: '1px',
  borderStyle: 'solid',
  boxShadow: '0 4px 24px rgba(0,156,209,0.07)',
};

const CustomChartTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="p-3 rounded-xl shadow-xl text-xs min-w-[150px]"
        style={{ background: 'rgba(255,255,255,0.97)', border: '1px solid rgba(0,156,209,0.15)' }}>
        <p className="font-bold text-[#1e3a8a] mb-2 border-b pb-1" style={{ borderColor: 'rgba(0,156,209,0.1)' }}>{label}</p>
        {payload.map((p: any, i: number) => (
          <div key={i} className="flex items-center justify-between gap-4 mb-1">
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: p.color }} />
              <span className="text-[#212529]/60 font-medium">{p.name}:</span>
            </div>
            <span className="font-bold text-[#212529]">
              {p.value} {p.name.includes('Power') ? 'W' : p.name.includes('Energy') ? 'kWh' : ''}
            </span>
          </div>
        ))}
        <div className="mt-2 pt-2 border-t -mx-3 -mb-3 p-3 rounded-b-xl flex items-center justify-between"
          style={{ borderColor: 'rgba(0,156,209,0.1)', background: 'rgba(121,227,129,0.1)' }}>
          <span className="font-bold" style={{ color: '#79e381' }}>Est. Cost:</span>
          <span className="font-black text-sm" style={{ color: '#009CD1' }}>₱{data.cost?.toFixed(2) || '0.00'}</span>
        </div>
      </div>
    );
  }
  return null;
};

const getPhEquivalents = (savings: number) => {
  if (savings <= 0) return "Move the sliders to discover your savings.";
  if (savings < 20) return `That's an extra jeepney ride (₱15)!`;
  if (savings < 80) return `That saves you enough for ${Math.floor(savings / 10)} fresh eggs.`;
  if (savings < 200) return `That equates to ${Math.floor(savings / 60)} kilos of rice!`;
  if (savings < 500) return `That buys you ${Math.floor(savings / 85)} loaves of bread!`;
  if (savings < 1000) return `That's enough to cover ${Math.floor(savings / 60)} kilos of rice for the family!`;
  return `That's a significant ₱${savings.toFixed(0)} added back to your grocery budget!`;
};

export function AnalyticsScreen() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [period, setPeriod] = useState<'day' | 'week' | 'month'>('week');
  const [rawReadings, setRawReadings] = useState<MainlineReading[]>([]);
  const [appliances, setAppliances] = useState<ApplianceData[]>([]);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(false);
  const [showBanner, setShowBanner] = useState(() => localStorage.getItem('hideSmartWattsBanner') !== 'true');

  const [selectedAppIndex, setSelectedAppIndex] = useState(0);
  const [appReductionHrs, setAppReductionHrs] = useState(0);
  const [standbyReduction, setStandbyReduction] = useState(0);

  const effectiveRate = profile?.kwh_rate || DEFAULT_MERALCO_RATE;

  useEffect(() => { const unsub = onAuthStateChanged(auth, setCurrentUser); return () => unsub(); }, []);

  useEffect(() => {
    if (!currentUser) return;
    const unsub = onSnapshot(doc(db, 'users', currentUser.uid), (docSnap) => {
      if (docSnap.exists()) setProfile({ budget: docSnap.data().budget || 2000, kwh_rate: docSnap.data().kwh_rate });
    });
    const qApp = query(collection(db, 'users', currentUser.uid, 'appliances'));
    const unsubApp = onSnapshot(qApp, (snapshot) => {
      setAppliances(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as ApplianceData)));
    });
    return () => { unsub(); unsubApp(); };
  }, [currentUser]);

  useEffect(() => {
    if (!currentUser) return;
    setLoading(true);
    let days = period === 'week' ? 7 : period === 'month' ? 30 : 1;
    const startDate = new Date(); startDate.setDate(startDate.getDate() - days); startDate.setHours(0, 0, 0, 0);
    const q = query(collection(db, 'users', currentUser.uid, 'mainline_readings'), where('timestamp', '>=', startDate), orderBy('timestamp', 'asc'));
    const unsub = onSnapshot(q, (snapshot) => {
      setRawReadings(snapshot.docs.map(d => d.data() as MainlineReading));
      setLoading(false);
    });
    return () => unsub();
  }, [currentUser, period]);

  const { chartData, summary, insights, applianceDistribution, actualSpanInDays } = useMemo(() => {
    const dailyMap = new Map<string, { readings: MainlineReading[], dateObj: Date }>();
    let tou = { Morning: 0, Afternoon: 0, Evening: 0, Night: 0 };
    let lowestNightPower = Infinity;
    let peakDemand = 0;

    for (const reading of rawReadings) {
      if (reading.energy === undefined || !reading.timestamp) continue;
      const date = reading.timestamp.toDate ? reading.timestamp.toDate() : new Date(reading.timestamp);
      const pwr = reading.power || 0;
      if (pwr > peakDemand) peakDemand = pwr;
      const hour = date.getHours();
      if (hour >= 6 && hour < 12) tou.Morning += pwr;
      else if (hour >= 12 && hour < 18) tou.Afternoon += pwr;
      else if (hour >= 18 && hour < 24) tou.Evening += pwr;
      else { tou.Night += pwr; if (pwr > 0 && pwr < lowestNightPower) lowestNightPower = pwr; }
      const d = new Date(date);
      if (period === 'day') d.setMinutes(0, 0, 0); else d.setHours(0, 0, 0, 0);
      const key = d.toISOString();
      if (!dailyMap.has(key)) dailyMap.set(key, { readings: [], dateObj: d });
      dailyMap.get(key)!.readings.push(reading);
    }

    let processedData: DailyDataPoint[] = [];
    let totalKwh = 0;
    const now = new Date();

    if (period === 'day') {
      for (let i = 0; i < 24; i++) {
        const d = new Date(now); d.setHours(i, 0, 0, 0);
        processedData.push({ time: formatToPhTime(d, 'day'), rawDate: d, power: 0, energy: 0, cost: 0 });
      }
    } else {
      const daysCount = period === 'week' ? 7 : 30;
      for (let i = daysCount - 1; i >= 0; i--) {
        const d = new Date(now); d.setDate(d.getDate() - i); d.setHours(0, 0, 0, 0);
        processedData.push({ time: formatToPhTime(d, period), rawDate: d, power: 0, energy: 0, cost: 0 });
      }
    }

    dailyMap.forEach(({ readings, dateObj }) => {
      if (readings.length === 0) return;
      const kwh = Math.max(0, (readings[readings.length - 1].energy || 0) - (readings[0].energy || 0));
      const powerSum = readings.reduce((sum, r) => sum + (r.power || 0), 0);
      const avgPower = parseFloat((powerSum / readings.length).toFixed(2));
      const energy = parseFloat(kwh.toFixed(3));
      const cost = calculateBill(kwh, effectiveRate);
      totalKwh += kwh;
      const targetTimeStr = formatToPhTime(dateObj, period);
      const matchIndex = processedData.findIndex(p => p.time === targetTimeStr);
      if (matchIndex !== -1) { processedData[matchIndex].power = avgPower; processedData[matchIndex].energy = energy; processedData[matchIndex].cost = cost; }
    });

    processedData.sort((a, b) => a.rawDate.getTime() - b.rawDate.getTime());
    processedData = applyLinearRegression(processedData, period === 'day' ? 'power' : 'energy');

    let dataSpanDays = period === 'day' ? 1 : period === 'week' ? 7 : 30;
    if (rawReadings.length > 1 && rawReadings[rawReadings.length - 1].timestamp.toDate && rawReadings[0].timestamp.toDate) {
      dataSpanDays = Math.max(1, (rawReadings[rawReadings.length - 1].timestamp.toDate().getTime() - rawReadings[0].timestamp.toDate().getTime()) / (1000 * 3600 * 24));
    }

    const totalTouPower = tou.Morning + tou.Afternoon + tou.Evening + tou.Night;
    const timeOfUseArray = totalTouPower === 0 ? [] : [
      { name: 'Morning', value: parseFloat(((tou.Morning / totalTouPower) * 100).toFixed(1)) },
      { name: 'Afternoon', value: parseFloat(((tou.Afternoon / totalTouPower) * 100).toFixed(1)) },
      { name: 'Evening', value: parseFloat(((tou.Evening / totalTouPower) * 100).toFixed(1)) },
      { name: 'Night', value: parseFloat(((tou.Night / totalTouPower) * 100).toFixed(1)) },
    ];
    const highestPeriod = [...timeOfUseArray].sort((a, b) => b.value - a.value)[0]?.name || "Day";
    const standbyCost = lowestNightPower !== Infinity && lowestNightPower > 0 ? calculateBill((lowestNightPower / 1000) * 24 * 30, effectiveRate) : 0;
    const dist = appliances.map(app => ({ name: app.name || 'Unknown', value: app.energy || app.power || 0 })).filter(d => d.value > 0).sort((a, b) => b.value - a.value);

    let behaviorTip = "Awaiting hardware data connection...";
    if (totalKwh > 0) {
      if (highestPeriod === "Morning") behaviorTip = "Most of your electricity is used in the Morning. Try doing heavy chores later in the day to save energy.";
      else if (highestPeriod === "Afternoon") behaviorTip = "Most of your electricity is used in the Afternoon. Try using electric fans instead of AC to lower your bill.";
      else if (highestPeriod === "Evening") behaviorTip = "Most of your electricity is used in the Evening. Avoid using heavy appliances at the same time.";
      else behaviorTip = "Most of your electricity is used at Night. Make sure heavy appliances are turned off while you sleep.";
    }
    let standbyRec = "Awaiting hardware data connection...";
    if (totalKwh > 0) {
      if (standbyCost > 500) standbyRec = "High standby drain detected! Use smart power strips to completely cut off entertainment centers and unused chargers.";
      else if (standbyCost > 100) standbyRec = "Unplug unused electronics at night to reduce baseline costs.";
      else standbyRec = "Excellent job! Your baseline standby consumption is very low, optimizing your overall savings.";
    }

    return { chartData: processedData, summary: { totalKwh, totalCost: calculateBill(totalKwh, effectiveRate), peakDemand }, insights: { highestPeriod, standbyCost, behaviorTip, standbyRec }, applianceDistribution: dist, actualSpanInDays: dataSpanDays };
  }, [rawReadings, period, appliances, effectiveRate]);

  const budget = profile?.budget || 2000;
  const periodMultiplier = period === 'day' ? 1 : period === 'week' ? 7 : 30;
  const selectedPeriodBudget = period === 'day' ? budget / 30 : period === 'week' ? (budget / 30) * 7 : budget;
  const projectedPeriodBill = calculateBill((summary.totalKwh / actualSpanInDays) * periodMultiplier, effectiveRate);
  const rawBudgetPercent = selectedPeriodBudget > 0 ? (projectedPeriodBill / selectedPeriodBudget) * 100 : 0;
  const budgetPercentCapped = Math.min(rawBudgetPercent, 100);
  const currentDailyAvgKWh = summary.totalKwh / actualSpanInDays;
  const targetDailyAvgKWh = budget / effectiveRate / 30;
  const isOverPace = currentDailyAvgKWh > targetDailyAvgKWh && summary.totalKwh > 0;
  const forecastTitle = period === 'day' ? "Today's Budget Forecast" : period === 'week' ? "7-Day Budget Forecast" : "30-Day Budget Forecast";
  const dailyBudgetTargetKWh = budget / effectiveRate / 30;
  const chartTargetReference = period === 'day' ? dailyBudgetTargetKWh / 24 : dailyBudgetTargetKWh;

  // ── SmartWatts-branded theme (mirrors DashboardScreen exactly) ──
  const getTheme = () => {
    if (summary.totalKwh === 0) return { label: "Awaiting Data", softBg: "bg-slate-100", iconColor: "text-slate-400", gradientStyle: { background: 'linear-gradient(135deg, #94a3b8, #64748b)' } as React.CSSProperties };
    if (rawBudgetPercent >= 100) return { label: "Over Limit", softBg: "bg-[#E11D48]/10", iconColor: "text-[#E11D48]", gradientStyle: { background: 'linear-gradient(135deg, #E11D48, #881337)' } as React.CSSProperties };
    if (rawBudgetPercent >= 80) return { label: "Near Limit", softBg: "bg-[#F59E0B]/10", iconColor: "text-[#F59E0B]", gradientStyle: { background: 'linear-gradient(135deg, #F59E0B, #B45309)' } as React.CSSProperties };
    return { label: "Good", softBg: "bg-[#79e381]/10", iconColor: "text-[#009CD1]", gradientStyle: { background: 'linear-gradient(135deg, #009CD1 0%, #79e381 100%)' } as React.CSSProperties };
  };
  const theme = getTheme();

  const getChartInsight = () => {
    if (summary.totalKwh === 0) return { icon: Info, color: "text-[#009CD1]", bg: "bg-[#009CD1]/5 border-[#009CD1]/15", title: "Waiting for Data", text: "No data yet. Make sure your SmartWatts hardware is plugged in and connected." };
    const validData = chartData.filter(d => (period === 'day' ? d.power : d.energy) > 0);
    if (validData.length < 4) return { icon: Info, color: "text-[#009CD1]", bg: "bg-[#009CD1]/5 border-[#009CD1]/15", title: "Gathering Data", text: "We are still learning your habits. Check back in a few days for accurate predictions." };
    const midPoint = Math.floor(validData.length / 2);
    const firstHalfAvg = validData.slice(0, midPoint).reduce((sum, d) => sum + (period === 'day' ? d.power : d.energy), 0) / midPoint;
    const secondHalfAvg = validData.slice(midPoint).reduce((sum, d) => sum + (period === 'day' ? d.power : d.energy), 0) / (validData.length - midPoint);
    const percentChange = firstHalfAvg > 0 ? ((secondHalfAvg - firstHalfAvg) / firstHalfAvg) * 100 : 0;
    const dailyAvgCost = summary.totalCost / actualSpanInDays;
    const projectedImpact = Math.abs((secondHalfAvg - firstHalfAvg) * effectiveRate * (period === 'day' ? 1 : 30));
    if (isOverPace && percentChange > 5) return { icon: TrendingUp, color: "text-[#E11D48]", bg: "bg-[#E11D48]/5 border-[#E11D48]/15", title: "Usage is High and Rising", text: `You are spending about ₱${dailyAvgCost.toFixed(0)} a day and will likely go over your ₱${budget.toLocaleString()} budget. Try turning off your AC or heavy appliances 1–2 hours earlier.` };
    if (percentChange > 8) return { icon: TrendingUp, color: "text-[#F59E0B]", bg: "bg-[#F59E0B]/5 border-[#F59E0B]/15", title: "Your Bill is Going Up", text: `Your recent usage went up by ${percentChange.toFixed(0)}%. If this continues, expect to pay around ₱${projectedImpact.toFixed(0)} extra this month.` };
    if (percentChange < -5) return { icon: TrendingDown, color: "text-[#79e381]", bg: "bg-[#79e381]/5 border-[#79e381]/20", title: "Great Job Saving!", text: `Your electricity use dropped by ${Math.abs(percentChange).toFixed(0)}%! At this rate, you are on track to save about ₱${projectedImpact.toFixed(0)} on your next bill.` };
    return { icon: Minus, color: "text-[#009CD1]", bg: "bg-[#009CD1]/5 border-[#009CD1]/15", title: "Your Usage is Normal", text: `You are consistently spending about ₱${dailyAvgCost.toFixed(0)} a day. To save more, try adjusting your AC thermostat or refrigerator settings.` };
  };
  const chartInsight = getChartInsight();
  const ChartInsightIcon = chartInsight.icon;

  const selectedAppWatts = COMMON_APPLIANCES[selectedAppIndex].watts;
  const monthlyAppSavings = (selectedAppWatts / 1000) * appReductionHrs * 30 * effectiveRate;
  const monthlyStandbySavings = (standbyReduction / 1000) * 24 * 30 * effectiveRate;
  const totalPotentialSavings = monthlyAppSavings + monthlyStandbySavings;

  return (
    <div className="relative min-h-screen font-sans pb-20" style={{ background: '#f0f9ff' }}>

      {/* ── Ambient Background Circles (same as WelcomeScreen) ── */}
      <div className="pointer-events-none select-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute -top-10 -left-10 w-72 h-72 rounded-full" style={{ background: '#009CD1', opacity: 0.3, filter: 'blur(50px)' }} />
        <div className="absolute top-[40%] -right-16 w-80 h-80 rounded-full" style={{ background: '#79e381', opacity: 0.25, filter: 'blur(55px)' }} />
        <div className="absolute -bottom-10 left-1/3 w-72 h-72 rounded-full" style={{ background: '#30bee1', opacity: 0.2, filter: 'blur(50px)' }} />
      </div>

      <div className="relative z-10 space-y-5 px-2 pt-2 pb-2">

        {/* ── Header ── */}
        <div className="flex items-center justify-between px-1 pt-2">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-[#009CD1]">SmartWatts</p>
            <h1 className="text-2xl font-extrabold tracking-tight text-[#212529] leading-tight">Analytics</h1>
            <p className="text-xs font-semibold text-[#212529]/50 mt-0.5">Usage insights and budget tracking</p>
          </div>
          <div className="inline-flex items-center gap-2 rounded-full px-3 py-1.5" style={lightFrostStyle}>
            <span className="w-2 h-2 rounded-full bg-[#79e381] animate-pulse shadow-[0_0_8px_#79e381]" />
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#009CD1]">Live</span>
          </div>
        </div>

        {/* ── Smart Monitoring Banner ── */}
        {showBanner && (
          <div className="relative rounded-[2rem] overflow-hidden"
            style={{ background: 'linear-gradient(135deg, #79e381 0%, #009CD1 100%)', boxShadow: '0 8px 32px rgba(0,156,209,0.25)' }}>
            <button
              className="absolute top-3 right-3 w-7 h-7 flex items-center justify-center rounded-full bg-white/20 hover:bg-white/30 transition-colors"
              onClick={() => { setShowBanner(false); localStorage.setItem('hideSmartWattsBanner', 'true'); }}
            >
              <X className="w-3.5 h-3.5 text-white" />
            </button>
            <div className="px-6 py-5">
              <h3 className="text-sm font-bold text-white flex items-center gap-2 mb-1">
                <AlertCircle className="w-4 h-4 text-[#79e381]" /> Smart Monitoring
              </h3>
              <p className="text-xs text-white/70 font-medium leading-relaxed max-w-xs">
                See your exact electricity consumption and estimated costs in real-time before your monthly bill arrives.
              </p>
            </div>
          </div>
        )}

        {/* ── Milestone / Gamification Banner ── */}
        {summary.totalKwh > 0 && (
          <div className="rounded-[2rem] p-5 flex flex-col sm:flex-row items-start gap-4"
            style={{
              ...lightFrostStyle,
              borderColor: isOverPace ? 'rgba(225,29,72,0.2)' : 'rgba(121,227,129,0.3)',
              background: isOverPace ? 'rgba(225,29,72,0.05)' : 'rgba(121,227,129,0.08)',
            }}>
            <div className={`p-3 rounded-2xl shrink-0 shadow-sm border-2 border-white ${theme.softBg}`}>
              <Trophy className={`h-7 w-7 ${theme.iconColor}`} />
            </div>
            <div>
              <h3 className="font-black text-[#212529] text-lg tracking-tight">
                {isOverPace ? "You're tracking slightly over budget." : "You're right on track!"}
              </h3>
              <p className="text-[#212529]/60 text-xs mt-1.5 leading-relaxed font-medium">
                Over the last {Math.max(1, Math.round(actualSpanInDays))} days, you've spent{' '}
                <strong className="text-[#212529]">₱{summary.totalCost.toFixed(0)}</strong>.
                At this pace, you'll {isOverPace ? 'exceed' : 'stay under'} your ₱{budget.toLocaleString()} monthly limit.
              </p>
              <div className="flex flex-wrap gap-2 mt-3">
                {!isOverPace && (
                  <span className="inline-flex items-center rounded-full px-3 py-1 text-[10px] font-bold text-white uppercase tracking-widest"
                    style={{ background: 'linear-gradient(135deg, #79e381, #009CD1)' }}>
                    🏆 Budget Master
                  </span>
                )}
                {insights.standbyCost < 150 && (
                  <span className="inline-flex items-center rounded-full px-3 py-1 text-[10px] font-bold text-white uppercase tracking-widest"
                    style={{ background: 'linear-gradient(135deg, #009CD1, #30bee1)' }}>
                    🔌 Standby Saver
                  </span>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ── Smart Insights Cards ── */}
        <div className="grid gap-3 md:grid-cols-3">
          {[
            { icon: Lightbulb, iconColor: '#009CD1', iconBg: 'rgba(0,156,209,0.1)', glowColor: 'rgba(0,156,209,0.2)', title: 'Daily Habit', text: insights.behaviorTip },
            {
              icon: ZapOff, iconColor: '#F59E0B', iconBg: 'rgba(245,158,11,0.1)', glowColor: 'rgba(245,158,11,0.2)', title: 'Standby Alert',
              text: summary.totalKwh > 0
                ? `Devices left plugged in cost you roughly ₱${insights.standbyCost.toFixed(0)}/mo. ${insights.standbyRec}`
                : insights.standbyRec
            },
            {
              icon: Leaf, iconColor: '#79e381', iconBg: 'rgba(121,227,129,0.15)', glowColor: 'rgba(121,227,129,0.3)', title: 'Energy Savings',
              text: summary.totalKwh > 0
                ? `You consumed ${summary.totalKwh.toFixed(1)} kWh. Every unplugged device helps save energy and the environment!`
                : "Awaiting hardware data connection..."
            },
          ].map((card, i) => (
            <div key={i} className="rounded-2xl p-5 flex flex-col gap-3" style={lightFrostStyle}>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full flex items-center justify-center border-2 border-white"
                  style={{ background: card.iconBg, boxShadow: `0 0 16px ${card.glowColor}` }}>
                  <card.icon className="w-4 h-4" style={{ color: card.iconColor }} />
                </div>
                <span className="text-xs font-bold text-[#212529]">{card.title}</span>
              </div>
              <p className="text-xs text-[#212529]/60 leading-relaxed font-medium">{card.text}</p>
            </div>
          ))}
        </div>

        {/* ── Primary Metrics ── */}
        <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">

          {/* Energy Used */}
          <div className="rounded-2xl p-4 flex flex-col gap-2 bg-white border border-slate-100 shadow-sm">
            <p className="text-[9px] font-bold uppercase tracking-widest text-[#212529]/40">Period Energy</p>
            <p className="text-3xl font-black tracking-tight text-[#1e3a8a]">
              {summary.totalKwh.toFixed(1)}<span className="text-sm font-bold text-[#212529]/40 ml-1">kWh</span>
            </p>
            <div className="flex items-center gap-1.5 rounded-xl px-3 py-1.5 bg-[#009CD1]/5 border border-[#009CD1]/10">
              <Tv className="w-3 h-3 text-[#009CD1]" />
              <p className="text-[9px] font-bold text-[#212529]/50 uppercase tracking-widest">≈ {Math.round(summary.totalKwh * 10)} hrs TV</p>
            </div>
          </div>

          {/* Budget Forecast — mirrors DashboardScreen budget card structure */}
          <div className="col-span-2 lg:col-span-2 rounded-[2rem] relative overflow-hidden shadow-lg" style={theme.gradientStyle}>
            <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
              <Zap className="h-24 w-24 text-white" />
            </div>
            <div className="relative z-10 px-6 pt-5 pb-5">
              <div className="flex items-center justify-between mb-1">
                <p className="text-[9px] font-bold uppercase tracking-widest text-white/70">{forecastTitle}</p>
                <span className="rounded-full px-2.5 py-0.5 text-[9px] font-bold text-white bg-white/20 uppercase tracking-widest">
                  {theme.label}
                </span>
              </div>
              <p className="text-4xl font-black text-white tracking-tighter mb-1">
                ₱{isNaN(projectedPeriodBill) ? '0' : projectedPeriodBill.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                <span className="text-sm font-bold text-white/60 ml-2 tracking-normal">/ ₱{selectedPeriodBudget.toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
              </p>
              <Progress value={budgetPercentCapped} className="h-2.5 bg-white/20 [&>div]:bg-white rounded-full mb-2" />
              <p className="text-[9px] text-white/60 font-bold uppercase tracking-widest">₱{effectiveRate.toFixed(2)}/kWh · Meralco Rate</p>
            </div>
          </div>

          {/* Peak Demand */}
          <div className="rounded-2xl p-4 flex flex-col gap-2 bg-white border border-slate-100 shadow-sm">
            <p className="text-[9px] font-bold uppercase tracking-widest text-[#212529]/40">Max Power</p>
            <p className="text-3xl font-black tracking-tight text-[#F59E0B]">
              {summary.peakDemand.toFixed(0)}<span className="text-sm font-bold text-[#212529]/40 ml-1">W</span>
            </p>
            <div className="rounded-xl px-3 py-1.5 text-center bg-[#F59E0B]/5 border border-[#F59E0B]/10">
              <p className="text-[9px] font-bold text-[#212529]/50 uppercase tracking-widest">Highest Reached</p>
            </div>
          </div>
        </div>

        {/* ── Period Tab Toggle ── */}
        <div className="flex rounded-2xl p-1 gap-1"
          style={{ border: '1px solid rgba(255,255,255,0.7)' }}>
          {(['day', 'week', 'month'] as const).map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className="flex-1 py-2.5 text-xs font-bold uppercase tracking-widest rounded-xl transition-all duration-200"
              style={period === p
                ? { background: 'linear-gradient(135deg, #009CD1, #79e381)', color: '#fff', boxShadow: '0 4px 14px rgba(0,156,209,0.25)' }
                : { color: '#212529', opacity: 0.45 }
              }
            >
              {p === 'day' ? 'Today' : p === 'week' ? '7 Days' : '30 Days'}
            </button>
          ))}
        </div>

        {/* ── Charts Row ── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

          {/* Consumption Trend */}
          <div className="rounded-[2rem] overflow-hidden lg:col-span-2 flex flex-col" style={lightFrostStyle}>
            <div className="px-5 py-2 text-[10px] font-bold text-white uppercase tracking-widest text-center"
              style={{ background: 'linear-gradient(135deg, #009CD1, #79e381)' }}>
              Consumption Trend
            </div>
            <div className="px-5 pb-5 pt-4 flex flex-col flex-1">
              {/* Insight callout */}
              <div className={`mb-5 p-4 rounded-2xl border flex items-start gap-3 ${chartInsight.bg}`}>
                <div className={`p-2 bg-white rounded-xl shrink-0 shadow-sm ${chartInsight.color}`}>
                  <ChartInsightIcon className="w-4 h-4" />
                </div>
                <div>
                  <h4 className={`text-xs font-black tracking-tight ${chartInsight.color}`}>{chartInsight.title}</h4>
                  <p className="text-[11px] text-[#212529]/60 mt-1 font-medium leading-relaxed">{chartInsight.text}</p>
                </div>
              </div>

              {loading ? (
                <div className="flex justify-center items-center min-h-[240px]">
                  <Loader2 className="animate-spin w-7 h-7" style={{ color: '#009CD1' }} />
                </div>
              ) : (
                <div className="min-h-[240px] flex-1">
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={chartData} margin={{ top: 10, right: 8, left: -20, bottom: 0 }}>
                      <defs>
                        <linearGradient id="barBrandGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#009CD1" stopOpacity={1} />
                          <stop offset="100%" stopColor="#79e381" stopOpacity={0.7} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(0,0,0,0.04)" />
                      <XAxis dataKey="time" tick={{ fontSize: 9, fill: '#212529', opacity: 0.4, fontWeight: 700 }} dy={10} minTickGap={20} tickLine={false} axisLine={false} />
                      <YAxis tick={{ fontSize: 9, fill: '#212529', opacity: 0.4, fontWeight: 700 }} axisLine={false} tickLine={false} dx={-6} />
                      <RechartsTooltip content={<CustomChartTooltip />} cursor={{ fill: 'rgba(0,156,209,0.03)' }} />
                      <Legend iconType="circle" wrapperStyle={{ fontSize: '10px', fontWeight: 700, color: '#212529', opacity: 0.5, paddingTop: '16px' }} />
                      <Bar yAxisId={0} dataKey={period === 'day' ? 'power' : 'energy'} fill="url(#barBrandGrad)" radius={[6, 6, 0, 0]} name={period === 'day' ? 'Power (W)' : 'Energy (kWh)'} maxBarSize={40} />
                      <Line yAxisId={0} type="monotone" dataKey="trend" stroke="#F59E0B" strokeWidth={2} strokeDasharray="5 5" dot={false} name="Trend" />
                      {period !== 'day' && summary.totalKwh > 0 && (
                        <ReferenceLine yAxisId={0} y={chartTargetReference} stroke="#E11D48" strokeWidth={1.5} strokeDasharray="3 3"
                          label={{ position: 'insideTopLeft', value: 'Daily Target', fill: '#E11D48', fontSize: 9, fontWeight: 700 }} />
                      )}
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </div>

          {/* Appliance Distribution */}
          <div className="rounded-[2rem] overflow-hidden flex flex-col" style={lightFrostStyle}>
            <div className="px-5 py-2 text-[10px] font-bold text-white uppercase tracking-widest text-center"
              style={{ background: 'linear-gradient(135deg, #009CD1, #79e381)' }}>
              Device Distribution
            </div>
            <div className="px-5 pb-5 pt-4 flex flex-col flex-1 justify-center">
              {applianceDistribution.length > 0 ? (
                <div className="min-h-[260px] flex-1 relative">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={applianceDistribution} cx="50%" cy="45%" innerRadius={70} outerRadius={98} paddingAngle={5} dataKey="value" stroke="none" cornerRadius={5}>
                        {applianceDistribution.map((_, index) => (
                          <Cell key={`cell-${index}`} fill={APPLIANCE_COLORS[index % APPLIANCE_COLORS.length]} />
                        ))}
                      </Pie>
                      <RechartsTooltip
                        formatter={(value: number) => [`${value.toFixed(1)} kWh`, 'Consumption']}
                        contentStyle={{ borderRadius: '12px', border: '1px solid rgba(0,156,209,0.15)', fontSize: '11px', fontWeight: 700 }}
                      />
                      <Legend layout="horizontal" verticalAlign="bottom" align="center" iconType="circle"
                        wrapperStyle={{ fontSize: '10px', fontWeight: 700, color: '#212529', opacity: 0.5 }} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="absolute top-[45%] left-1/2 -translate-y-1/2 -translate-x-1/2 text-center pointer-events-none">
                    <span className="text-lg font-black text-[#1e3a8a] block">Top</span>
                    <span className="text-[9px] font-bold uppercase tracking-widest text-[#212529]/40">Devices</span>
                  </div>
                </div>
              ) : (
                <div className="min-h-[240px] flex flex-col items-center justify-center rounded-2xl border-2 border-dashed m-2"
                  style={{ borderColor: 'rgba(0,156,209,0.15)', background: 'rgba(0,156,209,0.03)' }}>
                  <div className="p-3 bg-white rounded-xl shadow-sm mb-3 border border-slate-100">
                    <PieChartIcon className="w-5 h-5 text-[#009CD1]/40" />
                  </div>
                  <p className="text-[9px] font-bold text-[#212529]/30 uppercase tracking-widest">No Active Devices</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ── Savings Explorer ── */}
        <div className="rounded-[2rem] overflow-hidden"
          style={{ background: 'linear-gradient(135deg, #009CD1 0%, #79e381 100%)', boxShadow: '0 16px 48px rgba(0,156,209,0.25)', padding: '2px' }}>
          <div className="rounded-[1.8rem] overflow-hidden" style={{ background: '#f0f9ff' }}>

            {/* Strip header */}
            <div className="px-5 py-2 text-[10px] font-bold text-white uppercase tracking-widest text-center"
              style={{ background: 'linear-gradient(135deg, #009CD1, #79e381)' }}>
              Savings Explorer
            </div>

            <div className="px-5 py-5 grid grid-cols-1 lg:grid-cols-2 gap-6 items-center">
              <div className="space-y-4">
                <p className="text-xs font-semibold text-[#212529]/50 leading-relaxed">
                  Select an appliance and adjust the sliders to see how small daily habits translate to real monthly savings.
                </p>

                {/* Appliance reducer */}
                <div className="rounded-2xl p-4 space-y-3" style={lightFrostStyle}>
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-[#212529] flex items-center gap-2">
                      <Activity className="w-3.5 h-3.5 text-[#009CD1]" /> Reduce Usage
                    </span>
                    <span className="text-[10px] font-black text-[#009CD1] bg-[#009CD1]/10 px-2 py-0.5 rounded-full">
                      {appReductionHrs} hrs/day
                    </span>
                  </div>
                  <select
                    value={selectedAppIndex}
                    onChange={(e) => setSelectedAppIndex(Number(e.target.value))}
                    className="w-full p-2.5 border border-slate-200 rounded-xl text-xs font-bold text-[#212529] bg-white shadow-sm focus:outline-none focus:ring-2 transition-all"
                    style={{ '--tw-ring-color': '#009CD1' } as any}
                  >
                    {COMMON_APPLIANCES.map((app, idx) => (
                      <option key={idx} value={idx}>{app.name} (~{app.watts}W)</option>
                    ))}
                  </select>
                  <input type="range" min="0" max="8" step="1" value={appReductionHrs}
                    onChange={(e) => setAppReductionHrs(Number(e.target.value))}
                    className="w-full h-2 rounded-full appearance-none cursor-pointer"
                    style={{ accentColor: '#009CD1' }}
                  />
                </div>

                {/* Standby reducer */}
                <div className="rounded-2xl p-4 space-y-3" style={lightFrostStyle}>
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-[#212529] flex items-center gap-2">
                      <ZapOff className="w-3.5 h-3.5 text-[#79e381]" /> Unplug Idle Devices
                    </span>
                    <span className="text-[10px] font-black text-[#79e381] bg-[#79e381]/10 px-2 py-0.5 rounded-full">
                      {standbyReduction} W
                    </span>
                  </div>
                  <input type="range" min="0" max="150" step="10" value={standbyReduction}
                    onChange={(e) => setStandbyReduction(Number(e.target.value))}
                    className="w-full h-2 rounded-full appearance-none cursor-pointer"
                    style={{ accentColor: '#79e381' }}
                  />
                  <p className="text-[9px] text-[#212529]/40 font-bold uppercase tracking-widest">Unplugging stops 24/7 wasted power.</p>
                </div>
              </div>

              {/* Savings result — mirrors WelcomeScreen CTA card */}
              <div className="flex flex-col items-center justify-center p-8 rounded-[2rem] text-center relative overflow-hidden"
                style={{ background: 'linear-gradient(135deg, #009CD1 0%, #79e381 100%)', boxShadow: '0 8px 32px rgba(0,156,209,0.2)' }}>
                <div className="absolute -top-6 -right-6 w-24 h-24 rounded-full opacity-20 blur-md"
                  style={{ background: 'radial-gradient(circle, #fff, transparent 70%)' }} />
                <div className="relative z-10 p-6 rounded-2xl w-full"
                  style={{ background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(12px)', border: '2px solid rgba(255,255,255,0.3)' }}>
                  <p className="text-[9px] font-bold text-white/60 uppercase tracking-widest mb-2">Potential Monthly Savings</p>
                  <p className="text-6xl font-black text-white tracking-tighter mb-4 drop-shadow-md">
                    <span className="text-3xl align-top mr-0.5">+₱</span>{totalPotentialSavings.toFixed(0)}
                  </p>
                  <div className="bg-white/90 px-4 py-2.5 rounded-xl shadow-sm">
                    <p className="text-xs text-[#212529]/70 font-bold leading-relaxed">
                      {getPhEquivalents(totalPotentialSavings)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}