// BillingCycleProvider.tsx
// Wraps your entire app. On mount, checks if today is the billing reset day.
// If yes, renders BillingCycleScreen on top of everything (blocks all navigation).
// After the user completes the flow, saves new settings to Firestore and dismisses.

import { useState, useEffect, createContext, useContext, ReactNode } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import {
  doc,
  getDoc,
  getDocs,
  collection,
  query,
  orderBy,
  setDoc,
  updateDoc,
  Timestamp,
} from 'firebase/firestore';
import { auth, db } from '../utils/firebase/firebase-init';
import { BillingCycleScreen, BillingCycleSettings } from './BillingCycleScreen';
import { BillingReportData } from './BillingReportGenerator';

// ─── Context (optional — lets child components know if a reset just happened) ─

interface BillingCycleCtx {
  lastResetDate: string | null;
}
const BillingCycleContext = createContext<BillingCycleCtx>({ lastResetDate: null });
export const useBillingCycle = () => useContext(BillingCycleContext);

// ─── Provider ────────────────────────────────────────────────────────────────

interface Props { children: ReactNode }

export function BillingCycleProvider({ children }: Props) {
  const [currentUser, setCurrentUser]       = useState<User | null>(null);
  const [showPrompt, setShowPrompt]         = useState(false);
  const [settings, setSettings]             = useState<BillingCycleSettings | null>(null);
  const [reportData, setReportData]         = useState<BillingReportData | null>(null);
  const [lastResetDate, setLastResetDate]   = useState<string | null>(null);
  const [checked, setChecked]               = useState(false); // prevent double-check

  // 🔴 Set this to TRUE to force the screen to show for UI testing
  const forceShowForTesting = false; 

  // ── 1. Auth listener ───────────────────────────────────────────────────
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, user => setCurrentUser(user));
    return () => unsub();
  }, []);

  // ── 2. Check billing date whenever user loads ──────────────────────────
  useEffect(() => {
    if (!currentUser || checked) return;
    checkBillingDate(currentUser);
  }, [currentUser]);

  async function checkBillingDate(user: User) {
    setChecked(true);
    try {
      const userSnap = await getDoc(doc(db, 'users', user.uid));
      if (!userSnap.exists()) return;
      const profile = userSnap.data();

      // FIX: Use camelCase to match what SettingsScreen.tsx saves
      const billingDay: number  = profile.billingDay ?? 1;
      const lastReset: string   = profile.last_billing_reset ?? '';
      const today               = new Date();
      const todayStr            = today.toISOString().split('T')[0]; // "YYYY-MM-DD"

      // Fire only if today matches billing day AND we haven't already reset today
      // (Unless forceShowForTesting is true)
      if (!forceShowForTesting) {
        if (today.getDate() !== billingDay) return;
        if (lastReset === todayStr) return;
      }

      // ── Build report data ──────────────────────────────────────────────
      const liveSnap = await getDoc(
        doc(db, 'users', user.uid, 'mainline_readings', 'current')
      );
      
      let totalKwh = 0;
      let currentPower = 0;
      
      // FIX: Add safety check in case this document doesn't exist yet
      if (liveSnap.exists()) {
        totalKwh     = liveSnap.data().energy  ?? 0;
        currentPower = liveSnap.data().power   ?? 0;
      }

      // Daily readings for chart
      const dailySnap = await getDocs(
        query(collection(db, 'users', user.uid, 'daily_readings'), orderBy('date', 'asc'))
      );
      
      const dailyUsage = dailySnap.docs.map(d => ({
        date: d.data().date as string,
        kwh:  d.data().kwh  as number,
        cost: d.data().cost as number,
      }));

      // FIX: Ensure consistent naming with SettingsScreen
      const kwhRate  = profile.kwh_rate  ?? 10.50;
      const budget   = profile.budget    ?? 0;
      const userName = profile.name      ?? 'User';

      const prevMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1);
      const periodLabel = prevMonth.toLocaleString('default', { month: 'long', year: 'numeric' });

      const builtReportData: BillingReportData = {
        userName,
        billingPeriod: periodLabel,
        billingDate:   today.toLocaleDateString('en-PH', { year: 'numeric', month: 'long', day: 'numeric' }),
        totalKwh,
        finalBill:     totalKwh * kwhRate,
        budget,
        kwhRate,
        dailyUsage,
      };

      const builtSettings: BillingCycleSettings = {
        kwhRate,
        budget,
        billingDay,
        // FIX: Match SettingsScreen key
        alertThresholdPct: profile.alertThresholdPct ?? 80,
        periodLabel,
      };

      setReportData(builtReportData);
      setSettings(builtSettings);
      setShowPrompt(true);
    } catch (err) {
      console.error('[BillingCycleProvider] checkBillingDate error:', err);
    }
  }

  // ── 3. Handle completion: save settings + reset energy data ───────────
  async function handleComplete(newSettings: BillingCycleSettings) {
    if (!currentUser) return;
    const todayStr = new Date().toISOString().split('T')[0];

    try {
      // Save updated user profile settings
      await updateDoc(doc(db, 'users', currentUser.uid), {
        kwh_rate:             newSettings.kwhRate,
        budget:               newSettings.budget,
        // FIX: Save as camelCase to match the read logic
        billingDay:           newSettings.billingDay,
        alertThresholdPct:    newSettings.alertThresholdPct,
        current_period_label: newSettings.periodLabel,
        last_billing_reset:   todayStr,
      });

      // Archive last cycle's daily readings before clearing
      const dailySnap = await getDocs(
        collection(db, 'users', currentUser.uid, 'daily_readings')
      );
      if (!dailySnap.empty) {
        const archiveRef = doc(
          db,
          'users', currentUser.uid,
          'billing_history', newSettings.periodLabel.replace(' ', '_')
        );
        const archiveData = Object.fromEntries(
          dailySnap.docs.map(d => [d.id, d.data()])
        );
        
        await setDoc(archiveRef, {
          period:    newSettings.periodLabel,
          archivedAt: Timestamp.now(),
          readings:  archiveData,
          summary: {
            totalKwh:  reportData?.totalKwh  ?? 0,
            finalBill: reportData?.finalBill ?? 0,
            budget:    reportData?.budget    ?? 0,
            kwhRate:   reportData?.kwhRate   ?? newSettings.kwhRate,
          },
        });
      }

      // Reset the live energy reading to zero (Safely try/catch in case doc is missing)
      try {
        await updateDoc(doc(db, 'users', currentUser.uid, 'mainline_readings', 'current'), {
          energy: 0,
          reset_at: Timestamp.now(),
        });
      } catch (e) {
        console.warn('Could not reset mainline energy (doc might not exist yet)', e);
      }

      setLastResetDate(todayStr);
      setShowPrompt(false);
    } catch (err) {
      console.error('[BillingCycleProvider] handleComplete error:', err);
      // Still dismiss to avoid blocking the user indefinitely
      setShowPrompt(false);
    }
  }

  // ─────────────────────────────────────────────────────────────────────────
  return (
    <BillingCycleContext.Provider value={{ lastResetDate }}>
      {children}
      {showPrompt && settings && reportData && (
        <BillingCycleScreen
          currentSettings={settings}
          reportData={reportData}
          onComplete={handleComplete}
        />
      )}
    </BillingCycleContext.Provider>
  );
}