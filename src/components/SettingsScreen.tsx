import { useState, useEffect } from 'react';
// Using ../ui (Going up one level to find the 'ui' folder)
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { 
  User as UserIcon, 
  HelpCircle, 
  Mail, 
  Info, 
  LogOut, 
  Loader2, 
  Zap, 
  Battery, 
  AlertTriangle,
  ShieldAlert,
  Settings,
  CreditCard
} from 'lucide-react';
import { toast } from 'sonner';

// Using ../../utils (Going up two levels to find 'src/utils')
import { auth, db } from '../utils/firebase/firebase-init';
import { onAuthStateChanged, signOut, User as FirebaseUser } from 'firebase/auth';
import { doc, getDoc, updateDoc, addDoc, collection, serverTimestamp, query, onSnapshot } from 'firebase/firestore';
import { applianceTypes } from './AppliancesScreen';

interface SettingsScreenProps {
  onLogout: () => void;
}

// ── COMPACT UI Classes (No 1px border) ──
const inputClass = "h-9 bg-slate-50 focus:ring-[#0ea5e9] focus:border-[#0ea5e9] rounded-lg font-medium text-[#0F172A] text-sm";
const labelClass = "text-[10px] font-bold uppercase tracking-widest text-[#64748B]";

export function SettingsScreen({ onLogout }: SettingsScreenProps) {
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<any>(null);
  
  const [formData, setFormData] = useState({
    name: '',
    kwh_rate: '',
    budget: '',
    billingDay: '1',
    alertThresholdPct: '80',
  });
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('account');

  // --- Dynamic Simulation States ---
  const [availableAppliances, setAvailableAppliances] = useState<Array<{ name: string; target_daily_cost?: number }>>([]);
  const [cutoffIndex, setCutoffIndex] = useState(0);
  const [lastCutoffName, setLastCutoffName] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => setCurrentUser(user));
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (currentUser) {
      const fetchProfile = async () => {
        try {
          const userDocRef = doc(db, 'users', currentUser.uid);
          const docSnap = await getDoc(userDocRef);
          
          if (docSnap.exists()) {
            const data = docSnap.data();
            setProfile(data);
            
            setFormData({
              name: data.name || '',
              kwh_rate: data.kwh_rate?.toString() || '9.00',
              budget: data.budget?.toString() || '3000',
              billingDay: data.billingDay?.toString() || '1',
              alertThresholdPct: data.alertThresholdPct?.toString() || '80',
            });
          }
        } catch (error) {
           console.error("Error fetching profile", error);
        }
      };
      fetchProfile();
    }
  }, [currentUser]);

  useEffect(() => {
    if (!currentUser) return;

    const appliancesQ = query(collection(db, 'users', currentUser.uid, 'appliances'));
    const unsubscribe = onSnapshot(appliancesQ, (snapshot) => {
      const appliances: Array<{ name: string; target_daily_cost?: number }> = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        appliances.push({
          name: data.name || 'Unknown Appliance',
          target_daily_cost: data.target_daily_cost,
        });
      });
      setAvailableAppliances(appliances);
    }, (error) => {
      console.error('Failed to load appliances for simulation:', error);
    });

    return () => unsubscribe();
  }, [currentUser]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    setLoading(true);

    try {
      const userDocRef = doc(db, 'users', currentUser.uid);
      
      await updateDoc(userDocRef, {
        name: formData.name,
        kwh_rate: parseFloat(formData.kwh_rate),
        budget: parseFloat(formData.budget),
        billingDay: parseInt(formData.billingDay) || 1,
        alertThresholdPct: parseInt(formData.alertThresholdPct) || 80,
      });
      toast.success('Settings updated.', {
        description: 'Your profile changes have been saved successfully.',
      });
      
      setProfile((prev: any) => ({ ...prev, ...formData }));
    } catch (error) {
      console.error('Failed to save settings:', error);
      toast.error('Update failed.', {
        description: 'Unable to save your settings. Please try again.',
      });
    } finally {
      setLoading(false);
    }
  };

  const simulateAlert = async (type: string) => {
    if (!currentUser) return;
    
    let message = "System notification issued.";
    let toastTitle = "";
    let toastDescription = "";

    if (type === 'threshold_exceeded') {
      message = "Power threshold exceeded. Immediate inspection of your AC unit is recommended.";
      toastTitle = "Overload Alert Triggered.";
      toastDescription = "Power threshold has been breached. The alert is now visible in your Alerts tab.";
    }
    if (type === 'low_battery') {
      message = "Backup battery is critically low at 15%. Please recharge or replace immediately.";
      toastTitle = "Low Battery Alert Triggered.";
      toastDescription = "Battery level is at 15%. Immediate action is required to avoid system downtime.";
    }
    if (type === 'abnormal_consumption') {
      message = "Abnormal power consumption detected at 2:00 AM. Please review your active appliances.";
      toastTitle = "Abnormal Consumption Alert Triggered.";
      toastDescription = "An unusual power spike has been logged. Review your active appliances in the Monitoring tab.";
    }

    try {
      await addDoc(collection(db, 'users', currentUser.uid, 'alerts'), {
        type,
        message,
        read: false,
        timestamp: serverTimestamp()
      });
      toast.success(toastTitle, {
        description: toastDescription,
      });
    } catch (error) {
      console.error(error);
      toast.error('Alert could not be dispatched.', {
        description: 'A connection error occurred. Please check your network and try again.',
      });
    }
  };

  const simulateCutoff = async () => {
    if (!currentUser) return;

    const fallbackCosts: Record<string, number> = {
      'Air Conditioner': 220.00,
      'Refrigerator': 85.50,
      'Television': 40.00,
      'Washing Machine': 70.00,
      'Electric Fan': 35.00,
      'Water Heater': 190.00,
      'Rice Cooker': 55.00,
      'Microwave': 45.50,
      'Computer': 60.00,
      'Lighting': 30.00,
      'Other': 50.00,
    };

    const fallbackAppliances = applianceTypes.map((name) => ({
      name,
      target_daily_cost: fallbackCosts[name] ?? 50.00,
    }));

    const source = availableAppliances.length > 0 ? availableAppliances : fallbackAppliances;
    let index = cutoffIndex % source.length;

    if (source.length > 1 && lastCutoffName) {
      if (source[index].name === lastCutoffName) {
        index = (index + 1) % source.length;
      }
    }

    const appliance = source[index];
    const cost = Number(appliance.target_daily_cost ?? fallbackCosts[appliance.name] ?? 50.00) || 50.00;
    const isDemo = availableAppliances.length === 0;

    setCutoffIndex((prev) => prev + 1);
    setLastCutoffName(appliance.name);

    try {
      await addDoc(collection(db, 'users', currentUser.uid, 'cutoff_logs'), {
        appliance_name: isDemo ? `${appliance.name} (Demo)` : appliance.name,
        reason: `Cost threshold exceeded. Appliance automatically disconnected.`,
        power_reading: cost,
        read: false,
        timestamp: serverTimestamp()
      });
      
      await addDoc(collection(db, 'users', currentUser.uid, 'alerts'), {
        type: 'budget_limit',
        message: `${isDemo ? appliance.name + ' (Demo)' : appliance.name} has been automatically disconnected. The assigned cost threshold has been exceeded.`,
        read: false,
        timestamp: serverTimestamp()
      });
      
      toast.success(`${appliance.name} has been disconnected.`, {
        description: `The assigned cost threshold of ₱${cost.toFixed(2)} has been exceeded. The appliance has been automatically cut off.`,
      });
    } catch (error) {
      console.error(error);
      toast.error(`Cut-off for ${appliance.name} failed.`, {
        description: 'The automated disconnection could not be executed. Please check your connection and try again.',
      });
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      onLogout();
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  return (
    <div className="w-full pb-4 px-2 pt-2 min-h-screen font-sans space-y-3">
      
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#0F172A]">Settings</h1>
          <p className="text-[11px] sm:text-xs font-medium mt-0.5 text-[#64748B]">Manage your account and preferences</p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-3">
        
        <TabsList className="grid w-full grid-cols-2 md:grid-cols-4 rounded-xl bg-white shadow-sm p-1 gap-1">
          {[
            { id: 'account', label: 'Account', icon: UserIcon },
            { id: 'faq', label: 'FAQ', icon: HelpCircle },
            { id: 'contact', label: 'Contact', icon: Mail },
            { id: 'about', label: 'About', icon: Info },
          ].map((tab) => {
            const isActive = activeTab === tab.id;
            const Icon = tab.icon;
            return (
              <TabsTrigger
                key={tab.id}
                value={tab.id}
                className="rounded-lg font-bold text-xs transition-all flex items-center justify-center gap-1.5 py-1.5"
                style={isActive
                  ? { background: 'linear-gradient(135deg, #009cd1, #79e381)', color: '#fff', boxShadow: '0 2px 8px rgba(0,156,209,0.25)' }
                  : { color: '#64748B' }
                }
              >
                <Icon className="h-3.5 w-3.5" />
                {tab.label}
              </TabsTrigger>
            );
          })}
        </TabsList>

        <TabsContent value="account" className="space-y-3 mt-0">
          
          <Card className="border-none shadow-sm rounded-xl bg-white overflow-hidden">
            <CardHeader className="bg-slate-50/50 p-3 sm:p-4 pb-2 sm:pb-2">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#009cd1] to-[#79e381] flex items-center justify-center shadow-sm">
                  <Settings className="w-4 h-4 text-white" />
                </div>
                <div>
                  <CardTitle className="text-base font-extrabold text-[#0F172A]">Profile</CardTitle>
                  <CardDescription className="text-[11px] font-medium text-[#64748B]">Update personal details</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-3 sm:p-4 pt-0 sm:pt-0">
              <form onSubmit={handleSaveProfile} className="space-y-2">
                <div className="space-y-1">
                  <Label htmlFor="name" className={labelClass}>Full Name</Label>
                  <Input id="name" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder="Juan Dela Cruz" className={inputClass} />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="email" className={labelClass}>Email Address</Label>
                  <Input id="email" value={profile?.email || ''} disabled className={`${inputClass} bg-slate-100 text-[#64748B] cursor-not-allowed`} />
                </div>
                <Button type="submit" disabled={loading} className="w-full sm:w-auto h-9 px-6 rounded-lg bg-gradient-to-r from-[#009cd1] to-[#79e381] hover:opacity-90 text-white font-bold text-sm shadow-sm transition-all mt-2">
                  {loading && <Loader2 className="mr-2 h-3 w-3 animate-spin" />}
                  {loading ? 'Saving...' : 'Save Profile'}
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm rounded-xl bg-white overflow-hidden">
            <CardHeader className="bg-slate-50/50 p-3 sm:p-4 pb-2 sm:pb-2">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#79e381] to-[#009cd1] flex items-center justify-center shadow-sm">
                  <CreditCard className="w-4 h-4 text-white" />
                </div>
                <div>
                  <CardTitle className="text-base font-extrabold text-[#0F172A]">Billing Configuration</CardTitle>
                  <CardDescription className="text-[11px] font-medium text-[#64748B]">Configure rates and budget</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-3 sm:p-4 pt-0 sm:pt-0">
              <form onSubmit={handleSaveProfile} className="space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label htmlFor="kwh_rate" className={labelClass}>Meralco Rate (₱/kWh)</Label>
                    <Input id="kwh_rate" type="number" step="0.01" value={formData.kwh_rate} onChange={(e) => setFormData({ ...formData, kwh_rate: e.target.value })} placeholder="9.00" className={inputClass} />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="budget" className={labelClass}>Monthly Budget (₱)</Label>
                    <Input id="budget" type="number" step="100" value={formData.budget} onChange={(e) => setFormData({ ...formData, budget: e.target.value })} placeholder="3000" className={inputClass} />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="billingDay" className={labelClass}>Billing Reset Day</Label>
                    <Input id="billingDay" type="number" min="1" max="28" value={formData.billingDay} onChange={(e) => setFormData({ ...formData, billingDay: e.target.value })} placeholder="1" className={inputClass} />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="alertThresholdPct" className={labelClass}>Alert Threshold (%)</Label>
                    <Input id="alertThresholdPct" type="number" min="10" max="100" value={formData.alertThresholdPct} onChange={(e) => setFormData({ ...formData, alertThresholdPct: e.target.value })} placeholder="80" className={inputClass} />
                  </div>
                </div>
                <Button type="submit" disabled={loading} className="w-full sm:w-auto h-9 px-6 rounded-lg bg-gradient-to-r from-[#79e381] to-[#009cd1] hover:opacity-90 text-white font-bold text-sm shadow-sm transition-all mt-2">
                  {loading ? 'Saving...' : 'Save Billing Settings'}
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm rounded-xl overflow-hidden" style={{ background: 'linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)' }}>
            <CardHeader className="bg-white/40 p-3 sm:p-4 pb-2 sm:pb-2">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-orange-400 to-red-500 flex items-center justify-center shadow-sm">
                  <ShieldAlert className="w-4 h-4 text-white" />
                </div>
                <div>
                  <CardTitle className="text-base font-extrabold text-[#78350f]">Defense Tools</CardTitle>
                  <CardDescription className="text-[11px] font-medium text-[#92400e]">Trigger test alerts and automated actions</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-3 sm:p-4 pt-0 sm:pt-0 grid gap-2 md:grid-cols-2">
              <Button variant="outline" className="border-none h-10 text-xs rounded-lg justify-start bg-white hover:bg-orange-50 hover:text-orange-700 text-[#78350f] font-bold shadow-sm" onClick={() => simulateAlert('threshold_exceeded')}>
                <Zap className="mr-2 h-4 w-4 text-orange-500" /> Trigger Overload Alert
              </Button>
              <Button variant="outline" className="border-none h-10 text-xs rounded-lg justify-start bg-white hover:bg-orange-50 hover:text-orange-700 text-[#78350f] font-bold shadow-sm" onClick={() => simulateAlert('low_battery')}>
                <Battery className="mr-2 h-4 w-4 text-red-500" /> Trigger Low Battery Alert
              </Button>
              <Button variant="outline" className="border-none h-10 text-xs rounded-lg justify-start bg-white hover:bg-orange-50 hover:text-orange-700 text-[#78350f] font-bold shadow-sm" onClick={() => simulateAlert('abnormal_consumption')}>
                <AlertTriangle className="mr-2 h-4 w-4 text-yellow-500" /> Trigger Consumption Alert
              </Button>
              <Button variant="outline" className="border-none h-10 text-xs rounded-lg justify-start bg-white hover:bg-red-50 hover:text-red-700 text-red-700 font-extrabold shadow-sm" onClick={simulateCutoff}>
                <Zap className="mr-2 h-4 w-4 text-red-600" /> Execute Cut-off
              </Button>
            </CardContent>
          </Card>

          <Button onClick={handleLogout} variant="destructive" className="w-full h-10 rounded-lg bg-[#fff1f2] hover:bg-[#ffe4e6] text-[#E11D48] font-extrabold text-sm shadow-sm transition-colors border-none mt-2">
            <LogOut className="mr-2 h-4 w-4" /> Sign Out
          </Button>
        </TabsContent>

        <TabsContent value="faq" className="mt-0">
          <Card className="border-none shadow-sm rounded-xl bg-white">
            <CardHeader className="p-3 sm:p-4 pb-2 sm:pb-2">
              <CardTitle className="text-base font-extrabold text-[#0F172A]">Frequently Asked Questions</CardTitle>
            </CardHeader>
            <CardContent className="p-3 sm:p-4 pt-0 sm:pt-0 space-y-3">
              {[
                { q: "How does SmartWatts monitor my electricity?", a: "It uses sensors connected to your appliances and mainline to measure real-time power, sending data to the cloud." },
                { q: "What is the auto cut-off feature?", a: "It turns off an appliance when consumption exceeds the threshold, preventing overconsumption." },
                { q: "How accurate are the bill projections?", a: "Projections are estimates based on your patterns and set kWh rate; they may vary slightly from actual bills." },
                { q: "How do I update my Meralco rate?", a: "Update your kWh rate in Settings → Account → Billing Configuration." },
                { q: "What does the battery indicator show?", a: "It shows the backup battery level; alerts trigger below 20%." },
                { q: "Can I control appliances remotely?", a: "Yes! Use the Appliances screen to toggle devices (requires internet connection)." }
              ].map((faq, i) => (
                <div key={i} className="space-y-0.5">
                  <h4 className="text-sm font-extrabold text-[#0F172A]">{faq.q}</h4>
                  <p className="text-xs font-medium leading-snug text-[#64748B]">{faq.a}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="contact" className="mt-0">
          <Card className="border-none shadow-sm rounded-xl bg-white">
            <CardHeader className="p-3 sm:p-4 pb-2 sm:pb-2">
              <CardTitle className="text-base font-extrabold text-[#0F172A]">Contact Us</CardTitle>
              <CardDescription className="text-[11px] font-medium text-[#64748B]">Get in touch with support</CardDescription>
            </CardHeader>
            <CardContent className="p-3 sm:p-4 pt-0 sm:pt-0 space-y-2.5">
              <div className="flex items-center gap-3 p-3 rounded-lg bg-slate-50">
                <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center shadow-sm flex-shrink-0">
                  <Mail className="h-4 w-4 text-[#009cd1]" />
                </div>
                <div>
                  <h4 className="text-xs font-extrabold text-[#0F172A]">Email Support</h4>
                  <p className="text-[11px] font-bold text-[#009cd1]">support@smartwatts.ph</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3 p-3 rounded-lg bg-slate-50">
                <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center shadow-sm flex-shrink-0">
                  <HelpCircle className="h-4 w-4 text-[#009cd1]" />
                </div>
                <div>
                  <h4 className="text-xs font-extrabold text-[#0F172A]">Technical Support</h4>
                  <p className="text-[11px] font-bold text-[#009cd1]">tech@smartwatts.ph</p>
                </div>
              </div>

              <div className="p-3 rounded-lg bg-[#fffbeb] mt-2">
                <p className="text-[11px] font-medium text-[#92400e] leading-relaxed">
                  <strong className="font-black text-[#78350f]">Note:</strong> This is a prototype system. For production, ensure proper safety measures and certifications.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="about" className="mt-0">
          <Card className="border-none shadow-sm rounded-xl bg-white">
            <CardHeader className="p-3 sm:p-4 pb-2 sm:pb-2">
              <CardTitle className="text-base font-extrabold text-[#0F172A]">About SmartWatts</CardTitle>
            </CardHeader>
            <CardContent className="p-3 sm:p-4 pt-0 sm:pt-0 space-y-3">
              <div>
                <h4 className="text-[10px] font-bold uppercase tracking-widest text-[#64748B]">Version</h4>
                <p className="text-xs font-extrabold text-[#0F172A] mt-0.5">1.0.0 (Prototype)</p>
              </div>
              <div>
                <h4 className="text-[10px] font-bold uppercase tracking-widest text-[#64748B]">Overview</h4>
                <p className="text-xs font-medium leading-relaxed text-[#0F172A] mt-1">
                  SmartWatts is an intelligent energy monitoring system designed for Filipino households. It helps track, analyze, and control electricity consumption.
                </p>
              </div>
              <div>
                <h4 className="text-[10px] font-bold uppercase tracking-widest text-[#64748B] mb-1.5">Key Features</h4>
                <ul className="text-xs font-medium text-[#0F172A] space-y-1 leading-relaxed">
                  <li>• Real-time monitoring & remote control</li>
                  <li>• Automatic cut-off with thresholds</li>
                  <li>• Bill projection & historical data</li>
                </ul>
              </div>
              <div className="p-3 rounded-lg bg-[#fff1f2] mt-1">
                <p className="text-[11px] font-medium text-[#9f1239] leading-relaxed">
                  <strong className="font-black text-[#881337]">Safety Warning:</strong> Electrical work should only be performed by qualified electricians.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}