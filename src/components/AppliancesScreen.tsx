import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Switch } from './ui/switch';
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger,
} from './ui/dialog';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from './ui/select';
import {
  Plug, Plus, Power, Settings, Trash2, Zap, AlertTriangle, Link, Unlink, Activity, ChevronDown,
} from 'lucide-react';
import { toast } from 'sonner';

import { auth, db } from '../utils/firebase/firebase-init';
import {
  collection, query, onSnapshot, addDoc, updateDoc, deleteDoc,
  doc, serverTimestamp, setDoc,
} from 'firebase/firestore';
import { onAuthStateChanged, User } from 'firebase/auth';

export const applianceTypes = [
  'Air Conditioner', 'Refrigerator', 'Television', 'Washing Machine',
  'Electric Fan', 'Water Heater', 'Rice Cooker', 'Microwave',
  'Computer', 'Lighting', 'Other',
];

type Appliance = {
  id: string;
  name: string;
  type: string;
  target_daily_cost: number;
  threshold: number;
  auto_cutoff: boolean;
  pin: number;
  relay_status: 'on' | 'off';
  daily_energy?: number;
  monthly_energy?: number; // Added to calculate Monthly Bill
  createdAt: any;
};

const PHYSICAL_PLUG_ID = 'PLUG_ID_001';
const DEFAULT_RATE = 13.67;

export function AppliancesScreen() {
  const [appliances, setAppliances] = useState<Appliance[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [userRate, setUserRate] = useState(DEFAULT_RATE);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingAppliance, setEditingAppliance] = useState<Appliance | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [deletingApplianceId, setDeletingApplianceId] = useState<string | null>(null);
  const [activeApplianceId, setActiveApplianceId] = useState<string | null>(null);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [formData, setFormData] = useState({
    name: '', type: 'Other', targetCost: '50', auto_cutoff: false, pin: '0', claimCode: '',
  });

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, user => setCurrentUser(user));
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!currentUser) return;
    const unsub = onSnapshot(doc(db, 'users', currentUser.uid), d => {
      if (d.exists() && d.data().kwh_rate) setUserRate(d.data().kwh_rate);
    });
    return () => unsub();
  }, [currentUser]);

  useEffect(() => {
    if (!currentUser) return;
    const unsub = onSnapshot(query(collection(db, 'users', currentUser.uid, 'appliances')), snap => {
      setAppliances(snap.docs.map(d => ({ id: d.id, ...d.data() } as Appliance)));
    });
    return () => unsub();
  }, [currentUser]);

  useEffect(() => {
    if (!currentUser) return;
    const unsub = onSnapshot(doc(db, 'plug_assignments', PHYSICAL_PLUG_ID), d => {
      setActiveApplianceId(d.exists() ? d.data().activeApplianceId : null);
    });
    return () => unsub();
  }, [currentUser]);

  const toggleExpanded = (id: string) => {
    setExpandedIds(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const resetForm = () => {
    setEditingAppliance(null);
    setFormData({ name: '', type: 'Other', targetCost: '50', auto_cutoff: false, pin: '0', claimCode: '' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    const dataToSave = {
      name: formData.name, type: formData.type,
      target_daily_cost: parseFloat(formData.targetCost), threshold: 2500,
      auto_cutoff: formData.auto_cutoff, pin: parseInt(formData.pin),
    };
    try {
      if (editingAppliance) {
        await updateDoc(doc(db, 'users', currentUser.uid, 'appliances', editingAppliance.id), dataToSave);
        toast.success('Appliance updated');
      } else {
        await addDoc(collection(db, 'users', currentUser.uid, 'appliances'), {
          ...dataToSave, relay_status: 'off', daily_energy: 0, monthly_energy: 0, createdAt: serverTimestamp(),
        });
        toast.success('Appliance added');
        if (formData.claimCode.length === 6) {
          await setDoc(doc(db, 'provisioning', formData.claimCode), { userId: currentUser.uid, physicalPlugId: PHYSICAL_PLUG_ID });
          toast.success(`Plug ${formData.claimCode} claimed!`);
        }
      }
      setIsAddDialogOpen(false);
      resetForm();
    } catch { toast.error('Failed to save appliance'); }
  };

  const handleSelectAppliance = async (id: string) => {
    if (!currentUser) return;
    const ref = doc(db, 'plug_assignments', PHYSICAL_PLUG_ID);
    try {
      if (activeApplianceId === id) {
        await setDoc(ref, { activeApplianceId: null, userId: null });
        toast.info('Plug unassigned.');
      } else {
        await setDoc(ref, { activeApplianceId: id, userId: currentUser.uid });
        toast.success('Plug assigned.');
      }
    } catch { toast.error('Failed to assign plug.'); }
  };

  const handleToggleRelay = async (appliance: Appliance) => {
    if (!currentUser) return;
    if (appliance.id !== activeApplianceId) { toast.error('Assign the plug to this appliance first.'); return; }
    try {
      const newStatus = appliance.relay_status === 'on' ? 'off' : 'on';
      await updateDoc(doc(db, 'users', currentUser.uid, 'appliances', appliance.id), { relay_status: newStatus });
      await addDoc(collection(db, 'users', currentUser.uid, 'control_logs'), {
        appliance_id: appliance.id, appliance_name: appliance.name,
        action: newStatus, source: 'user', timestamp: serverTimestamp(),
      });
      toast.success(`${appliance.name} turned ${newStatus}`);
    } catch { toast.error('Failed to control appliance'); }
  };

  const confirmDelete = async () => {
    if (!currentUser || !deletingApplianceId) return;
    if (deletingApplianceId === activeApplianceId)
      await setDoc(doc(db, 'plug_assignments', PHYSICAL_PLUG_ID), { activeApplianceId: null });
    try {
      await deleteDoc(doc(db, 'users', currentUser.uid, 'appliances', deletingApplianceId));
      toast.success('Appliance deleted');
    } catch { toast.error('Failed to delete'); }
    finally { setIsDeleteDialogOpen(false); setDeletingApplianceId(null); }
  };

  const openEditDialog = (a: Appliance) => {
    setEditingAppliance(a);
    setFormData({ name: a.name, type: a.type, targetCost: a.target_daily_cost?.toString() || '50', auto_cutoff: a.auto_cutoff, pin: a.pin?.toString() || '0', claimCode: '' });
    setIsAddDialogOpen(true);
  };

  const applianceToDelName = appliances.find(a => a.id === deletingApplianceId)?.name || 'this appliance';

  return (
    <div className="w-full pb-2 px-2 pt-2 min-h-screen font-sans space-y-3">

      {/* ── Header ── */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#0F172A]">Appliance Controls</h1>
          <p className="text-sm font-medium mt-0.5 text-[#64748B]">
            {appliances.length} device{appliances.length !== 1 ? 's' : ''} · {appliances.filter(a => a.relay_status === 'on').length} active
          </p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={open => { setIsAddDialogOpen(open); if (!open) resetForm(); }}>
          <DialogTrigger asChild>
            <Button
              className="rounded-xl font-bold text-xs text-white border-none h-8 px-3 flex items-center gap-1 shadow-sm transition-opacity hover:opacity-90"
              style={{ background: 'linear-gradient(135deg, #79e381, #009cd1)' }}
            >
              <Plus className="h-3.5 w-3.5" /> Add new appliance
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md rounded-2xl border-slate-100 bg-white font-sans">
            <DialogHeader>
              <DialogTitle className="font-extrabold text-lg text-[#212529]">
                {editingAppliance ? 'Edit' : 'Add'} Appliance
              </DialogTitle>
              <DialogDescription className="text-xs text-[#212529]/60">
                Configure settings and daily cost limit.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-3 pt-1">
              <div className="space-y-1">
                <Label className="text-[10px] font-bold uppercase tracking-widest text-[#212529]/50">Name</Label>
                <Input value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Living Room AC" required className="rounded-lg border-slate-200 font-bold h-9 text-sm focus:border-[#009CD1]" />
              </div>
              <div className="space-y-1">
                <Label className="text-[10px] font-bold uppercase tracking-widest text-[#212529]/50">Type</Label>
                <Select value={formData.type} onValueChange={v => setFormData({ ...formData, type: v })}>
                  <SelectTrigger className="rounded-lg border-slate-200 font-bold h-9 text-sm focus:border-[#009CD1]"><SelectValue /></SelectTrigger>
                  <SelectContent className="rounded-lg bg-white">
                    {applianceTypes.map(t => <SelectItem key={t} value={t} className="text-sm font-semibold">{t}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label className="text-[10px] font-bold uppercase tracking-widest text-[#212529]/50">Daily Limit (₱)</Label>
                  <Input type="number" className="rounded-lg border-slate-200 font-bold h-9 text-sm focus:border-[#009CD1]" value={formData.targetCost}
                    onChange={e => setFormData({ ...formData, targetCost: e.target.value })} min="1" required />
                </div>
                {!editingAppliance && (
                  <div className="space-y-1">
                    <Label className="text-[10px] font-bold uppercase tracking-widest text-[#212529]/50">Claim Code</Label>
                    <Input value={formData.claimCode} onChange={e => setFormData({ ...formData, claimCode: e.target.value })}
                      placeholder="Optional" maxLength={6} className="rounded-lg border-slate-200 font-bold h-9 text-sm focus:border-[#009CD1]" />
                  </div>
                )}
              </div>
              <div className="flex items-center justify-between px-3 py-2.5 rounded-lg bg-[#30bee1]/5 border border-[#30bee1]/20">
                <div>
                  <p className="text-sm font-extrabold text-[#212529]">Auto Cut-off</p>
                  <p className="text-[10px] text-[#212529]/50">Turn off when daily limit is reached</p>
                </div>
                {/* ── Auto Cutoff Switch (Turns Turquoise when active) ── */}
                <Switch 
                  checked={formData.auto_cutoff} 
                  onCheckedChange={c => setFormData({ ...formData, auto_cutoff: c })} 
                  className="data-[state=checked]:bg-[#009CD1]"
                />
              </div>
              <div className="flex gap-2 pt-1">
                <Button type="button" variant="outline" className="flex-1 rounded-lg font-bold border-slate-200 h-9 text-sm text-[#212529] hover:bg-slate-50" onClick={() => setIsAddDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" className="flex-1 rounded-lg font-bold text-white border-none h-9 text-sm shadow-sm hover:opacity-90"
                  style={{ background: 'linear-gradient(135deg, #79e381, #009cd1)' }}>
                  {editingAppliance ? 'Save' : 'Add'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* ── Empty state ── */}
      {appliances.length === 0 ? (
        <Card className="border border-slate-100 rounded-xl bg-white p-8 flex flex-col items-center text-center shadow-sm">
          <Activity className="h-7 w-7 opacity-20 text-[#009CD1] mb-2" />
          <p className="text-sm font-extrabold text-[#212529]">No appliances yet</p>
          <p className="text-[11px] text-[#212529]/50 mt-0.5">Add a device to start tracking daily cost.</p>
        </Card>
      ) : (
        // ── 3-column grid for desktop, 2 for tablet, 1 for mobile ──
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {appliances.map(appliance => {
            const isActive = activeApplianceId === appliance.id;
            const isOn = appliance.relay_status === 'on';
            const isExpanded = expandedIds.has(appliance.id);

            // Cost Calculations
            const dailyKwh = appliance.daily_energy || 0;
            const monthlyKwh = appliance.monthly_energy || 0;
            
            const todayBill = dailyKwh * userRate;
            const monthlyBill = monthlyKwh * userRate;
            
            const dailyLimit = appliance.target_daily_cost || 50;
            const billPct = Math.min((todayBill / dailyLimit) * 100, 100);
            
            const isOver = todayBill >= dailyLimit;
            const isNear = billPct >= 80 && !isOver;

            // Dynamic Styling based on Active State
            const cardBg = isActive ? 'linear-gradient(135deg, #009cd1, #79e381)' : '#ffffff';
            const textColorMain = isActive ? '#ffffff' : '#212529';
            const textColorSub = isActive ? 'rgba(255,255,255,0.7)' : 'rgba(33,37,41,0.5)';
            const borderStyle = isActive ? 'none' : '1px solid #f1f5f9';
            
            // Progress Bar Color based on limits
            const barColor = isOver ? '#E11D48' : isNear ? '#f59e0b' : isActive ? '#ffffff' : '#009CD1';

            return (
              <div
                key={appliance.id}
                className="rounded-[14px] overflow-hidden transition-all shadow-sm"
                style={{ background: cardBg, border: borderStyle }}
              >
                <div className="rounded-[10px] bg-white overflow-hidden" style={{ background: isActive ? 'transparent' : 'white' }}>

                  {/* ── Collapsed row — name + today bill + toggle + chevron ── */}
                  <div className="flex items-center px-3 py-2.5 gap-2">

                    {/* Chevron + name — tappable area to expand */}
                    <button
                      onClick={() => toggleExpanded(appliance.id)}
                      className="flex items-center gap-2 flex-1 min-w-0 text-left focus:outline-none"
                    >
                      <ChevronDown className="h-3.5 w-3.5 flex-shrink-0 transition-transform duration-200"
                        style={{ transform: isExpanded ? 'rotate(180deg)' : 'rotate(0)', color: textColorSub }} />
                      <div className="min-w-0">
                        <p className="font-extrabold text-xs tracking-tight truncate leading-snug" style={{ color: textColorMain }}>{appliance.name}</p>
                        <p className="text-[9px] font-medium truncate" style={{ color: textColorSub }}>{appliance.type}</p>
                      </div>
                    </button>

                    {/* Today bill */}
                    <div className="text-right flex-shrink-0 mr-1">
                      <p className="text-[8px] font-bold uppercase tracking-widest leading-none mb-0.5" style={{ color: textColorSub }}>Today</p>
                      <p className="text-sm font-black leading-none" style={{ color: isOver && !isActive ? '#E11D48' : textColorMain }}>
                        ₱{todayBill.toFixed(2)}
                      </p>
                    </div>

                    {/* ── Card Switch (Turns Navy Blue when active to stand out) ── */}
                    <Switch
                      checked={isOn}
                      disabled={!isActive}
                      onCheckedChange={() => handleToggleRelay(appliance)}
                      className="flex-shrink-0 data-[state=checked]:bg-[#009CD1] data-[state=unchecked]:bg-black/20"
                      style={{ opacity: !isActive ? 0.35 : 1 }}
                    />
                  </div>

                  {/* ── Expanded panel ── */}
                  {isExpanded && (
                    <div className="px-3 pt-2 pb-3 flex flex-col gap-2" style={{ borderTop: `1px solid ${isActive ? 'rgba(255,255,255,0.2)' : '#f1f5f9'}` }}>

                      {/* KPI: energy used today + daily limit + monthly bill */}
                      <div className="grid grid-cols-3 gap-1.5">
                        <div className="rounded-lg px-2 py-1.5" style={{ backgroundColor: isActive ? 'rgba(255,255,255,0.1)' : '#f8fafc', border: isActive ? 'none' : '1px solid #f1f5f9' }}>
                          <p className="text-[8px] font-bold uppercase tracking-widest" style={{ color: textColorSub }}>Used Today</p>
                          <p className="text-xs font-extrabold mt-0.5 leading-none" style={{ color: isActive ? textColorMain : '#1e3a8a' }}>
                            {dailyKwh.toFixed(3)}<span className="text-[8px] ml-0.5 opacity-60 font-bold">kWh</span>
                          </p>
                        </div>
                        <div className="rounded-lg px-2 py-1.5" style={{ backgroundColor: isActive ? 'rgba(255,255,255,0.1)' : '#f8fafc', border: isActive ? 'none' : '1px solid #f1f5f9' }}>
                          <p className="text-[8px] font-bold uppercase tracking-widest" style={{ color: textColorSub }}>Daily Limit</p>
                          <p className="text-xs font-extrabold mt-0.5 leading-none" style={{ color: textColorMain }}>
                            ₱{dailyLimit}<span className="text-[8px] ml-0.5 opacity-50 font-bold">/day</span>
                          </p>
                        </div>
                        <div className="rounded-lg px-2 py-1.5" style={{ backgroundColor: isActive ? 'rgba(255,255,255,0.1)' : '#f0f9ff', border: isActive ? 'none' : '1px solid #e0f2fe' }}>
                          <p className="text-[8px] font-bold uppercase tracking-widest" style={{ color: isActive ? textColorSub : '#009CD1' }}>Total Bill</p>
                          <p className="text-xs font-extrabold mt-0.5 leading-none" style={{ color: isActive ? textColorMain : '#1e3a8a' }}>
                            ₱{monthlyBill.toFixed(2)}
                          </p>
                        </div>
                      </div>

                      {/* Progress bar */}
                      <div className="flex flex-col gap-1 mt-1">
                        <div className="h-1 w-full rounded-full overflow-hidden" style={{ backgroundColor: isActive ? 'rgba(255,255,255,0.2)' : '#f1f5f9' }}>
                          <div className="h-full rounded-full transition-all"
                            style={{
                              width: `${billPct}%`,
                              background: barColor,
                            }} />
                        </div>
                        <div className="flex justify-between items-center">
                          {appliance.auto_cutoff ? (
                            <p className="text-[8px] font-bold uppercase tracking-widest" style={{ color: isActive ? '#ffffff' : '#009CD1' }}>
                              Auto Cut-off Active
                            </p>
                          ) : <span />}
                          <p className="text-[9px] font-bold" style={{ color: textColorSub }}>{billPct.toFixed(0)}% used</p>
                        </div>
                      </div>

                      {/* ── Action row ── */}
                      <div className="flex items-center gap-1.5 pt-1">

                        {/* Assign / Unassign */}
                        <Button
                          onClick={() => handleSelectAppliance(appliance.id)}
                          className="flex-1 rounded-lg h-7 text-[10px] font-bold border-none transition-all"
                          style={isActive
                            ? { backgroundColor: 'rgba(255,255,255,0.2)', color: '#ffffff' }
                            : { backgroundColor: '#f1f5f9', color: '#212529' }
                          }
                        >
                          {isActive
                            ? <><Unlink className="mr-1 h-2.5 w-2.5" />Unassign</>
                            : <><Link className="mr-1 h-2.5 w-2.5" />Assign</>
                          }
                        </Button>

                        {/* Edit */}
                        <button
                          onClick={() => openEditDialog(appliance)}
                          className="h-7 w-7 flex items-center justify-center rounded-lg transition-colors"
                          style={{ backgroundColor: isActive ? 'rgba(255,255,255,0.1)' : '#f8fafc', color: isActive ? '#ffffff' : '#64748b' }}
                        >
                          <Settings className="h-3 w-3" />
                        </button>

                        {/* Delete */}
                        <button
                          onClick={() => { setDeletingApplianceId(appliance.id); setIsDeleteDialogOpen(true); }}
                          className="h-7 w-7 flex items-center justify-center rounded-lg transition-colors hover:bg-red-500 hover:text-white"
                          style={{ backgroundColor: isActive ? 'rgba(255,255,255,0.1)' : '#fff1f2', color: isActive ? '#ffffff' : '#E11D48' }}
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ── Delete Dialog ── */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent className="rounded-2xl max-w-sm border-slate-100 bg-white font-sans">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 font-extrabold text-red-500 text-base">
              <AlertTriangle className="w-4 h-4" /> Remove Appliance
            </DialogTitle>
            <DialogDescription className="text-xs text-[#212529]/60 pt-1 leading-relaxed">
              Delete <strong className="text-[#212529]">{applianceToDelName}</strong>? This cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2">
            <Button variant="outline" className="rounded-lg h-8 font-bold border-slate-200 text-sm" onClick={() => setIsDeleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button className="rounded-lg h-8 font-bold text-white bg-red-500 border-none text-sm shadow-sm" onClick={confirmDelete}>
              Delete
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}