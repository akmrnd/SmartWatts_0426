import React, { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Label } from './ui/label';
import { Zap, Loader2, AlertCircle, Eye, EyeOff, CheckCircle, Lock } from 'lucide-react';
import { toast } from 'sonner';

// Firebase Imports
import { auth } from '../utils/firebase/firebase-init';
import { confirmPasswordReset, verifyPasswordResetCode } from 'firebase/auth';

interface ResetPasswordScreenProps {
  onBackToLogin: () => void;
}

export function ResetPasswordScreen({ onBackToLogin }: ResetPasswordScreenProps) {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  
  const [oobCode, setOobCode] = useState<string | null>(null);
  const [email, setEmail] = useState<string | null>(null);

  // When the component loads, grab the special code Firebase put in the URL
  useEffect(() => {
    try {
      const urlParams = new URLSearchParams(window.location.search);
      const code = urlParams.get('oobCode');
      
      if (code) {
        setOobCode(code);
        // Verify the code is valid and get the user's email for display
        verifyPasswordResetCode(auth, code)
          .then((userEmail) => setEmail(userEmail))
          .catch(() => setError("This password reset link is invalid or has expired. Please request a new one."));
      } else {
        setError("No reset code found in the URL. Please use the exact link sent to your email.");
      }
    } catch (err) {
      console.error("URL Parsing Error:", err);
      setError("Something went wrong reading the reset link.");
    }
  }, []);

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (!oobCode) {
      setError('Missing reset code.');
      return;
    }

    setLoading(true);
    try {
      // Send the new password to Firebase using the secure code
      await confirmPasswordReset(auth, oobCode, newPassword);
      setSuccess(true);
      toast.success('Password successfully updated!');
    } catch (err: any) {
      console.error(err);
      setError('Failed to reset password. The link may have expired.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Ambient Background Orbs */}
      <div className="absolute top-0 left-0 w-72 h-72 bg-[#10B981] opacity-[0.03] rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-0 right-0 w-72 h-72 bg-[#0ea5e9] opacity-[0.03] rounded-full blur-3xl pointer-events-none"></div>

      <Card className="w-full max-w-md shadow-xl border border-slate-100 rounded-[2rem] bg-white relative z-10">
        <CardHeader className="text-center pt-8">
          <div className="mx-auto w-16 h-16 bg-gradient-to-br from-[#0ea5e9] to-[#10B981] rounded-2xl flex items-center justify-center mb-4 shadow-lg shadow-[#0ea5e9]/20">
            <Lock className="w-8 h-8 text-white" />
          </div>
          <CardTitle className="text-2xl font-black text-[#0F172A]">Create New Password</CardTitle>
          <CardDescription className="text-[#64748B]">
            {email ? `Securing account for ${email}` : "Please enter your new secure password."}
          </CardDescription>
        </CardHeader>

        <CardContent className="px-6 pb-8">
          {success ? (
            <div className="flex flex-col items-center justify-center space-y-6 py-4">
              <div className="w-16 h-16 bg-[#10B981]/10 rounded-full flex items-center justify-center">
                <CheckCircle className="w-8 h-8 text-[#10B981]" />
              </div>
              <p className="text-sm text-center text-[#64748B] font-medium leading-relaxed">
                Your password has been successfully reset. You can now use your new password to log in to your SmartWatts dashboard.
              </p>
              <Button 
                onClick={onBackToLogin}
                className="w-full h-14 bg-gradient-to-r from-[#0ea5e9] to-[#10B981] hover:opacity-90 transition-opacity text-white rounded-xl shadow-md font-bold text-base mt-4"
              >
                Return to Login
              </Button>
            </div>
          ) : (
            <form onSubmit={handleResetPassword} className="space-y-5">
              
              <div className="space-y-2">
                <Label className="text-[#0F172A] font-bold text-[10px] uppercase tracking-widest">New Password</Label>
                <div className="relative">
                  <Input 
                    type={showPassword ? 'text' : 'password'} 
                    value={newPassword} onChange={(e) => setNewPassword(e.target.value)} 
                    className="h-12 bg-slate-50 border-slate-200 focus:ring-[#0ea5e9] focus:border-[#0ea5e9] rounded-xl pr-10 font-medium"
                    required
                  />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-3.5 text-[#64748B] hover:text-[#0F172A] transition-colors">
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-[#0F172A] font-bold text-[10px] uppercase tracking-widest">Confirm New Password</Label>
                <Input 
                  type={showPassword ? 'text' : 'password'} 
                  value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} 
                  className="h-12 bg-slate-50 border-slate-200 focus:ring-[#0ea5e9] focus:border-[#0ea5e9] rounded-xl font-medium"
                  required
                />
              </div>

              {error && (
                <div className="p-4 bg-[#E11D48]/10 border border-[#E11D48]/20 text-[#E11D48] rounded-xl text-xs font-semibold flex items-start gap-3">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span className="leading-snug">{error}</span>
                </div>
              )}

              <Button 
                type="submit" 
                className="w-full h-14 bg-gradient-to-r from-[#0ea5e9] to-[#10B981] hover:opacity-90 transition-opacity text-white rounded-xl shadow-md font-bold text-base"
                disabled={loading || !oobCode}
              >
                {loading && <Loader2 className="mr-2 h-5 w-5 animate-spin" />}
                Save New Password
              </Button>

              <div className="text-center pt-2">
                <button 
                  type="button" 
                  onClick={onBackToLogin}
                  className="text-xs text-[#64748B] hover:text-[#0F172A] font-medium transition-colors"
                >
                  Cancel and return to <span className="text-[#0ea5e9] font-bold hover:underline">Login</span>
                </button>
              </div>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}