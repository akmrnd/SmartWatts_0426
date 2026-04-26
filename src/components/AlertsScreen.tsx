import { useState, useEffect, useMemo } from 'react';
import { Card, CardContent } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import {
  Bell, Zap, AlertCircle, Battery, Clock,
  CheckCircle, ShieldCheck, Check, ChevronDown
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
  type: 'low_battery' | 'threshold_exceeded' | 'abnormal_consumption' | 'other';
}

interface CutoffLog extends DocumentData {
  id: string;
  appliance_name: string;
  reason: string;
  timestamp: Timestamp;
  power_reading?: number;
  read?: boolean;
}

// ── REVERSED BRAND GRADIENT ──
const BRAND_GRADIENT = 'linear-gradient(135deg, #009cd1, #79e381)';
const BRAND_COLOR = '#009CD1';

const alertConfig = {
  threshold_exceeded: {
    label: 'Threshold Exceeded',
    Icon: Zap,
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
    Icon: AlertCircle,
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

const cutoffCfg = {
  unreadGradient: BRAND_GRADIENT,
  themeColor: BRAND_COLOR,
};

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
      else { setCurrentUser(null); setAlerts([]); setCutoffLogs([]); setLoading(false); }
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!currentUser) return;
    setLoading(true);
    
    const alertsQ = query(collection(db, 'users', currentUser.uid, 'alerts'), orderBy('timestamp', 'desc'), limit(50));
    const unsubAlerts = onSnapshot(alertsQ, (snap) => {
      setAlerts(snap.docs.map(d => ({ id: d.id, ...d.data() } as Alert)));
      setLoading(false);
    }, () => toast.error('Failed to load alerts.'));

    const logsQ = query(collection(db, 'users', currentUser.uid, 'cutoff_logs'), orderBy('timestamp', 'desc'), limit(50));
    const unsubLogs = onSnapshot(logsQ, (snap) => {
      setCutoffLogs(snap.docs.map(d => ({ id: d.id, ...d.data() } as CutoffLog)));
    }, () => toast.error('Failed to load cut-off logs.'));

    return () => { unsubAlerts(); unsubLogs(); };
  }, [currentUser]);

  const markAsRead = async (id: string) => {
    if (!currentUser) return;
    try { await updateDoc(doc(db, 'users', currentUser.uid, 'alerts', id), { read: true }); }
    catch { toast.error('Failed to mark alert as read.'); }
  };

  const markCutoffAsRead = async (id: string) => {
    if (!currentUser) return;
    try { await updateDoc(doc(db, 'users', currentUser.uid, 'cutoff_logs', id), { read: true }); }
    catch { toast.error('Failed to mark log as read.'); }
  };

  const toggleCutoffExpanded = (name: string) => {
    setExpandedCutoffs(prev => {
      const next = new Set(prev);
      next.has(name) ? next.delete(name) : next.add(name);
      return next;
    });
  };

  const filteredAlerts = alerts.filter(a => a.type !== 'threshold_exceeded');
  
  const sortedAlerts = useMemo(() => {
    return [...filteredAlerts].sort((a, b) => (a.read === b.read ? 0 : a.read ? 1 : -1));
  }, [filteredAlerts]);

  // ── ACCORDION GROUPING LOGIC ──
  const groupedCutoffs = useMemo(() => {
    const groups = new Map<string, {
      appliance_name: string;
      latest_timestamp: number;
      unread_count: number;
      logs: CutoffLog[];
    }>();

    cutoffLogs.forEach(log => {
      const ts = log.timestamp?.toMillis() || 0;
      const isUnread = !(log.read ?? false);
      const name = log.appliance_name || 'Unknown Appliance';

      if (!groups.has(name)) {
        groups.set(name, { appliance_name: name, latest_timestamp: ts, unread_count: 0, logs: [] });
      }
      
      const group = groups.get(name)!;
      group.logs.push(log);
      if (ts > group.latest_timestamp) group.latest_timestamp = ts;
      if (isUnread) group.unread_count += 1;
    });

    // Sort logs inside each group newest to oldest
    groups.forEach(g => g.logs.sort((a, b) => (b.timestamp?.toMillis() || 0) - (a.timestamp?.toMillis() || 0)));

    // Sort groups so the appliance with the newest cut-off is at the top
    return Array.from(groups.values()).sort((a, b) => b.latest_timestamp - a.latest_timestamp);
  }, [cutoffLogs]);

  const unreadAlerts  = filteredAlerts.filter(a => !a.read).length;
  const unreadCutoffs = cutoffLogs.filter(l => !(l.read ?? false)).length;

  return (
    <div className="w-full pb-4 px-2 pt-2 min-h-screen font-sans space-y-4">

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0F172A]">Alerts & Cut-off History</h1>
          <p className="text-xs sm:text-sm font-medium mt-0.5 text-[#64748B]">
            {unreadAlerts + unreadCutoffs > 0
              ? `${unreadAlerts + unreadCutoffs} unread message${unreadAlerts + unreadCutoffs > 1 ? 's' : ''}`
              : 'Everything is up to date'}
          </p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="text-muted-foreground h-9 items-center justify-center grid w-full grid-cols-2 rounded-2xl border border-slate-100 bg-white shadow-sm p-1">
          {(['alerts', 'cutoffs'] as const).map((tab) => {
            const isActive = activeTab === tab;
            const badge    = tab === 'alerts' ? unreadAlerts : unreadCutoffs;
            return (
              <TabsTrigger
                key={tab}
                value={tab}
                className="h-[calc(100%-1px)] flex-1 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2"
                style={isActive
                  ? { background: BRAND_GRADIENT, color: '#fff', boxShadow: '0 2px 8px rgba(0,156,209,0.25)' }
                  : { color: '#0F172A' }
                }
              >
                {tab === 'alerts' ? <Bell className="h-4 w-4" /> : <Zap className="h-4 w-4" />}
                {tab === 'alerts' ? 'System Alerts' : 'Cut-off Logs'}
                {badge > 0 && (
                  <span
                    className="rounded-full px-1.5 py-0.5 text-[9px] font-black leading-none ml-0.5"
                    style={{
                      backgroundColor: isActive ? 'rgba(255,255,255,0.3)' : '#fff1f2',
                      color: isActive ? '#fff' : '#E11D48',
                    }}
                  >
                    {badge}
                  </span>
                )}
              </TabsTrigger>
            );
          })}
        </TabsList>

        <TabsContent value="alerts" className="space-y-2.5 mt-0">
          {loading ? (
            <EmptyState icon={Bell} label="Loading alerts…" description="Fetching your notifications." pulse />
          ) : sortedAlerts.length === 0 ? (
            <EmptyState icon={ShieldCheck} label="All clear" description="No alerts right now." />
          ) : (
            sortedAlerts.map((alert) => {
              const cfg = alertConfig[alert.type] ?? alertConfig.other;
              const isUnread = !alert.read;

              const bgStyle = isUnread ? cfg.unreadGradient : '#ffffff';
              const textColorMain = isUnread ? '#ffffff' : '#0F172A';
              const textColorSub = isUnread ? 'rgba(255,255,255,0.9)' : '#64748B';
              const textColorTime = isUnread ? 'rgba(255,255,255,0.7)' : '#94a3b8';
              const iconBg = isUnread ? 'rgba(255,255,255,0.2)' : '#f8fafc';
              const iconColor = isUnread ? '#ffffff' : '#64748b'; 

              return (
                <div
                  key={alert.id}
                  className="rounded-xl overflow-hidden transition-all shadow-sm"
                  style={{ border: isUnread ? 'none' : '1px solid #f1f5f9' }}
                >
                  <div className="flex items-stretch gap-3 p-3.5" style={{ background: bgStyle }}>
                    
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm" style={{ backgroundColor: iconBg }}>
                      <cfg.Icon className="h-5 w-5" style={{ color: iconColor }} />
                    </div>

                    <div className="flex-1 min-w-0 py-0.5">
                      <div className="flex items-start justify-between gap-2 mb-0.5">
                        <div className="flex items-center gap-2 min-w-0">
                          <p className="font-extrabold text-sm tracking-tight truncate" style={{ color: textColorMain }}>
                            {cfg.label}
                          </p>
                          {isUnread && (
                            <span
                              className="rounded px-1.5 py-0.5 text-[9px] font-black uppercase tracking-widest flex-shrink-0 shadow-sm"
                              style={{ backgroundColor: '#ffffff', color: cfg.themeColor }}
                            >
                              New
                            </span>
                          )}
                        </div>
                        <span className="flex items-center gap-1 text-[10px] font-bold flex-shrink-0 pt-0.5" style={{ color: textColorTime }}>
                          {alert.timestamp?.toDate().toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}
                        </span>
                      </div>
                      
                      <p className="text-xs font-medium leading-snug" style={{ color: textColorSub }}>
                        {alert.message}
                      </p>
                    </div>

                    {isUnread && (
                      <button
                        onClick={() => markAsRead(alert.id)}
                        className="w-8 h-8 flex items-center justify-center rounded-lg transition-colors hover:bg-white/30 self-center flex-shrink-0 ml-1"
                        style={{ backgroundColor: iconBg, color: '#ffffff' }}
                      >
                        <Check className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </TabsContent>

        <TabsContent value="cutoffs" className="space-y-2.5 mt-0">
          {loading ? (
            <EmptyState icon={Zap} label="Loading logs…" description="Fetching automated actions." pulse />
          ) : groupedCutoffs.length === 0 ? (
            <EmptyState icon={CheckCircle} label="No automated actions" description="Auto cut-offs will appear here." />
          ) : (
            groupedCutoffs.map((group) => {
              const p = cutoffCfg;
              const hasUnread = group.unread_count > 0;
              const isExpanded = expandedCutoffs.has(group.appliance_name);

              // Accordion Header Styles
              const bgStyle = hasUnread ? p.unreadGradient : '#ffffff';
              const textColorMain = hasUnread ? '#ffffff' : '#0F172A';
              const textColorSub = hasUnread ? 'rgba(255,255,255,0.9)' : '#64748B';
              const iconBg = hasUnread ? 'rgba(255,255,255,0.2)' : '#f8fafc';
              const iconColor = hasUnread ? '#ffffff' : '#64748b';

              return (
                <div
                  key={group.appliance_name}
                  className="rounded-xl overflow-hidden transition-all shadow-sm"
                  style={{ border: hasUnread ? 'none' : '1px solid #f1f5f9' }}
                >
                  {/* ── Accordion Header ── */}
                  <button
                    onClick={() => toggleCutoffExpanded(group.appliance_name)}
                    className="w-full flex items-center justify-between p-3.5 focus:outline-none transition-colors text-left"
                    style={{ background: bgStyle }}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm" style={{ backgroundColor: iconBg }}>
                        <Zap className="h-5 w-5" style={{ color: iconColor }} />
                      </div>
                      
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="font-extrabold text-sm tracking-tight truncate" style={{ color: textColorMain }}>
                            {group.appliance_name}
                          </p>
                          {hasUnread && (
                            <span
                              className="rounded px-1.5 py-0.5 text-[9px] font-black uppercase tracking-widest flex-shrink-0 shadow-sm"
                              style={{ backgroundColor: '#ffffff', color: p.themeColor }}
                            >
                              {group.unread_count} New
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] font-medium leading-snug mt-0.5" style={{ color: textColorSub }}>
                          {group.logs.length} cut-off event{group.logs.length !== 1 ? 's' : ''} recorded
                        </p>
                      </div>
                    </div>

                    <ChevronDown 
                      className="h-5 w-5 flex-shrink-0 ml-2 transition-transform duration-200" 
                      style={{ transform: isExpanded ? 'rotate(180deg)' : 'rotate(0)', color: hasUnread ? '#ffffff' : '#64748B' }} 
                    />
                  </button>

                  {/* ── Accordion Expanded History List ── */}
                  {isExpanded && (
                    <div className="bg-[#f8fafc] border-t border-slate-100 flex flex-col">
                      {group.logs.map((log, index) => {
                        const isLogUnread = !(log.read ?? false);
                        
                        return (
                          <div 
                            key={log.id} 
                            className={`p-3.5 flex items-start gap-3 transition-colors hover:bg-slate-50 ${index !== group.logs.length - 1 ? 'border-b border-slate-200/60' : ''}`}
                          >
                            <div className="flex-1 min-w-0">
                              <div className="flex justify-between items-center mb-1">
                                <span className="flex items-center gap-1.5 text-[10px] font-bold text-[#64748B]">
                                  <Clock className="h-3.5 w-3.5" />
                                  {log.timestamp?.toDate().toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}
                                </span>
                                {isLogUnread && <div className="w-2 h-2 rounded-full shadow-sm" style={{ backgroundColor: p.themeColor }} />}
                              </div>
                              
                              <p className="text-xs font-bold text-[#0F172A] mt-1">{log.reason}</p>
                              
                              {log.power_reading && (
                                <p className="text-[10px] font-medium text-[#64748B] mt-0.5">
                                  Trigger Limit: ₱{log.power_reading}
                                </p>
                              )}
                            </div>

                            {/* Individual Mark as Read */}
                            {isLogUnread && (
                              <button
                                onClick={(e) => { e.stopPropagation(); markCutoffAsRead(log.id); }}
                                className="h-8 w-8 rounded-lg flex items-center justify-center flex-shrink-0 transition-colors"
                                style={{ backgroundColor: `${p.themeColor}15`, color: p.themeColor }}
                              >
                                <Check className="h-4 w-4" />
                              </button>
                            )}
                          </div>
                        );
                      })}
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
    <Card className="border border-slate-100 rounded-xl bg-white p-8 flex flex-col items-center text-center shadow-sm mt-4">
      <Icon className={`h-8 w-8 opacity-20 text-[#009CD1] mb-2 ${pulse ? 'animate-pulse' : ''}`} />
      <p className="text-sm font-extrabold text-[#0F172A]">{label}</p>
      <p className="text-[11px] text-[#64748B] mt-0.5">{description}</p>
    </Card>
  );
}