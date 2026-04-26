import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Progress } from './ui/progress';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import {
  TrendingUp,
  Power,
  Battery,
  Plug,
  ChevronRight,
  Zap,
  AlertCircle
} from 'lucide-react';

import { auth, db } from '../utils/firebase/firebase-init'; 
import { onAuthStateChanged, User } from 'firebase/auth';
import { 
  doc, 
  getDoc, 
  getDocs, 
  collection, 
  query, 
  orderBy, 
  limit 
} from 'firebase/firestore';

const DEFAULT_MERALCO_RATE = { total: 10.50 };

interface DashboardScreenProps {
  onNavigate: (screen: 'appliances' | 'analytics' | 'settings') => void;
}

export function DashboardScreen({ onNavigate }: DashboardScreenProps) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [appliances, setAppliances] = useState<any[]>([]);
  const [liveReading, setLiveReading] = useState<any>(null);
  const [batteryStatus, setBatteryStatus] = useState<any>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => setCurrentUser(user));
    return () => unsubscribe();
  }, []);

  const fetchAllData = async () => {
    if (!currentUser) return;
    try {
      const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
      if (userDoc.exists()) setUserProfile(userDoc.data());

      const appSnap = await getDocs(collection(db, 'users', currentUser.uid, 'appliances'));
      setAppliances(appSnap.docs.map(d => ({ id: d.id, ...d.data() })));

      const liveQuery = query(collection(db, 'users', currentUser.uid, 'mainline_readings'), orderBy('timestamp', 'desc'), limit(1));
      const liveSnap = await getDocs(liveQuery);
      if (!liveSnap.empty) setLiveReading(liveSnap.docs[0].data());

      const batterySnap = await getDoc(doc(db, 'config', 'battery_status'));
      if (batterySnap.exists()) setBatteryStatus(batterySnap.data());
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    if (currentUser) {
      fetchAllData();
      const interval = setInterval(fetchAllData, 15000);
      return () => clearInterval(interval);
    }
  }, [currentUser]);

  // Calculations
  const totalEnergy = liveReading?.energy || 0;
  const currentPower = liveReading?.power || 0;
  const kwhRate = userProfile?.kwh_rate || DEFAULT_MERALCO_RATE.total;
  const budget = userProfile?.budget || 0;
  const currentCost = totalEnergy * kwhRate;
  
  const now = new Date();
  const totalHoursInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate() * 24;
  const hoursPassed = ((now.getDate() - 1) * 24) + now.getHours();
  const projectedCost = currentCost + ((currentPower / 1000.0) * (totalHoursInMonth - hoursPassed) * kwhRate);
  
  const budgetPercentage = budget > 0 ? (currentCost / budget) * 100 : 0;
  const batteryLevel = batteryStatus?.percent || 0;

  // --- COOL-TONED THEME LOGIC (EMERALD TO ROSE) ---
  const getTheme = () => {
    if (budgetPercentage >= 100) {
      return {
        gradient: "bg-gradient-to-br from-[#E11D48] to-[#881337]", // Cool Rose Red
        label: "Over Limit",
        text: "text-white"
      };
    } else if (budgetPercentage >= 80) {
      return {
        gradient: "bg-gradient-to-br from-[#F59E0B] to-[#B45309]", // Vivid Orange
        label: "Near Limit",
        text: "text-white"
      };
    } else {
      return {
        gradient: "bg-gradient-to-br from-[#79e381] to-[#009cd1]", // Brand Green to Blue
        label: "Good",
        text: "text-white"
      };
    }
  };

  const theme = getTheme();

  return (
    <div className="space-y-6 w-full pb-2 px-2 pt-2 min-h-screen font-sans">

      {/* --- DYNAMIC BUDGET CARD --- */}
      <Card className={`relative overflow-hidden border-none shadow-lg transition-all duration-700 ${theme.gradient} rounded-[2rem] gap-2`}>
        <div className="absolute top-0 right-0 p-4 opacity-10 text-white">
          <Zap className="h-32 w-32" />
        </div>

        <CardHeader className="relative z-10 pb-2 pt-6 px-6 text-white">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest mb-1 opacity-70">
                Current Bill
              </p>
              <CardTitle className="text-5xl font-black tracking-tighter">
                ₱{currentCost.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </CardTitle>
            </div>
            <Badge className="font-bold px-3 py-1 text-[10px] border-none shadow-md bg-white/20 text-white">
              {theme.label}
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="relative z-10 pt-2 px-6 pb-6 space-y-4">
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-bold text-white/90">
              <span>Budget: ₱{budget.toLocaleString()}</span>
              <span>{budgetPercentage.toFixed(0)}% Used</span>
            </div>
            <Progress value={Math.min(budgetPercentage, 100)} className="h-2.5 bg-white/20 [&>div]:bg-white" />
          </div>

          <div className="flex items-center justify-between rounded-xl px-4 py-3 bg-white/10 border border-white/10 backdrop-blur-md text-white">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest opacity-60">Estimated Bill at the End of the Month</p>
              <p className="text-xl font-black">
                ₱{projectedCost.toLocaleString(undefined, { maximumFractionDigits: 0 })}
              </p>
            </div>
            <div className="p-1.5 bg-white/20 rounded-lg">
              <TrendingUp className="h-4 w-4 text-white" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* --- KPI STATS GRID --- */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'Energy Used', val: `${totalEnergy.toFixed(1)} kWh`, icon: TrendingUp, color: 'text-[#1e3a8a]', bg: 'bg-[#1e3a8a]/10' },
          { label: 'Live Power', val: `${currentPower.toFixed(0)} W`, icon: Power, color: 'text-[#009CD1]', bg: 'bg-[#009CD1]/10' },
          { label: 'Active Items', val: `${appliances.filter(a => a.relay_status === 'on').length}/${appliances.length}`, icon: Plug, color: 'text-[#30bee1]', bg: 'bg-[#30bee1]/10' },
          { label: 'Battery', val: `${batteryLevel}%`, icon: Battery, color: batteryLevel < 20 ? 'text-red-500' : 'text-[#79e381]', bg: batteryLevel < 20 ? 'bg-red-500/10' : 'bg-[#79e381]/10' }
        ].map((item, i) => (
          <Card key={i} className="border border-slate-100 shadow-sm rounded-xl bg-white flex flex-col justify-between">
            <CardHeader className="p-3 pb-1 flex flex-row items-center justify-between">
              <span className="text-[9px] font-bold uppercase tracking-widest text-[#212529]/60">{item.label}</span>
              <div className={`p-1.5 rounded-lg ${item.bg}`}>
                <item.icon className={`h-3.5 w-3.5 ${item.color}`} />
              </div>
            </CardHeader>
            <CardContent className="p-3 pt-1">
              <div className="text-xl font-black tracking-tight text-[#212529]">{item.val}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* --- LIVE DETAILS --- */}
      <Card className="border border-slate-100 shadow-sm overflow-hidden rounded-xl bg-white gap-2">
        <div className={`px-4 py-2 text-[10px] font-bold text-white uppercase tracking-widest text-center ${theme.gradient}`}>
          Live Connection Details
        </div>
        <CardContent className="p-4 grid grid-cols-3 gap-2">
          <div className="text-center border-r border-slate-100">
            <p className="text-[9px] font-bold uppercase tracking-widest text-[#212529]/40 mb-0.5">Rate / kWh</p>
            <p className="text-lg font-black tracking-tight text-[#1e3a8a]">₱{kwhRate.toFixed(2)}</p>
          </div>
          <div className="text-center border-r border-slate-100">
            <p className="text-[9px] font-bold uppercase tracking-widest text-[#212529]/40 mb-0.5">Voltage</p>
            <p className="text-lg font-black tracking-tight text-[#009CD1]">{liveReading?.voltage?.toFixed(1) || 0}V</p>
          </div>
          <div className="text-center">
            <p className="text-[9px] font-bold uppercase tracking-widest text-[#212529]/40 mb-0.5">Current</p>
            <p className="text-lg font-black tracking-tight text-[#30bee1]">{liveReading?.current?.toFixed(2) || 0}A</p>
          </div>
        </CardContent>
      </Card>

      {/* --- NAVIGATION BUTTONS --- */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <Button 
          className={`h-20 justify-between shadow-md border-none transition-all active:scale-95 rounded-xl p-5 text-white ${theme.gradient}`}
          onClick={() => onNavigate('appliances')}
        >
          <div className="flex items-center gap-3 text-left">
            <div className="p-2.5 rounded-xl bg-white/20"><Power className="h-5 w-5 text-white" /></div>
            <div>
              <span className="font-extrabold tracking-tight text-base block">Controls</span>
              <span className="text-[9px] font-bold opacity-60 tracking-widest">TURN ITEMS ON/OFF</span>
            </div>
          </div>
          <ChevronRight className="h-5 w-5 opacity-40" />
        </Button>

        <Button 
          variant="secondary" 
          className="h-20 justify-between border border-slate-200 bg-white shadow-sm active:scale-95 rounded-xl p-5 text-[#212529] hover:bg-slate-50"
          onClick={() => onNavigate('analytics')}
        >
          <div className="flex items-center gap-3 text-left">
            <div className="p-2.5 rounded-xl bg-[#79e381]/10"><TrendingUp className="h-5 w-5 text-[#79e381]" /></div>
            <div>
              <span className="font-extrabold tracking-tight text-base block">Past Usage</span>
              <span className="text-[9px] font-bold text-[#212529]/40 tracking-widest">SEE YOUR HISTORY</span>
            </div>
          </div>
          <ChevronRight className="h-5 w-5 text-[#212529]/20" />
        </Button>

        <Button 
          variant="secondary" 
          className="h-20 justify-between border border-slate-200 bg-white shadow-sm active:scale-95 rounded-xl p-5 text-[#212529] hover:bg-slate-50"
          onClick={() => onNavigate('settings')}
        >
          <div className="flex items-center gap-3 text-left">
            <div className="p-2.5 rounded-xl bg-[#009CD1]/10"><AlertCircle className="h-5 w-5 text-[#009CD1]" /></div>
            <div>
              <span className="font-extrabold tracking-tight text-base block">Settings</span>
              <span className="text-[9px] font-bold text-[#212529]/40 tracking-widest">SET YOUR LIMITS</span>
            </div>
          </div>
          <ChevronRight className="h-5 w-5 text-[#212529]/20" />
        </Button>
      </div>
    </div>
  );
}