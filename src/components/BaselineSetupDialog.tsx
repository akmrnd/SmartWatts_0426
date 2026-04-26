import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { CheckCircle, BarChart3, Clock, TrendingDown } from 'lucide-react';

interface BaselineSetupDialogProps {
  open: boolean;
  onSetupNow: () => void;
  onSkip: () => void;
}

export function BaselineSetupDialog({ open, onSetupNow, onSkip }: BaselineSetupDialogProps) {
  return (
    <Dialog open={open} onOpenChange={(open) => !open && onSkip()}>
      <DialogContent className="max-w-md border border-slate-100 rounded-[2rem] sm:rounded-[2rem] p-6 shadow-2xl bg-white overflow-hidden">
        
        {/* Ambient Background Orbs for visual consistency */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-[#0ea5e9] opacity-[0.03] rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-[#10B981] opacity-[0.03] rounded-full blur-3xl pointer-events-none"></div>

        <DialogHeader className="relative z-10">
          <div className="mx-auto w-16 h-16 bg-gradient-to-br from-[#0ea5e9] to-[#10B981] rounded-2xl flex items-center justify-center mb-4 shadow-lg shadow-[#0ea5e9]/20">
            <BarChart3 className="w-8 h-8 text-white" />
          </div>
          <DialogTitle className="text-center text-2xl font-black text-[#0F172A]">
            Baseline Setup
          </DialogTitle>
          <DialogDescription className="text-center text-[#64748B] text-base px-2">
            Would you like to configure your monthly consumption baseline and billing history now?
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4 relative z-10">
          <div className="bg-[#0ea5e9]/5 border border-[#0ea5e9]/20 rounded-xl p-5 space-y-4">
            <p className="text-sm font-bold text-[#0ea5e9] uppercase tracking-widest">
              Setting up now unlocks:
            </p>
            <ul className="space-y-3 text-sm text-[#0F172A] font-medium">
              <li className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-[#10B981] shrink-0" />
                <span className="leading-snug">Accurate tracking of your monthly consumption baseline.</span>
              </li>
              <li className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-[#10B981] shrink-0" />
                <span className="leading-snug">Billing history synced directly to your <strong>Meralco cutoff date</strong>.</span>
              </li>
              <li className="flex items-start gap-3">
                <TrendingDown className="w-5 h-5 text-[#10B981] shrink-0" />
                <span className="leading-snug">Smarter budget predictions and customized savings goals.</span>
              </li>
            </ul>
          </div>

          <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 text-xs text-[#64748B] text-center leading-relaxed">
            <p>
              You can skip this and add appliances directly from the dashboard.
              You can always configure these settings later.
            </p>
          </div>
        </div>

        <div className="flex gap-3 relative z-10 mt-2">
          <Button
            variant="outline"
            onClick={onSkip}
            className="flex-1 h-12 rounded-xl text-[#64748B] hover:text-[#0F172A] hover:bg-slate-100 border-slate-200 font-semibold transition-colors"
          >
            Skip for Now
          </Button>
          <Button
            onClick={onSetupNow}
            className="flex-1 h-12 rounded-xl bg-gradient-to-r from-[#0ea5e9] to-[#10B981] hover:opacity-90 hover:scale-[1.02] transition-all text-white font-bold shadow-md"
          >
            Yes, Set Up Now
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}