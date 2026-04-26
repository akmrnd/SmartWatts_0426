import React from 'react';
import { Button } from './ui/button';
import { 
  Zap, Activity, Shield, Bell, PhilippinePeso, Power 
} from 'lucide-react';
import {
  Dialog, DialogContent, DialogDescription,
  DialogHeader, DialogTitle, DialogTrigger,
} from "./ui/dialog";

interface WelcomeScreenProps {
  onGetStarted: () => void;
}

export function WelcomeScreen({ onGetStarted }: WelcomeScreenProps) {
  
  // ── Reduced blur from 20px to 10px so circles show through ──
  const premiumFrostStyle: React.CSSProperties = {
    background: 'rgba(255, 255, 255, 0.1)',
    backdropFilter: 'blur(10px)',
    WebkitBackdropFilter: 'blur(10px)',
    borderColor: 'rgba(255, 255, 255, 0.3)',
    borderWidth: '2px',
    borderStyle: 'solid',
    boxShadow: 'rgba(0, 0, 0, 0.2) 0px 8px 32px 0px',
  };

  // ── Reduced blur from 24px to 12px for clearer visibility ──
  const lightFrostStyle: React.CSSProperties = {
    background: 'rgba(255, 255, 255, 0.15)', 
    backdropFilter: 'blur(12px)',
    WebkitBackdropFilter: 'blur(12px)',
    borderColor: 'rgba(255, 255, 255, 0.7)', 
    borderWidth: '2px',
    borderStyle: 'solid',
    boxShadow: 'rgba(0, 0, 0, 0.05) 0px 8px 32px 0px', 
  };

  const ctaGradientStyle: React.CSSProperties = {
    background: 'linear-gradient(135deg, #009CD1 0%, #79e381 100%)', 
    boxShadow: '0 16px 48px rgba(0,156,209,0.3)',
    borderColor: 'rgba(255,255,255,0.4)',
    borderWidth: '2px',
    borderStyle: 'solid'
  };

  return (
    <div className="relative min-h-screen font-sans" style={{ background: '#f0f9ff' }}>

      {/* ── Fixed Ambient Background Circles (Sharpened and more opaque) ── */}
      <div className="pointer-events-none select-none fixed inset-0 z-0 overflow-hidden">
        {/* Top Left - Blue */}
        <div className="absolute -top-10 -left-10 w-72 h-72 rounded-full"
          style={{ background: '#009CD1', opacity: 0.45, filter: 'blur(40px)' }} />
        
        {/* Top Right - Green */}
        <div className="absolute top-16 -right-10 w-56 h-56 rounded-full"
          style={{ background: '#79e381', opacity: 0.45, filter: 'blur(40px)' }} />
        
        {/* Center Left - Blue */}
        <div className="absolute top-[35%] -left-20 w-80 h-80 rounded-full"
          style={{ background: '#009CD1', opacity: 0.35, filter: 'blur(45px)' }} />
        
        {/* Center Right - Teal */}
        <div className="absolute top-[55%] -right-10 w-72 h-72 rounded-full"
          style={{ background: '#30bee1', opacity: 0.40, filter: 'blur(45px)' }} />
        
        {/* Bottom Center - Green */}
        <div className="absolute -bottom-10 left-1/4 w-80 h-80 rounded-full"
          style={{ background: '#79e381', opacity: 0.40, filter: 'blur(50px)' }} />
      </div>

      {/* ── Content ── */}
      <div className="relative z-10 flex flex-col pb-10">

        {/* Header - Hamburger removed, Logo text is now a gradient */}
        <div className="flex items-center px-5 py-5 flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center shadow-lg border-2 border-white/40"
              style={{ background: 'linear-gradient(135deg, #009cd1, #79e381)', boxShadow: '0 4px 16px rgba(0,156,209,0.3)' }}>
              <Zap className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight"
                  style={{ background: 'linear-gradient(90deg, #1e3a8a, #009CD1)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
              SmartWatts
            </span>
          </div>
        </div>

        {/* Hero - Centered and Enlarged */}
        <div className="px-6 py-10 flex flex-col items-center text-center flex-grow justify-center">
          {/* Pill badge */}
          <div className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 mb-6"
            style={lightFrostStyle}>
            <span className="w-2 h-2 rounded-full bg-[#79e381] animate-pulse shadow-[0_0_8px_#79e381]" />
            <p className="text-[11px] font-bold uppercase tracking-widest text-[#009CD1]">Smart Home Energy Management</p>
          </div>

          <h1 className="text-5xl md:text-6xl font-extrabold text-[#212529] leading-tight tracking-tight mb-2">
            Take Control of Your
          </h1>
          <h1 className="text-6xl md:text-7xl font-extrabold leading-none tracking-tighter mb-6 pb-1"
            style={{ background: 'linear-gradient(90deg, #1e3a8a, #009CD1, #79e381)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
            Electricity Usage
          </h1>
          <p className="text-base font-medium text-[#212529]/60 leading-relaxed max-w-xl mb-10">
            Monitor, control, and optimize your home's electricity consumption with our intelligent mobile platform.
          </p>

          {/* Stats row — Gradient + Premium Frost */}
          <div className="grid grid-cols-3 gap-4 w-full max-w-3xl mx-auto mt-4">
            {[
              { label: 'Insights', value: 'Smart' },
              { label: 'Monitoring', value: '24/7' },
              { label: 'Protection', value: 'Auto' },
            ].map((s, i) => (
              <div key={i} className="rounded-[1.5rem] p-1.5 relative overflow-hidden group transition-transform hover:scale-105"
                style={ctaGradientStyle}>
                
                <div className="absolute -top-6 -right-6 w-20 h-20 rounded-full opacity-30 filter blur-md transition-transform group-hover:scale-125"
                  style={{ background: 'radial-gradient(circle, #fff, transparent 70%)' }} />
                <div className="absolute -bottom-4 -left-4 w-16 h-16 rounded-full opacity-40 filter blur-md transition-transform group-hover:scale-125"
                  style={{ background: 'radial-gradient(circle, #1e3a8a, transparent 70%)' }} />

                <div className="relative z-10 flex flex-col justify-center items-center w-full h-full p-4 rounded-[1.2rem] text-center"
                  style={premiumFrostStyle}>
                  <p className="text-3xl font-bold mb-1 text-white drop-shadow-md">
                    {s.value}
                  </p>
                  <p className="text-xs text-white/90 font-semibold tracking-widest uppercase">
                    {s.label}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Key Features — Light Frosted Cards (Shows circles underneath) */}
        <div className="px-5 py-12 max-w-5xl mx-auto w-full">
          <h3 className="text-2xl font-bold text-[#212529] mb-8 text-center tracking-tight">Key Features</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {[
              { icon: Activity, title: 'Real-Time Monitoring', desc: 'Track usage of all appliances live', iconColor: '#009CD1', glowColor: 'rgba(0,156,209,0.3)' },
              { icon: Shield, title: 'Auto Protection', desc: 'Shutdown when limits are exceeded', iconColor: '#79e381', glowColor: 'rgba(121,227,129,0.3)' },
              { icon: Bell, title: 'Smart Alerts', desc: 'Instant high-consumption notifications', iconColor: '#30bee1', glowColor: 'rgba(48,190,225,0.3)' },
              { icon: PhilippinePeso, title: 'Cost Savings', desc: 'Reduce bills with smart insights', iconColor: '#1e3a8a', glowColor: 'rgba(30,58,138,0.2)' },
              { icon: Zap, title: 'Mobile Control', desc: 'Manage appliances from anywhere', iconColor: '#009CD1', glowColor: 'rgba(0,156,209,0.3)' },
              { icon: Power, title: 'Remote Control', desc: 'Turn on/off and extend limits remotely', iconColor: '#79e381', glowColor: 'rgba(121,227,129,0.3)' },
            ].map((f, i) => (
              <div key={i} className="rounded-2xl p-5 transition-all duration-300 hover:-translate-y-1 flex flex-col items-center text-center"
                style={lightFrostStyle}>
                <div className="w-12 h-12 rounded-full flex items-center justify-center mb-4 border-2 border-white"
                  style={{ background: 'rgba(255,255,255,0.85)', boxShadow: `0 0 20px ${f.glowColor}` }}>
                  <f.icon className="w-6 h-6" style={{ color: f.iconColor }} />
                </div>
                <h4 className="text-sm font-bold text-[#212529] mb-1.5">{f.title}</h4>
                <p className="text-xs font-medium text-[#212529]/60 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* How It Works + CTA */}
        <div className="px-5 py-8 max-w-6xl mx-auto w-full">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">

            {/* How It Works — Light Frosted Glass */}
            <div className="rounded-3xl p-7" style={lightFrostStyle}>
              <h3 className="text-xl font-bold text-[#212529] mb-6 tracking-tight">How It Works</h3>
              <div className="relative">
                {/* Vertical connector line */}
                <div className="absolute left-[15px] top-4 bottom-4 w-[2px]"
                  style={{ background: 'linear-gradient(180deg, #009CD1, #79e381)', opacity: 0.5 }} />

                <div className="space-y-6">
                  {[
                    { num: '1', title: 'Connect Your Appliances', desc: 'Set up monitoring for all your home appliances', dot: '#009CD1', grad: 'linear-gradient(135deg, #009CD1, #30bee1)' },
                    { num: '2', title: 'Monitor in Real-Time', desc: 'Track electricity usage and get smart insights', dot: '#30bee1', grad: 'linear-gradient(135deg, #30bee1, #79e381)' },
                    { num: '3', title: 'Save Money & Stay Safe', desc: 'Automatic protection and optimized usage patterns', dot: '#79e381', grad: 'linear-gradient(135deg, #79e381, #4ade80)' },
                  ].map(s => (
                    <div key={s.num} className="flex gap-4 items-start relative z-10 group">
                      <div className="w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center border-2 border-white shadow-md transition-transform group-hover:scale-110"
                        style={{ background: s.grad, boxShadow: `0 4px 12px ${s.dot}55` }}>
                        <span className="text-xs font-bold text-white drop-shadow-sm">{s.num}</span>
                      </div>
                      <div className="pt-0.5 rounded-xl p-3 px-4 shadow-sm transition-transform hover:-translate-y-0.5" style={lightFrostStyle}>
                        <p className="text-sm font-bold text-[#212529]">{s.title}</p>
                        <p className="text-xs font-medium text-[#212529]/60 mt-1 leading-relaxed">{s.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* CTA Card - Gradient + Premium Frost */}
            <div className="rounded-3xl p-10 flex flex-col justify-center items-center relative overflow-hidden group"
              style={ctaGradientStyle}>
              {/* Decorative orbs */}
              <div className="absolute -top-8 -right-8 w-36 h-36 rounded-full opacity-20 filter blur-md transition-transform group-hover:scale-110"
                style={{ background: 'radial-gradient(circle, #fff, transparent 70%)' }} />
              <div className="absolute -bottom-6 -left-6 w-24 h-24 rounded-full opacity-20 filter blur-md transition-transform group-hover:scale-110"
                style={{ background: 'radial-gradient(circle, #1e3a8a, transparent 70%)' }} />
              <Zap className="absolute top-4 right-4 w-28 h-28 text-white opacity-10 drop-shadow-lg" />

              <div className="relative z-10 flex flex-col items-center text-center p-8 rounded-2xl w-full"
                style={premiumFrostStyle}>
                <h3 className="text-white text-3xl font-bold mb-3 tracking-tight drop-shadow-md">
                  Ready to Get Started?
                </h3>
                <p className="text-white/90 text-sm font-medium mb-8 max-w-[260px] leading-relaxed">
                  Join thousands of homeowners already saving on their electricity bills.
                </p>
                <Button
                  onClick={onGetStarted}
                  className="w-full max-w-xs font-bold text-base h-12 rounded-xl border-none transition-all duration-300 hover:scale-105"
                  style={{ background: '#ffffff', color: '#009CD1', boxShadow: '0 8px 25px rgba(255,255,255,0.3)' }}
                >
                  Get Started Now
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Footer - Frosted Dialogs */}
        <div className="px-5 pt-8 pb-4 mt-8 border-t max-w-6xl mx-auto w-full" style={{ borderColor: 'rgba(0,156,209,0.15)' }}>
          <div className="flex justify-center gap-5 mb-4">
            <Dialog>
              <DialogTrigger asChild>
                <button className="text-sm font-bold text-[#009CD1] hover:text-[#1e3a8a] transition-colors">Privacy Policy</button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px] max-h-[80vh] overflow-y-auto rounded-2xl shadow-2xl"
                style={lightFrostStyle}>
                <DialogHeader>
                  <DialogTitle className="text-[#212529] text-xl font-bold tracking-tight">Privacy Policy</DialogTitle>
                  <DialogDescription className="text-[#009CD1] font-semibold">Effective Date: November 2025</DialogDescription>
                </DialogHeader>
                <div className="text-sm font-medium text-[#212529]/70 space-y-4 pt-3 leading-relaxed">
                  <p><strong className="text-[#212529] font-bold">1. Data Collection:</strong> SmartWatts collects data regarding your electricity usage, appliance types, and user preferences to provide accurate monitoring services.</p>
                  <p><strong className="text-[#212529] font-bold">2. Data Usage:</strong> We use your data to generate usage reports, calculate costs, and provide safety alerts. We do not sell your personal data to third parties.</p>
                  <p><strong className="text-[#212529] font-bold">3. Security:</strong> Your data is encrypted and stored securely using industry-standard protocols.</p>
                  <p><strong className="text-[#212529] font-bold">4. User Rights:</strong> You have the right to request data deletion or export your data at any time via the app settings.</p>
                  <p className="text-xs text-[#009CD1] font-bold pt-4 border-t" style={{borderColor: 'rgba(0,156,209,0.1)'}}>Contact support@smartwatts.ph for more details.</p>
                </div>
              </DialogContent>
            </Dialog>

            <span className="text-[#212529]/20 font-light">|</span>

            <Dialog>
              <DialogTrigger asChild>
                <button className="text-sm font-bold text-[#009CD1] hover:text-[#1e3a8a] transition-colors">Terms & Conditions</button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px] max-h-[80vh] overflow-y-auto rounded-2xl shadow-2xl"
                style={lightFrostStyle}>
                <DialogHeader>
                  <DialogTitle className="text-[#212529] text-xl font-bold tracking-tight">Terms & Conditions</DialogTitle>
                  <DialogDescription className="text-[#009CD1] font-semibold">Please read carefully before using SmartWatts.</DialogDescription>
                </DialogHeader>
                <div className="text-sm font-medium text-[#212529]/70 space-y-4 pt-3 leading-relaxed">
                  <p><strong className="text-[#212529] font-bold">1. Acceptance:</strong> By using the SmartWatts app, you agree to these terms.</p>
                  <p><strong className="text-[#212529] font-bold">2. Usage:</strong> The app is intended for residential energy monitoring. SmartWatts is not liable for hardware failures caused by improper installation.</p>
                  <p><strong className="text-[#212529] font-bold">3. Accuracy:</strong> Cost estimations are approximations based on Meralco rates and may differ from official bills.</p>
                  <p><strong className="text-[#212529] font-bold">4. Safety:</strong> The auto-cutoff feature is a safety aid but should not replace standard electrical precautions.</p>
                  <p><strong className="text-[#212529] font-bold">5. Termination:</strong> We reserve the right to terminate accounts that violate these terms.</p>
                </div>
              </DialogContent>
            </Dialog>
          </div>
          <p className="text-center text-xs font-semibold text-[#212529]/40 tracking-wide uppercase">© 2026 SmartWatts. All rights reserved.</p>
        </div>

      </div>
    </div>
  );
}