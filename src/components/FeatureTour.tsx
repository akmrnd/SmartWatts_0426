import { useState } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { ChevronRight, Zap, DollarSign, Lightbulb, Bell, BarChart } from 'lucide-react';

interface FeatureTourProps {
  onTourComplete: () => void; // Triggers the Enhanced Setup
}

const tourSteps = [
  {
    icon: Zap,
    title: 'Real-time Monitoring',
    description: 'Track voltage, current, power, and energy consumption in real-time for each appliance and your entire household.',
  },
  {
    icon: BarChart,
    title: 'Smart Analytics',
    description: 'View detailed graphs and charts showing daily, weekly, and monthly trends of your electricity usage.',
  },
  {
    icon: DollarSign,
    title: 'Bill Projection',
    description: 'Get accurate projections of your electricity bill based on your current consumption patterns.',
  },
  {
    icon: Lightbulb,
    title: 'Smart Control',
    description: 'Remotely control your appliances and set automatic cut-off thresholds to prevent overconsumption.',
  },
  {
    icon: Bell,
    title: 'Instant Alerts',
    description: 'Receive notifications when thresholds are exceeded or abnormal consumption patterns are detected.',
  },
];

export function FeatureTour({ onTourComplete }: FeatureTourProps) {
  const [step, setStep] = useState(0);
  const currentStep = tourSteps[step];
  const Icon = currentStep.icon;

  return (
    <div className="min-h-screen flex items-center justify-center p-4" 
         style={{ background: 'linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 50%, #ecfdf5 100%)' }}>
      
      <div className="w-full max-w-lg">
        <Card className="border-none shadow-2xl overflow-hidden bg-white">
          
          {/* ── Gradient Header ── */}
          <CardHeader className="pt-6 px-6 pb-4 border-b border-[#1e3a8a]/10"
            style={{ background: 'linear-gradient(135deg, #009CD1, #79e381)' }}>
            <div className="flex items-center gap-3 mb-2">
              <Icon className="h-5 w-5 text-white/80" />
              <span className="text-[10px] font-black uppercase tracking-widest text-white/70">
                Quick Tour • {step + 1} of {tourSteps.length}
              </span>
            </div>
            <CardTitle className="text-white text-xl font-black tracking-tight">
              {currentStep.title}
            </CardTitle>
            <p className="text-sm mt-1.5 text-white/85 leading-relaxed font-medium">
              {currentStep.description}
            </p>
            {/* Embedded Progress bar */}
            <div className="mt-4 h-1.5 rounded-full bg-white/20 overflow-hidden">
              <div
                className="h-full rounded-full bg-white/90 transition-all duration-500"
                style={{ width: `${((step + 1) / tourSteps.length) * 100}%` }}
              />
            </div>
          </CardHeader>

          {/* ── Card Content ── */}
          <CardContent className="px-6 py-6 space-y-6">
            
            {/* Visual Icon Display */}
            <div className="py-8 flex justify-center items-center">
              <div className="relative w-36 h-36 flex items-center justify-center rounded-full bg-white shadow-[0_0_40px_rgba(0,156,209,0.15)] border border-[#009CD1]/10">
                <div className="absolute inset-0 rounded-full animate-ping opacity-20" 
                     style={{ background: 'linear-gradient(135deg, #009CD1, #79e381)' }}></div>
                <Icon className="w-16 h-16 text-[#009CD1] relative z-10 drop-shadow-md" />
              </div>
            </div>

            {/* ── Navigation Buttons ── */}
            <div className="flex flex-col gap-3 pt-2">
              {step < tourSteps.length - 1 ? (
                <Button
                  onClick={() => setStep(step + 1)}
                  className="w-full h-11 font-bold text-white border-none rounded-xl"
                  style={{ background: 'linear-gradient(135deg, #1e3a8a, #009CD1)' }}
                >
                  Next Feature
                  <ChevronRight className="ml-1.5 h-4 w-4" />
                </Button>
              ) : (
                <Button
                  onClick={onTourComplete}
                  className="w-full h-11 font-bold text-white border-none rounded-xl shadow-lg shadow-[#79e381]/30 hover:scale-[1.02] transition-transform"
                  style={{ background: 'linear-gradient(135deg, #009CD1, #79e381)' }}
                >
                  Setup My Account
                  <ChevronRight className="ml-1.5 h-4 w-4" />
                </Button>
              )}

              <Button
                onClick={onTourComplete}
                variant="outline"
                className="w-full h-11 font-bold border-2 border-[#212529]/15 text-[#212529] bg-white hover:bg-[#212529]/5 rounded-xl"
              >
                Skip Tour
              </Button>
            </div>

          </CardContent>
        </Card>
      </div>
    </div>
  );
}