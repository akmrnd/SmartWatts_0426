import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Mail, ArrowLeft, Loader2, CheckCircle2, Zap } from 'lucide-react';
import { toast } from 'sonner';

// Firebase imports
import { auth } from '../utils/firebase/firebase-init';
import { sendPasswordResetEmail } from 'firebase/auth';

interface ForgotPasswordScreenProps {
  onBackToLogin: () => void; // Function to navigate back to the login screen
}

export function ForgotPasswordScreen({ onBackToLogin }: ForgotPasswordScreenProps) {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [isSent, setIsSent] = useState(false);

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email) {
      toast.error('Please enter your email address.');
      return;
    }

    setLoading(true);
    try {
      // Firebase's built-in password reset function
      await sendPasswordResetEmail(auth, email);
      setIsSent(true);
      toast.success('Password reset email sent!');
    } catch (error: any) {
      console.error('Password reset error:', error);
      // Handle specific Firebase errors for better UX
      if (error.code === 'auth/user-not-found') {
        toast.error('No account found with this email.');
      } else if (error.code === 'auth/invalid-email') {
        toast.error('Please enter a valid email address.');
      } else {
        toast.error('Failed to send reset email. Please try again later.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-lg border-none relative overflow-hidden">
        {/* Decorative background element */}
        <div className="absolute -top-10 -right-10 w-32 h-32 bg-blue-50 rounded-full blur-2xl opacity-60"></div>
        <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-emerald-50 rounded-full blur-2xl opacity-60"></div>

        <CardHeader className="space-y-3 relative z-10">
          <Button 
            variant="ghost" 
            size="icon" 
            className="absolute left-4 top-4 text-slate-500 hover:text-slate-800"
            onClick={onBackToLogin}
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>

          <div className="flex justify-center mt-4">
            <div className="w-12 h-12 bg-slate-900 rounded-xl flex items-center justify-center shadow-md">
              <Zap className="w-6 h-6 text-white" />
            </div>
          </div>
          
          <CardTitle className="text-2xl font-bold text-center text-slate-800">
            Reset Password
          </CardTitle>
          <CardDescription className="text-center text-slate-500">
            {isSent 
              ? "Check your inbox for the next steps." 
              : "Enter your email address and we'll send you a link to reset your password."}
          </CardDescription>
        </CardHeader>

        <CardContent className="relative z-10">
          {isSent ? (
            // --- SUCCESS STATE ---
            <div className="flex flex-col items-center justify-center space-y-6 py-4">
              <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8 text-emerald-600" />
              </div>
              <p className="text-sm text-center text-slate-600 px-4">
                We've sent a password reset link to <strong>{email}</strong>. 
                Please check your spam or junk folder if you don't see it.
              </p>
              <Button 
                onClick={onBackToLogin} 
                className="w-full bg-slate-900 hover:bg-slate-800 text-white"
              >
                Return to Login
              </Button>
            </div>
          ) : (
            // --- INPUT FORM STATE ---
            <form onSubmit={handleResetPassword} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-slate-700">Email Address</Label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="h-4 w-4 text-slate-400" />
                  </div>
                  <Input
                    id="email"
                    type="email"
                    placeholder="name@example.com"
                    className="pl-10 border-slate-200 focus:border-blue-500"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              <Button 
                type="submit" 
                className="w-full bg-blue-600 hover:bg-blue-700 text-white shadow-md transition-all"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Sending Link...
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