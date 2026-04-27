import { useState, useEffect, useMemo } from 'react';
import { Card, CardContent } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import {
  Bell, Zap, AlertCircle, Battery, Clock,
  CheckCircle, ShieldCheck, Check, ChevronDown, Wallet
} from 'lucide-react';
import { auth, db } from '../utils/firebase/firebase-init';
import { User, onAuthStateChanged } from 'firebase/auth';
import {
  collection, doc, onSnapshot, query,
  orderBy, updateDoc, Timestamp, limit, DocumentData, 
} from 'firebase/firestore';
import { toast } from 'sonner';

interface Alert extends DocumentData {
  id: string;
  message: string;
  read: boolean;
  timestamp: Timestamp;
  // Added 'budget_limit' to differentiate from 'threshold_exceeded' (Overload)
  type: 'low_battery' | 'threshold_exceeded' | 'budget_limit' | 'abnormal_consumption' | 'other';
}

interface CutoffLog extends DocumentData {
  id: string;
  appliance_name: string;
  reason: string;
  timestamp: Timestamp;
  power_reading?: number;
  read?: boolean;
}

// --- BRANDING & STYLING ---
const BRAND_GRADIENT = 'linear-gradient(135deg, #009cd1, #79e381)';
const DANGER_GRADIENT = 'linear-gradient(135deg, #e11d48, #fb7185)'; // Red for Overloads
const BRAND_COLOR = '#009CD1';

const alertConfig = {
  threshold_exceeded: {
    label: 'Overload Warning',
    Icon: AlertCircle,
    unreadGradient: DANGER_GRADIENT,
    themeColor: '#e11d48',
  },
  budget_limit: {
    label: 'Budget Limit Reached',
    Icon: Wallet,
    unreadGradient: BRAND_GRADIENT,
    themeColor: BRAND_COLOR,
  },
  low_battery: {
    label: 'Low Battery',
    Icon: Battery,
    unreadGradient: BRAND_GRADIENT,
    themeColor: BRAND_COLOR,
  },
  abnormal_consumption: {
    label: 'Abnormal Consumption',
    Icon: Zap,
    unreadGradient: BRAND_GRADIENT,
    themeColor: BRAND_COLOR,
  },
  other: {
    label: 'System Notification',
    Icon: Bell,
    unreadGradient: BRAND_GRADIENT,
    themeColor: BRAND_COLOR,
  },
} as const;

export function AlertsScreen() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [alerts, setAlerts]           = useState<Alert[]>([]);
  const [cutoffLogs, setCutoffLogs]   = useState<CutoffLog[]>([]);
  const [loading, setLoading]         = useState(true);
  const [activeTab, setActiveTab]     = useState('alerts');
  const [expandedCutoffs, setExpandedCutoffs] = useState<Set<string>>(new Set());

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      if (user) setCurrentUser(user);
      else { 
        setCurrentUser(null); 
        setAlerts([]); 
        setCutoffLogs([]); 
        setLoading(false); 
      }
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!currentUser) return;
    setLoading(true);
    
    const alertsQ = query(
      collection(db, 'users', currentUser.uid, 'alerts'), 
      orderBy('timestamp', 'desc'), 
      limit(50)
    );
    const unsubAlerts = onSnapshot(alertsQ, (snap) => {
      setAlerts(snap.docs.map(d => ({ id: d.id, ...d.data() } as Alert)));
      setLoading(false);
    }, () => toast.error('Failed to load alerts.'));

    const logsQ = query(
      collection(db, 'users', currentUser.uid, 'cutoff_logs'), 
      orderBy('timestamp', 'desc'), 
      limit(50)
    );
    const unsubLogs = onSnapshot(logsQ, (snap) => {
      setCutoffLogs(snap.docs.map(d => ({ id: d.id, ...d.data() } as CutoffLog)));
    }, () => toast.error('Failed to load cut-off logs.'));

    return () => { unsubAlerts(); unsubLogs(); };
  }, [currentUser]);

  const markAsRead = async (id: string) => {
    if (!currentUser) return;
    try { 
      await updateDoc(doc(db, 'users', currentUser.uid, 'alerts', id), { read: true }); 
    } catch { 
      toast.error('Failed to update alert.'); 
    }
  };

  const markCutoffAsRead = async (id: string) => {
    if (!currentUser) return;
    try { 
      await updateDoc(doc(db, 'users', currentUser.uid, 'cutoff_logs', id), { read: true }); 
    } catch { 
      toast.error('Failed to update log.'); 
    }
  };

  const toggleCutoffExpanded = (name: string) => {
    setExpandedCutoffs(prev => {
      const next = new Set(prev);
      next.has(name) ? next.delete(name) : next.add(name);
      return next;
    });
  };

  // Logic for Lists & Badges
  const sortedAlerts = useMemo(() => {
    return [...alerts].sort((a, b) => (a.read === b.read ? 0 : a.read ? 1 : -1));
  }, [alerts]);

  const unreadAlerts  = alerts.filter(a => !a.read).length;
  const unreadCutoffs = cutoffLogs.filter(l => l.read === false).length;

  const groupedCutoffs = useMemo(() => {
    const groups = new Map<string, {
      appliance_name: string;
      latest_timestamp: number;
      unread_count: number;
      logs: CutoffLog[];
    }>();

    cutoffLogs.forEach(log => {
      const ts = log.timestamp?.toMillis() || 0;
      const isUnread = log.read === false;
      const name = log.appliance_name || 'Unknown Appliance';

      if (!groups.has(name)) {
        groups.set(name, { appliance_name: name, latest_timestamp: ts, unread_count: 0, logs: [] });
      }
      
      const group = groups.get(name)!;
      group.logs.push(log);
      if (ts > group.latest_timestamp) group.latest_timestamp = ts;
      if (isUnread) group.unread_count += 1;
    });

    groups.forEach(g => g.logs.sort((a, b) => (b.timestamp?.toMillis() || 0) - (a.timestamp?.toMillis() || 0)));
    return Array.from(groups.values()).sort((a, b) => b.latest_timestamp - a.latest_timestamp);
  }, [cutoffLogs]);

  return (
    <div className="w-full pb-4 px-2 pt-2 min-h-screen font-sans space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0F172A]">Alerts & Cut-off History</h1>
          <p className="text-xs sm:text-sm font-medium mt-0.5 text-[#64748B]">
            {unreadAlerts + unreadCutoffs > 0
              ? `${unreadAlerts + unreadCutoffs} unread notification${unreadAlerts + unreadCutoffs > 1 ? 's' : ''}`
              : 'Your system is running smoothly'}
          </p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="h-11 grid w-full grid-cols-2 rounded-2xl border border-slate-100 bg-white shadow-sm p-1">
          {(['alerts', 'cutoffs'] as const).map((tab) => {
            const isActive = activeTab === tab;
            const badgeCount = tab === 'alerts' ? unreadAlerts : unreadCutoffs;
            return (
              <TabsTrigger
                key={tab}
                value={tab}
                className="rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2"
                style={isActive
                  ? { background: BRAND_GRADIENT, color: '#fff', boxShadow: '0 2px 8px rgba(0,156,209,0.25)' }
                  : { color: '#0F172A' }
                }
              >
                {tab === 'alerts' ? <Bell className="h-4 w-4" /> : <Zap className="h-4 w-4" />}
                {tab === 'alerts' ? 'System Alerts' : 'Cut-off Logs'}
                {badgeCount > 0 && (
                  <span
                    className="rounded-full px-2 py-0.5 text-[10px] font-black ml-1"
                    style={{
                      backgroundColor: isActive ? 'rgba(255,255,255,0.3)' : '#E11D48',
                      color: '#fff',
                    }}
                  >
                    {badgeCount}
                  </span>
                )}
              </TabsTrigger>
            );
          })}
        </TabsList>

        <TabsContent value="alerts" className="space-y-2.5 mt-0">
          {loading ? (
            <EmptyState icon={Bell} label="Loading alerts…" description="Checking Firestore..." pulse />
          ) : sortedAlerts.length === 0 ? (
            <EmptyState icon={ShieldCheck} label="No alerts" description="Everything looks good." />
          ) : (
            sortedAlerts.map((alert) => {
              const cfg = alertConfig[alert.type] ?? alertConfig.other;
              const isUnread = !alert.read;
              return (
                <div key={alert.id} className="rounded-xl overflow-hidden shadow-sm" style={{ border: isUnread ? 'none' : '1px solid #f1f5f9' }}>
                  <div className="flex items-stretch gap-3 p-3.5" style={{ background: isUnread ? cfg.unreadGradient : '#ffffff' }}>
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: isUnread ? 'rgba(255,255,255,0.2)' : '#f8fafc' }}>
                      <cfg.Icon className="h-5 w-5" style={{ color: isUnread ? '#ffffff' : '#64748b' }} />
                    </div>
                    <div className="flex-1 min-w-0 py-0.5">
                      <div className="flex items-start justify-between gap-2 mb-0.5">
                        <div className="flex items-center gap-2">
                          <p className="font-extrabold text-sm truncate" style={{ color: isUnread ? '#ffffff' : '#0F172A' }}>{cfg.label}</p>
                          {isUnread && <span className="rounded px-1.5 py-0.5 text-[9px] font-black uppercase bg-white" style={{ color: cfg.themeColor }}>New</span>}
                        </div>
                        <span className="text-[10px] font-bold" style={{ color: isUnread ? 'rgba(255,255,255,0.7)' : '#94a3b8' }}>
                          {alert.timestamp?.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className="text-xs font-medium" style={{ color: isUnread ? 'rgba(255,255,255,0.9)' : '#64748B' }}>{alert.message}</p>
                    </div>
                    {isUnread && (
                      <button onClick={() => markAsRead(alert.id)} className="w-8 h-8 flex items-center justify-center rounded-lg bg-white/20 text-white self-center"><Check className="h-4 w-4" /></button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </TabsContent>

        <TabsContent value="cutoffs" className="space-y-2.5 mt-0">
          {loading ? (
            <EmptyState icon={Zap} label="Loading logs…" description="Fetching cut-off history." pulse />
          ) : (
            groupedCutoffs.map((group) => {
              const hasUnread = group.unread_count > 0;
              const isExpanded = expandedCutoffs.has(group.appliance_name);
              return (
                <div key={group.appliance_name} className="rounded-xl overflow-hidden shadow-sm" style={{ border: hasUnread ? 'none' : '1px solid #f1f5f9' }}>
                  <button onClick={() => toggleCutoffExpanded(group.appliance_name)} className="w-full flex items-center justify-between p-3.5" style={{ background: hasUnread ? BRAND_GRADIENT : '#ffffff' }}>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: hasUnread ? 'rgba(255,255,255,0.2)' : '#f8fafc' }}>
                        <Zap className="h-5 w-5" style={{ color: hasUnread ? '#ffffff' : '#64748b' }} />
                      </div>
                      <div className="text-left">
                        <p className="font-extrabold text-sm" style={{ color: hasUnread ? '#ffffff' : '#0F172A' }}>{group.appliance_name}</p>
                        {hasUnread && <span className="rounded px-1.5 py-0.5 text-[9px] font-black bg-white" style={{ color: BRAND_COLOR }}>{group.unread_count} New</span>}
                      </div>
                    </div>
                    <ChevronDown className="h-5 w-5" style={{ transform: isExpanded ? 'rotate(180deg)' : '', color: hasUnread ? '#fff' : '#64748B' }} />
                  </button>
                  {isExpanded && (
                    <div className="bg-[#f8fafc] border-t border-slate-100">
                      {group.logs.map((log) => (
                        <div key={log.id} className="p-3.5 flex items-start justify-between border-b last:border-0 border-slate-200/60">
                          <div>
                            <span className="text-[10px] font-bold text-[#64748B] flex items-center gap-1"><Clock className="h-3 w-3"/> {log.timestamp?.toDate().toLocaleString()}</span>
                            <p className="text-xs font-bold text-[#0F172A] mt-1">{log.reason}</p>
                            {log.power_reading && <p className="text-[10px] text-[#009CD1] font-bold">Limit: ₱{log.power_reading}</p>}
                          </div>
                          {log.read === false && (
                            <button onClick={() => markCutoffAsRead(log.id)} className="h-8 w-8 rounded-lg bg-[#009CD1]/10 text-[#009CD1] flex items-center justify-center"><Check className="h-4 w-4"/></button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

function EmptyState({ icon: Icon, label, description, pulse }: { icon: React.ElementType; label: string; description: string; pulse?: boolean }) {
  return (
    <Card className="border border-slate-100 rounded-xl bg-white p-12 flex flex-col items-center text-center shadow-sm">
      <Icon className={`h-10 w-10 opacity-20 text-[#009CD1] mb-3 ${pulse ? 'animate-pulse' : ''}`} />
      <p className="text-base font-extrabold text-[#0F172A]">{label}</p>
      <p className="text-xs text-[#64748B] mt-1">{description}</p>
    </Card>
  );
}