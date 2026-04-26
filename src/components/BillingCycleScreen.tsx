// BillingCycleScreen.tsx
// Full-screen blocking prompt shown on billing date.
// Guides user through: (1) generate report → (2) update cycle settings → (3) confirm reset

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import {
  FileText,
  RefreshCw,
  ChevronRight,
  Check,
  Zap,
  DollarSign,
  Calendar,
  Bell,
  Loader2,
  Download,
  SkipForward,
} from 'lucide-react';
import { generateBillingReport, BillingReportData } from './BillingReportGenerator';

// ─── Types ───────────────────────────────────────────────────────────────────

export interface BillingCycleSettings {
  kwhRate: number;
  budget: number;
  billingDay: number;         // day of month billing resets (e.g. 1)
  alertThresholdPct: number;  // warn at X% of budget
  periodLabel: string;        // e.g. "April 2026"
}

interface BillingCycleScreenProps {
  currentSettings: BillingCycleSettings;
  reportData: BillingReportData;
  onComplete: (newSettings: BillingCycleSettings) => Promise<void>;
}

// ─── Step indicators ─────────────────────────────────────────────────────────

const STEPS = [
  { id: 1, label: 'Report' },
  { id: 2, label: 'Settings' },
  { id: 3, label: 'Reset'   },
];

// ─── Component ───────────────────────────────────────────────────────────────

export function BillingCycleScreen({
  currentSettings,
  reportData,
  onComplete,
}: BillingCycleScreenProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [reportGenerated, setReportGenerated] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Editable settings state — pre-filled with current values
  const [kwhRate, setKwhRate]               = useState(currentSettings.kwhRate.toString());
  const [budget, setBudget]                 = useState(currentSettings.budget.toString());
  const [billingDay, setBillingDay]         = useState(currentSettings.billingDay.toString());
  const [alertPct, setAlertPct]             = useState(currentSettings.alertThresholdPct.toString());
  const [periodLabel, setPeriodLabel]       = useState(nextPeriodLabel());

  function nextPeriodLabel(): string {
    const now = new Date();
    return now.toLocaleString('default', { month: 'long', year: 'numeric' });
  }

  // ── Handlers ────────────────────────────────────────────────────────────

  function handleGenerateReport() {
    setGenerating(true);
    setTimeout(() => {
      generateBillingReport(reportData);
      setReportGenerated(true);
      setGenerating(false);
    }, 800); // brief delay for UX
  }

  async function handleComplete() {
    setSubmitting(true);
    const newSettings: BillingCycleSettings = {
      kwhRate:            parseFloat(kwhRate)   || currentSettings.kwhRate,
      budget:             parseFloat(budget)    || currentSettings.budget,
      billingDay:         parseInt(billingDay)  || currentSettings.billingDay,
      alertThresholdPct:  parseInt(alertPct)    || currentSettings.alertThresholdPct,
      periodLabel,
    };
    await onComplete(newSettings);
    setSubmitting(false);
  }

  // ── Shared input style ───────────────────────────────────────────────────
  // Using brand dark gray for borders and brand vibrant blue for focus rings
  const inputClass =
    'w-full border-2 rounded-xl px-4 py-2.5 text-sm font-semibold outline-none transition-all focus:border-[#009CD1] focus:ring-1 focus:ring-[#009CD1] border-[#212529]/20 bg-white text-[#212529]';

  // ── Budget summary for step 3 preview ────────────────────────────────────
  const budgetPct = Math.min(
    (reportData.finalBill / (parseFloat(budget) || 1)) * 100, 100
  );
  const isOver = reportData.finalBill > (parseFloat(budget) || 0);

  // ─────────────────────────────────────────────────────────────────────────
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center p-4 bg-[#212529]/95 backdrop-blur-sm">
      {/* Watermark Zap */}
      <div className="absolute top-0 right-0 opacity-5 pointer-events-none">
        <Zap className="w-80 h-80 text-[#30bee1]" />
      </div>

      {/* Card Wrapper */}
      <div className="w-full max-w-md relative z-10">

        {/* Step progress */}
        <div className="flex items-center justify-center gap-3 mb-6">
          {STEPS.map((s, i) => {
            const isCompleted = step > s.id;
            const isCurrent = step === s.id;
            
            return (
              <div key={s.id} className="flex items-center gap-3">
                <div className="flex flex-col items-center gap-1">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-black transition-all ${
                      isCompleted 
                        ? 'bg-[#79e381] text-[#1e3a8a]' // Green background, Navy text
                        : isCurrent 
                          ? 'bg-[#009CD1] text-white shadow-[0_0_15px_rgba(0,156,209,0.5)]' // Vibrant Blue
                          : 'bg-white/10 text-white/40'
                    }`}
                  >
                    {isCompleted ? <Check className="h-4 w-4" /> : s.id}
                  </div>
                  <span className={`text-[9px] font-bold uppercase tracking-widest ${isCurrent ? 'text-[#30bee1]' : 'text-white/30'}`}>
                    {s.label}
                  </span>
                </div>
                {i < STEPS.length - 1 && (
                  <div
                    className={`w-10 h-0.5 mb-4 rounded-full transition-colors ${
                      step > s.id ? 'bg-[#79e381]' : 'bg-white/10'
                    }`}
                  />
                )}
              </div>
            );
          })}
        </div>

        <Card className="border-none shadow-2xl overflow-hidden bg-white">

          {/* ── STEP 1: Generate Report ───────────────────────────────────── */}
          {step === 1 && (
            <>
              {/* BRAND GRADIENT HEADER: Blue to Green */}
              <CardHeader className="pt-6 px-6 pb-4 bg-gradient-to-br from-[#009CD1] to-[#79e381] border-b border-[#1e3a8a]/10">
                <Badge className="w-fit mb-3 text-[10px] font-bold px-2.5 py-0.5 bg-white/20 text-white hover:bg-white/30 border border-white/30">
                  BILLING CYCLE COMPLETE
                </Badge>
                <CardTitle className="text-white text-xl font-black tracking-tight">
                  {currentSettings.periodLabel} — Cycle Ended
                </CardTitle>
                <p className="text-sm mt-1.5 text-white/90 leading-relaxed font-medium">
                  Today is your billing reset date. Would you like to generate a summary report first?
                </p>
              </CardHeader>

              <CardContent className="px-6 py-5 space-y-5">
                {/* Quick summary */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl p-3 border-2 border-[#30bee1]/30 bg-[#30bee1]/5">
                    <p className="text-[10px] font-black uppercase text-[#009CD1] mb-1">Total Consumed</p>
                    <p className="text-xl font-black text-[#212529]">{reportData.totalKwh.toFixed(2)} <span className="text-xs font-bold text-[#212529]/60">kWh</span></p>
                  </div>
                  <div className={`rounded-xl p-3 border-2 ${isOver ? 'border-red-200 bg-red-50' : 'border-[#79e381]/40 bg-[#79e381]/10'}`}>
                    <p className={`text-[10px] font-black uppercase mb-1 ${isOver ? 'text-red-600' : 'text-[#009CD1]'}`}>Final Bill</p>
                    <p className="text-xl font-black text-[#212529]">₱{reportData.finalBill.toFixed(2)}</p>
                  </div>
                </div>

                {/* Budget bar */}
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-bold text-[#212529]">
                    <span>vs Budget ₱{reportData.budget.toLocaleString()}</span>
                    <span className={isOver ? 'text-red-600' : 'text-[#009CD1]'}>{budgetPct.toFixed(0)}%</span>
                  </div>
                  <Progress
                    value={budgetPct}
                    className={`h-2.5 bg-[#212529]/10 [&>div]:${isOver ? 'bg-red-500' : 'bg-[#009CD1]'}`}
                  />
                </div>

                {/* Actions */}
                <div className="space-y-3 pt-2">
                  {!reportGenerated ? (
                    <Button
                      className="w-full h-12 font-bold text-white bg-[#009CD1] hover:bg-[#1e3a8a] transition-colors"
                      onClick={handleGenerateReport}
                      disabled={generating}
                    >
                      {generating ? (
                        <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Generating PDF...</>
                      ) : (
                        <><Download className="h-4 w-4 mr-2" /> Download PDF Report</>
                      )}
                    </Button>
                  ) : (
                    <div className="flex items-center gap-2 rounded-xl px-4 py-3 border-2 border-[#79e381]/50 bg-[#79e381]/10 text-[#1e3a8a]">
                      <Check className="h-5 w-5 text-[#79e381]" />
                      <span className="text-sm font-bold">Report downloaded successfully</span>
                    </div>
                  )}

                  {reportGenerated ? (
                    <Button
                      className="w-full h-12 font-bold text-white bg-[#1e3a8a] hover:opacity-90 transition-opacity"
                      onClick={() => setStep(2)}
                    >
                      Continue to Settings <ChevronRight className="h-4 w-4 ml-1" />
                    </Button>
                  ) : (
                    <button
                      className="w-full text-center text-xs font-semibold py-2 text-[#009CD1] hover:text-[#1e3a8a] transition-colors"
                      onClick={() => setStep(2)}
                    >
                      <SkipForward className="h-3 w-3 inline mr-1" />
                      Skip — continue without report
                    </button>
                  )}
                </div>
              </CardContent>
            </>
          )}

          {/* ── STEP 2: Update Settings ───────────────────────────────────── */}
          {step === 2 && (
            <>
              {/* BRAND GRADIENT HEADER: Blue to Green */}
              <CardHeader className="pt-6 px-6 pb-4 bg-gradient-to-br from-[#009CD1] to-[#79e381] border-b border-[#1e3a8a]/10">
                <Badge className="w-fit mb-3 text-[10px] font-bold px-2.5 py-0.5 bg-white/20 text-white hover:bg-white/30 border border-white/30">
                  NEW BILLING CYCLE
                </Badge>
                <CardTitle className="text-white text-xl font-black tracking-tight">
                  Update Settings
                </CardTitle>
                <p className="text-sm mt-1.5 text-white/90 leading-relaxed font-medium">
                  Confirm or update your rate and budget for the upcoming cycle.
                </p>
              </CardHeader>

              <CardContent className="px-6 py-5 space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-black uppercase flex items-center gap-1.5 text-[#009CD1]">
                    <Zap className="h-3 w-3" /> Rate per kWh (₱)
                  </label>
                  <input
                    type="number" step="0.01"
                    value={kwhRate}
                    onChange={e => setKwhRate(e.target.value)}
                    className={inputClass}
                    placeholder="e.g. 10.50"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-black uppercase flex items-center gap-1.5 text-[#009CD1]">
                    <DollarSign className="h-3 w-3" /> Monthly Budget (₱)
                  </label>
                  <input
                    type="number" step="10"
                    value={budget}
                    onChange={e => setBudget(e.target.value)}
                    className={inputClass}
                    placeholder="e.g. 3000"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-black uppercase flex items-center gap-1.5 text-[#009CD1]">
                      <Calendar className="h-3 w-3" /> Reset Day
                    </label>
                    <input
                      type="number" min="1" max="28"
                      value={billingDay}
                      onChange={e => setBillingDay(e.target.value)}
                      className={inputClass}
                      placeholder="1"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-black uppercase flex items-center gap-1.5 text-[#009CD1]">
                      <Bell className="h-3 w-3" /> Alert At (%)
                    </label>
                    <input
                      type="number" min="10" max="100"
                      value={alertPct}
                      onChange={e => setAlertPct(e.target.value)}
                      className={inputClass}
                      placeholder="80"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-black uppercase flex items-center gap-1.5 text-[#009CD1]">
                    <FileText className="h-3 w-3" /> Period Label
                  </label>
                  <input
                    type="text"
                    value={periodLabel}
                    onChange={e => setPeriodLabel(e.target.value)}
                    className={inputClass}
                    placeholder="e.g. April 2026"
                  />
                </div>

                <Button
                  className="w-full h-12 mt-2 font-bold text-white bg-[#1e3a8a] hover:opacity-90 transition-opacity"
                  onClick={() => setStep(3)}
                >
                  Review & Confirm <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </CardContent>
            </>
          )}

          {/* ── STEP 3: Confirm Reset ─────────────────────────────────────── */}
          {step === 3 && (
            <>
              {/* BRAND GRADIENT HEADER: Blue to Green */}
              <CardHeader className="pt-6 px-6 pb-4 bg-gradient-to-br from-[#009CD1] to-[#79e381] border-b border-[#1e3a8a]/10">
                <Badge className="w-fit mb-3 text-[10px] font-bold px-2.5 py-0.5 bg-red-500/20 text-white hover:bg-red-500/30 border border-red-500/30 animate-pulse">
                  CONFIRM RESET
                </Badge>
                <CardTitle className="text-white text-xl font-black tracking-tight">
                  Start New Cycle
                </CardTitle>
                <p className="text-sm mt-1.5 text-white/90 leading-relaxed font-medium">
                  Review your new settings before zeroing out energy data.
                </p>
              </CardHeader>

              <CardContent className="px-6 py-5 space-y-5">
                {/* Settings summary */}
                <div className="rounded-xl border border-[#212529]/10 overflow-hidden shadow-sm">
                  {[
                    { label: 'Period',          value: periodLabel,                               color: 'text-[#009CD1]' },
                    { label: 'Rate / kWh',      value: `₱${parseFloat(kwhRate).toFixed(4)}`,      color: 'text-[#212529]' },
                    { label: 'Monthly Budget',  value: `₱${parseFloat(budget).toLocaleString()}`, color: 'text-[#009CD1]' },
                    { label: 'Billing Day',     value: `Day ${billingDay}`,                       color: 'text-[#212529]' },
                    { label: 'Alert At',        value: `${alertPct}%`,                            color: 'text-[#009CD1]' },
                  ].map((row, i) => (
                    <div
                      key={row.label}
                      className={`flex justify-between items-center px-4 py-3 ${i % 2 === 0 ? 'bg-white' : 'bg-[#212529]/5'}`}
                    >
                      <span className="text-[11px] font-bold uppercase text-[#212529]/60">{row.label}</span>
                      <span className={`text-sm font-black ${row.color}`}>{row.value}</span>
                    </div>
                  ))}
                </div>

                {/* Warning */}
                <div className="rounded-xl px-4 py-3 border border-orange-200 bg-orange-50 flex items-start gap-3">
                  <RefreshCw className="h-4 w-4 mt-0.5 flex-shrink-0 text-orange-500" />
                  <p className="text-xs font-semibold text-orange-800 leading-relaxed">
                    This will reset the current energy meter readings (kWh) to zero and start a fresh billing cycle. This cannot be undone.
                  </p>
                </div>

                <div className="space-y-3 pt-2">
                  <Button
                    className="w-full h-12 font-bold text-white bg-[#009CD1] hover:bg-[#1e3a8a] transition-colors"
                    onClick={handleComplete}
                    disabled={submitting}
                  >
                    {submitting ? (
                      <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Resetting...</>
                    ) : (
                      <><RefreshCw className="h-4 w-4 mr-2" /> Confirm & Start Cycle</>
                    )}
                  </Button>

                  <button
                    className="w-full text-center text-xs font-semibold py-2 text-[#212529]/60 hover:text-[#1e3a8a] transition-colors"
                    onClick={() => setStep(2)}
                  >
                    ← Back to Settings
                  </button>
                </div>
              </CardContent>
            </>
          )}

        </Card>

        {/* Footer note */}
        <p className="text-center text-[10px] mt-4 font-medium text-white/40 tracking-wide">
          SmartWatts · Billing Cycle Manager · This screen will dismiss once reset is complete
        </p>
      </div>
    </div>
  );
}