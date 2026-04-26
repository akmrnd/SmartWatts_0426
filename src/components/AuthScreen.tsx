import React, { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Label } from './ui/label';
import { Checkbox } from './ui/checkbox';
import { Zap, Loader2, AlertCircle, Eye, EyeOff, Wifi, X, ScrollText, Shield, Mail, ArrowLeft, CheckCircle2, Lock } from 'lucide-react';
import { toast } from 'sonner';

// --- Firebase Imports ---
import { auth, db } from '../utils/firebase/firebase-init';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  User,
} from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';

// --- TYPES ---
interface AuthScreenProps {
  onAuthSuccess: (user: any, isNewUser: boolean) => void;
}

// --- HELPER COMPONENT: LEGAL MODAL ---
function LegalModal({ 
  isOpen, 
  onClose, 
  title, 
  content, 
  icon: Icon 
}: { 
  isOpen: boolean; 
  onClose: () => void; 
  title: string; 
  content: React.ReactNode;
  icon: any;
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/60 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[80vh] flex flex-col border border-slate-100">
        <div className="flex items-center justify-between p-4 border-b border-slate-100">
          <div className="flex items-center gap-2 text-[#0F172A]">
            <Icon className="w-5 h-5 text-[#0ea5e9]" />
            <h3 className="font-bold text-lg">{title}</h3>
          </div>
          <button onClick={onClose} className="p-1.5 hover:bg-slate-100 rounded-full transition-colors">
            <X className="w-5 h-5 text-slate-400" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto text-sm text-[#64748B] space-y-4 leading-relaxed">
          {content}
        </div>
        <div className="p-4 border-t border-slate-100 bg-slate-50 rounded-b-2xl flex justify-end">
          <Button onClick={onClose} variant="outline" className="border-slate-200 text-[#0F172A] hover:bg-slate-100">Close</Button>
        </div>
      </div>
    </div>
  );
}

// --- SMARTER ERROR HANDLER ---
function getFirebaseErrorMessage(err: any): string {
  console.error("Firebase Error Details:", err); 

  const code = err.code || 'unknown';
  
  switch (code) {
    case 'auth/user-not-found': return 'No account found with this email.';
    case 'auth/wrong-password': 
    case 'auth/invalid-credential': return 'Incorrect email or password.';
    case 'auth/email-already-in-use': return 'Email already in use.';
    case 'auth/weak-password': return 'Password must be at least 6 characters.';
    case 'auth/invalid-email': return 'Invalid email address.';
    case 'auth/too-many-requests': return 'Too many attempts. Please try again later.';
    case 'auth/operation-not-allowed': return 'Email authentication is not enabled in your Firebase Console.';
    case 'auth/network-request-failed': return 'Network error. Please check your internet connection.';
    default: 
      const readableError = code.replace('auth/', '').replace(/-/g, ' ');
      return `System Error (${readableError}). Check console.`;
  }
}

// --- MAIN COMPONENT ---
export function AuthScreen({ onAuthSuccess }: AuthScreenProps) {
  const [authView, setAuthView] = useState<'login' | 'register' | 'forgot-password'>('login');
  const [loading, setLoading] = useState(false);
  const [resetEmailSent, setResetEmailSent] = useState(false);
  
  // Security State (3-Strike Rule)
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [isLocked, setIsLocked] = useState(false);
  
  // Form States
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState('');
  
  // Wi-Fi Fields
  const [wifiSSID, setWifiSSID] = useState('');
  const [wifiPass, setWifiPass] = useState('');

  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{ [key: string]: string }>({});

  const [showTerms, setShowTerms] = useState(false);
  const [showPrivacy, setShowPrivacy] = useState(false);

  const isLogin = authView === 'login';

  const validateForm = (): boolean => {
    const errors: { [key: string]: string } = {};

    if (!isLogin) {
      if (!name.trim()) errors.name = 'Full name is required';
      if (password !== confirmPassword) errors.confirmPassword = 'Passwords do not match';
      if (!wifiSSID.trim()) errors.wifiSSID = 'Wi-Fi SSID is required for device setup';
      if (!wifiPass.trim()) errors.wifiPass = 'Wi-Fi Password is required';
      if (!agreedToTerms) errors.terms = 'You must agree to terms';
    }

    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = 'Valid email is required';
    }
    if (password.length < 6) {
      errors.password = 'Password must be 6+ chars';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSignUp = async () => {
    setLoading(true);
    setError('');
    
    if (!validateForm()) {
      setLoading(false);
      return;
    }

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      await setDoc(doc(db, 'users', user.uid), {
        uid: user.uid,
        name: name,
        email: user.email,
        wifi_ssid: wifiSSID, 
        wifi_pass: wifiPass, 
        createdAt: serverTimestamp(),
        onboarded: false,
        kwh_rate: 11.90, // Updated 2026 Rate
      });

      onAuthSuccess(user, true);
    } catch (err: any) {
      setError(getFirebaseErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleSignIn = async () => {
    if (isLocked) {
      setError("Account temporarily locked for security. Please check your email for a reset link.");
      return;
    }

    setLoading(true);
    setError('');
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      setFailedAttempts(0); // Reset attempts on success
      
      const userDoc = await getDoc(doc(db, 'users', userCredential.user.uid));
      const isNewUser = !userDoc.exists();
      onAuthSuccess(userCredential.user, isNewUser);
    } catch (err: any) {
      // 3-STRIKE SECURITY LOGIC
      const newAttempts = failedAttempts + 1;
      setFailedAttempts(newAttempts);

      if (newAttempts >= 3) {
        setIsLocked(true);
        try {
          await sendPasswordResetEmail(auth, email);
          setError("3 Failed Attempts. Your account is temporarily locked. A mandatory password reset link has been sent to your email (Please check your Spam/Junk folder).");
          toast.error("Security Alert: Account Locked.");
        } catch (resetErr) {
          console.error("Auto-reset email failed:", resetErr);
          setError("3 Failed Attempts. Your account is temporarily locked. Please click 'Forgot Password' below to regain access.");
        }
      } else {
        const baseError = getFirebaseErrorMessage(err);
        setError(`${baseError} You have ${3 - newAttempts} attempt(s) left.`);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    isLogin ? handleSignIn() : handleSignUp();
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    const trimmedEmail = email.trim().toLowerCase();

    if (!trimmedEmail) {
      setError('Please enter your email address.');
      return;
    }

    setLoading(true);
    try {
      // Sends reset directly via Firebase Auth
      await sendPasswordResetEmail(auth, trimmedEmail);
      setResetEmailSent(true);
      toast.success('Password reset email sent!');
    } catch (err: any) {
      setError(getFirebaseErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // VIEW: FORGOT PASSWORD SCREEN
  // ==========================================
  if (authView === 'forgot-password') {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md shadow-xl relative border border-slate-100 rounded-[2rem] overflow-hidden bg-white">
          <div className="absolute top-0 right-0 w-32 h-32 bg-[#0ea5e9] opacity-[0.03] rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 left-0 w-32 h-32 bg-[#10B981] opacity-[0.03] rounded-full blur-3xl"></div>
          
          <CardHeader className="space-y-3 relative z-10 pt-8">
            <Button 
              variant="ghost" 
              size="icon" 
              className="absolute left-4 top-4 text-[#64748B] hover:text-[#0F172A] hover:bg-slate-100 rounded-full"
              onClick={() => {
                setAuthView('login');
                setResetEmailSent(false);
                setError('');
              }}
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>

            <div className="flex justify-center mt-2">
              <div className="w-16 h-16 bg-gradient-to-br from-[#0ea5e9] to-[#10B981] rounded-2xl flex items-center justify-center shadow-lg shadow-[#0ea5e9]/20">
                <Lock className="w-8 h-8 text-white" />
              </div>
            </div>
            
            <CardTitle className="text-2xl font-black text-center text-[#0F172A]">
              Secure Reset
            </CardTitle>
            <CardDescription className="text-center text-[#64748B]">
              {resetEmailSent 
                ? "Check your inbox for the next steps." 
                : "Enter your email and we'll send a secure link to reset your password."}
            </CardDescription>
          </CardHeader>

          <CardContent className="relative z-10 pb-8 px-6">
            {resetEmailSent ? (
              <div className="flex flex-col items-center justify-center space-y-6 py-4">
                <div className="w-16 h-16 bg-[#10B981]/10 rounded-full flex items-center justify-center">
                  <CheckCircle2 className="w-8 h-8 text-[#10B981]" />
                </div>
                <p className="text-sm text-center text-[#64748B] leading-relaxed">
                  We've sent a password reset link to <strong className="text-[#0F172A]">{email}</strong>. 
                  Please check your spam or junk folder if you don't see it.
                </p>
                <Button 
                  onClick={() => {
                    setAuthView('login');
                    setResetEmailSent(false);
                  }} 
                  className="w-full bg-gradient-to-r from-[#0ea5e9] to-[#10B981] hover:opacity-90 transition-opacity text-white rounded-xl shadow-md h-12"
                >
                  Return to Login
                </Button>
              </div>
            ) : (
              <form onSubmit={handleResetPassword} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="reset-email" className="text-[#0F172A] font-bold text-xs uppercase tracking-widest">Account Email</Label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Mail className="h-4 w-4 text-[#64748B]" />
                    </div>
                    <Input
                      id="reset-email"
                      type="email"
                      placeholder="name@example.com"
                      className="pl-10 h-12 bg-slate-50 border-slate-200 focus:ring-[#0ea5e9] focus:border-[#0ea5e9] rounded-xl"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                </div>

                {error && (
                  <div className="p-3 bg-[#E11D48]/10 border border-[#E11D48]/20 text-[#E11D48] rounded-xl text-xs font-medium flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <Button 
                  type="submit" 
                  className="w-full bg-gradient-to-r from-[#0ea5e9] to-[#10B981] hover:opacity-90 transition-opacity text-white rounded-xl shadow-md h-12 font-bold"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Sending Secure Link...
                    </>
                  ) : (
                    'Send Reset Link'
                  )}
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  // ==========================================
  // VIEW: MAIN LOGIN / REGISTER SCREEN
  // ==========================================
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      
      <LegalModal 
        isOpen={showTerms} 
        onClose={() => setShowTerms(false)}
        title="Terms of Service"
        icon={ScrollText}
        content={
          <>
            <p><strong>1. Acceptance of Terms</strong><br/>By creating an account with SmartWatts, you agree to use the energy monitoring hardware and software responsibly.</p>
            <p><strong>2. Hardware Usage & Safety</strong><br/>SmartWatts involves hardware connected to mains electricity (220V). You acknowledge that improper installation or overloading of SmartWatts plugs can result in damage. SmartWatts is a prototype system; the developers are not liable for electrical damage or fire resulting from misuse.</p>
            <p><strong>3. System Availability</strong><br/>This is a monitoring tool. While we strive for 100% uptime, we cannot guarantee uninterrupted service or real-time alerts during internet outages.</p>
            <p><strong>4. Account Security</strong><br/>You are responsible for maintaining the confidentiality of your account credentials. 3 failed login attempts will result in a temporary security lock.</p>
          </>
        }
      />

      <LegalModal 
        isOpen={showPrivacy} 
        onClose={() => setShowPrivacy(false)}
        title="Privacy Policy"
        icon={Shield}
        content={
          <>
            <p><strong>1. Information We Collect</strong><br/>We collect personal information (Name, Email) and detailed Energy Data (Voltage, Current, Power Consumption, Usage History) from your registered appliances.</p>
            <p><strong>2. Wi-Fi Credentials</strong><br/>To enable your SmartWatts hardware to connect to the internet, <strong>we store your Wi-Fi SSID and Password</strong> in our secure database. These are used solely for device provisioning.</p>
            <p><strong>3. How We Use Your Data</strong><br/>Your energy data is used to visualize your consumption, calculate estimated bills, and provide electricity-saving recommendations.</p>
            <p><strong>4. Data Storage</strong><br/>Your data is stored securely using Google Firebase. We do not sell your personal data to third parties.</p>
          </>
        }
      />

      <Card className="w-full max-w-md my-8 shadow-xl border border-slate-100 rounded-[2rem] overflow-hidden bg-white relative">
        <div className="absolute top-0 left-0 w-40 h-40 bg-[#10B981] opacity-[0.02] rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 right-0 w-40 h-40 bg-[#0ea5e9] opacity-[0.02] rounded-full blur-3xl"></div>

        <CardHeader className="text-center space-y-2 pt-8 relative z-10">
          <div className="mx-auto w-16 h-16 bg-gradient-to-br from-[#0ea5e9] to-[#10B981] rounded-2xl flex items-center justify-center mb-2 shadow-lg shadow-[#0ea5e9]/20">
            <Zap className="w-8 h-8 text-white" />
          </div>
          <CardTitle className="text-2xl font-black text-[#0F172A]">SmartWatts</CardTitle>
          <CardDescription className="text-[#64748B]">{isLogin ? 'Sign in to access your dashboard' : 'Create an account to start monitoring'}</CardDescription>
        </CardHeader>
        
        <CardContent className="px-6 pb-8 relative z-10">
          <form onSubmit={handleSubmit} className="space-y-5">
            
            {!isLogin && (
              <div className="space-y-2">
                <Label className="text-[#0F172A] font-bold text-[10px] uppercase tracking-widest">Full Name</Label>
                <Input 
                  value={name} onChange={(e) => setName(e.target.value)} 
                  placeholder="Juan Dela Cruz"
                  className={`h-11 bg-slate-50 border-slate-200 focus:ring-[#0ea5e9] focus:border-[#0ea5e9] rounded-xl ${fieldErrors.name ? 'border-[#E11D48] bg-[#E11D48]/5' : ''}`}
                />
              </div>
            )}

            <div className="space-y-2">
              <Label className="text-[#0F172A] font-bold text-[10px] uppercase tracking-widest">Email Address</Label>
              <Input 
                type="email" value={email} onChange={(e) => setEmail(e.target.value)} 
                placeholder="juan@example.com"
                className={`h-11 bg-slate-50 border-slate-200 focus:ring-[#0ea5e9] focus:border-[#0ea5e9] rounded-xl ${fieldErrors.email ? 'border-[#E11D48] bg-[#E11D48]/5' : ''}`}
              />
            </div>

            <div className="space-y-2">
              <Label className="text-[#0F172A] font-bold text-[10px] uppercase tracking-widest">Password</Label>
              <div className="relative">
                <Input 
                  type={showPassword ? 'text' : 'password'} 
                  value={password} onChange={(e) => setPassword(e.target.value)} 
                  className={`h-11 bg-slate-50 border-slate-200 focus:ring-[#0ea5e9] focus:border-[#0ea5e9] rounded-xl pr-10 ${fieldErrors.password ? 'border-[#E11D48] bg-[#E11D48]/5' : ''}`}
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-3 text-[#64748B] hover:text-[#0F172A] transition-colors">
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              
              {isLogin && (
                <div className="flex justify-end pt-1">
                  <button 
                    type="button" 
                    onClick={() => {
                      setAuthView('forgot-password');
                      setError('');
                      setFailedAttempts(0);
                    }} 
                    className="text-xs text-[#0ea5e9] hover:text-[#10B981] hover:underline transition-colors font-semibold"
                  >
                    Forgot Password?
                  </button>
                </div>
              )}
            </div>

            {!isLogin && (
              <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-5">
                <div className="space-y-2">
                  <Label className="text-[#0F172A] font-bold text-[10px] uppercase tracking-widest">Confirm Password</Label>
                  <Input 
                    type="password" 
                    value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} 
                    className={`h-11 bg-slate-50 border-slate-200 focus:ring-[#0ea5e9] focus:border-[#0ea5e9] rounded-xl ${fieldErrors.confirmPassword ? 'border-[#E11D48] bg-[#E11D48]/5' : ''}`}
                  />
                   {fieldErrors.confirmPassword && <p className="text-[10px] font-bold text-[#E11D48]">{fieldErrors.confirmPassword}</p>}
                </div>

                <div className="p-5 bg-[#0ea5e9]/5 rounded-xl space-y-4 border border-[#0ea5e9]/20">
                  <div className="flex items-center gap-2 text-[#0ea5e9] mb-1">
                    <Wifi className="w-5 h-5" />
                    <span className="text-sm font-bold">Hardware Wi-Fi Sync</span>
                  </div>
                  <p className="text-xs text-[#64748B] mb-2 leading-relaxed">Enter your home network credentials below. This allows your SmartWatts devices to connect to the internet.</p>
                  
                  <div className="space-y-2">
                    <Input 
                      value={wifiSSID} onChange={(e) => setWifiSSID(e.target.value)} 
                      placeholder="Wi-Fi SSID (Network Name)"
                      className={`bg-white h-11 border-slate-200 focus:ring-[#0ea5e9] rounded-lg ${fieldErrors.wifiSSID ? 'border-[#E11D48]' : ''}`}
                    />
                  </div>
                  <div className="space-y-2">
                    <Input 
                      value={wifiPass} onChange={(e) => setWifiPass(e.target.value)} 
                      placeholder="Wi-Fi Password"
                      type="password"
                      className={`bg-white h-11 border-slate-200 focus:ring-[#0ea5e9] rounded-lg ${fieldErrors.wifiPass ? 'border-[#E11D48]' : ''}`}
                    />
                  </div>
                </div>

                <div className="flex items-start gap-3 pt-2">
                  <Checkbox 
                    id="terms" 
                    checked={agreedToTerms} 
                    onCheckedChange={(c) => setAgreedToTerms(c as boolean)} 
                    className="mt-1 border-slate-300 data-[state=checked]:bg-[#10B981] data-[state=checked]:border-[#10B981]"
                  />
                  <label htmlFor="terms" className="text-xs text-[#64748B] leading-relaxed">
                    I agree to the{' '}
                    <button type="button" onClick={() => setShowTerms(true)} className="text-[#0ea5e9] hover:underline font-bold">
                      Terms of Service
                    </button>
                    {' '}and{' '}
                    <button type="button" onClick={() => setShowPrivacy(true)} className="text-[#0ea5e9] hover:underline font-bold">
                      Privacy Policy
                    </button>.
                  </label>
                </div>
                {fieldErrors.terms && <p className="text-[10px] font-bold text-[#E11D48] ml-7">{fieldErrors.terms}</p>}
              </div>
            )}

            {error && (
              <div className="p-4 bg-[#E11D48]/10 border border-[#E11D48]/20 text-[#E11D48] rounded-xl text-xs font-semibold flex items-start gap-3">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span className="leading-snug">{error}</span>
              </div>
            )}

            <Button 
              type="submit" 
              className={`w-full text-white shadow-lg h-12 font-bold text-sm rounded-xl transition-all duration-300 ${
                isLocked 
                  ? 'bg-slate-300 cursor-not-allowed opacity-50' 
                  : 'bg-gradient-to-r from-[#0ea5e9] to-[#10B981] hover:opacity-90 hover:scale-[1.02] hover:shadow-xl'
              }`} 
              disabled={loading || isLocked}
            >
              {loading && <Loader2 className="mr-2 h-5 w-5 animate-spin" />}
              {isLocked ? 'Account Locked' : (isLogin ? 'Sign In Securely' : 'Create Account')}
            </Button>

            <div className="text-center pt-4">
              <button 
                type="button" 
                onClick={() => { 
                  setAuthView(isLogin ? 'register' : 'login'); 
                  setError(''); 
                  setFailedAttempts(0);
                  setIsLocked(false);
                }} 
                className="text-xs text-[#64748B] hover:text-[#0F172A] font-medium transition-colors"
              >
                {isLogin ? (
                  <>Don't have an account? <span className="text-[#0ea5e9] font-bold hover:underline">Sign up</span></>
                ) : (
                  <>Already have an account? <span className="text-[#0ea5e9] font-bold hover:underline">Sign in</span></>
                )}
              </button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}