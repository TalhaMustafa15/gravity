import React, { useState, useEffect, useRef } from 'react';
import { 
  Code2, 
  Mail, 
  Lock, 
  ArrowRight, 
  ArrowLeft, 
  CheckCircle2, 
  AlertCircle, 
  KeyRound, 
  ShieldCheck,
  RefreshCw
} from 'lucide-react';
import api from '../api/client';

interface ForgotPasswordProps {
  onNavigate: (path: string) => void;
}

export const ForgotPassword: React.FC<ForgotPasswordProps> = ({ onNavigate }) => {
  // Step 1: Email, Step 2: OTP, Step 3: New Password, Step 4: Success
  const [step, setStep] = useState<number>(1);
  const [email, setEmail] = useState('');
  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [resetToken, setResetToken] = useState<string | null>(null);

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [devCode, setDevCode] = useState<string | null>(null);

  // Resend cooldown timer (60 seconds)
  const [cooldown, setCooldown] = useState<number>(0);
  const cooldownRef = useRef<any>(null);

  // Refs for 6 OTP input boxes
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (cooldown > 0) {
      cooldownRef.current = setInterval(() => {
        setCooldown((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
    }
    return () => {
      if (cooldownRef.current) clearInterval(cooldownRef.current);
    };
  }, [cooldown]);

  // Step 1: Send Verification Code
  const handleSendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfoMsg(null);

    if (!email || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }

    setLoading(true);

    try {
      const res = await api.post('/auth/forgot-password', { email });
      setInfoMsg(res.data.message || 'Verification code sent to your email.');
      setCooldown(60);
      setStep(2);

      if (res.data.devOtpCode) {
        const codeStr = String(res.data.devOtpCode);
        setDevCode(codeStr);
        setOtpDigits(codeStr.split(''));
      } else {
        setDevCode(null);
      }
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to send verification code.');
    } finally {
      setLoading(false);
    }
  };

  // Resend OTP
  const handleResendCode = async () => {
    if (cooldown > 0 || loading) return;
    setError(null);
    setInfoMsg(null);
    setLoading(true);

    try {
      const res = await api.post('/auth/forgot-password', { email });
      setInfoMsg(res.data.message || 'New verification code sent to your email.');
      setCooldown(60);
      if (res.data.devOtpCode) {
        const codeStr = String(res.data.devOtpCode);
        setDevCode(codeStr);
        setOtpDigits(codeStr.split(''));
      } else {
        setDevCode(null);
        setOtpDigits(['', '', '', '', '', '']);
      }
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to resend verification code.');
    } finally {
      setLoading(false);
    }
  };

  // Handle OTP digit changes
  const handleOtpChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;
    const newOtp = [...otpDigits];
    newOtp[index] = value.slice(-1);
    setOtpDigits(newOtp);

    // Auto-advance focus
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').trim();
    if (/^\d{6}$/.test(pastedData)) {
      const digits = pastedData.split('');
      setOtpDigits(digits);
      inputRefs.current[5]?.focus();
    }
  };

  // Step 2: Verify Code
  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfoMsg(null);

    const fullCode = otpDigits.join('');
    if (fullCode.length !== 6) {
      setError('Please enter all 6 digits of the verification code.');
      return;
    }

    setLoading(true);

    try {
      const res = await api.post('/auth/verify-reset-code', {
        email,
        code: fullCode,
      });

      if (res.data.success && res.data.resetToken) {
        setResetToken(res.data.resetToken);
        setStep(3);
      } else {
        setError('Verification failed. Invalid code.');
      }
    } catch (err: any) {
      setError(err.response?.data?.error || 'Invalid or expired verification code.');
    } finally {
      setLoading(false);
    }
  };

  // Password strength checks
  const passwordCriteria = {
    length: newPassword.length >= 8,
    uppercase: /[A-Z]/.test(newPassword),
    lowercase: /[a-z]/.test(newPassword),
    number: /\d/.test(newPassword),
    special: /[@$!%*?&#^()_-]/.test(newPassword),
  };

  const isPasswordValid = Object.values(passwordCriteria).every(Boolean);

  // Step 3: Reset Password
  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfoMsg(null);

    if (!isPasswordValid) {
      setError('Password does not meet all security requirements.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (!resetToken) {
      setError('Session expired. Please start again.');
      setStep(1);
      return;
    }

    setLoading(true);

    try {
      await api.post('/auth/reset-password', {
        resetToken,
        newPassword,
      });
      setStep(4);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to reset password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#070913] text-slate-100 flex flex-col justify-center items-center p-6 font-sans">
      <div className="w-full max-w-md space-y-8">
        {/* Brand Header */}
        <div className="text-center space-y-3 cursor-pointer" onClick={() => onNavigate('/')}>
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-500 flex items-center justify-center mx-auto shadow-glow-purple">
            <KeyRound className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-3xl font-black text-white">
            Password <span className="text-purple-400">Recovery</span>
          </h1>
          <p className="text-sm text-slate-400">
            {step === 1 && 'Enter your registered email to receive a 6-digit OTP code.'}
            {step === 2 && 'Enter the 6-digit verification code sent to your email.'}
            {step === 3 && 'Create a strong new password for your account.'}
            {step === 4 && 'Your password has been successfully reset!'}
          </p>
        </div>

        {/* Card Body */}
        <div className="p-8 rounded-2xl glass-card border border-purple-500/20 shadow-2xl space-y-6">
          {error && (
            <div className="p-3.5 rounded-xl bg-rose-950/40 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          {infoMsg && (
            <div className="p-3.5 rounded-xl bg-purple-950/40 border border-purple-500/30 text-purple-300 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
              <span>{infoMsg}</span>
            </div>
          )}

          {/* STEP 1: Enter Email */}
          {step === 1 && (
            <form onSubmit={handleSendCode} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300">Registered Email Address</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="developer@codequiz.pro"
                    className="w-full bg-[#0d0f1f] border border-purple-500/10 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-purple-500/50 transition-all"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-sm shadow-glow-purple flex items-center justify-center space-x-2 transition-all disabled:opacity-50"
              >
                <span>{loading ? 'Sending Code...' : 'Send Verification Code'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('/login')}
                  className="text-xs text-slate-400 hover:text-white inline-flex items-center gap-1.5 font-medium transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to Login</span>
                </button>
              </div>
            </form>
          )}

          {/* STEP 2: Verify OTP Code */}
          {step === 2 && (
            <form onSubmit={handleVerifyCode} className="space-y-6">
              <div className="text-center space-y-1">
                <span className="text-xs text-slate-400">Code sent to:</span>
                <p className="text-sm font-bold text-purple-300">{email}</p>
              </div>

              {/* Dev mode: Show code prominently when SMTP is not configured */}
              {devCode && (
                <div className="p-4 rounded-xl bg-yellow-950/40 border-2 border-yellow-400/50 text-center space-y-1">
                  <p className="text-[10px] font-bold text-yellow-400 uppercase tracking-widest">⚡ Dev Mode — Your Verification Code</p>
                  <p className="text-3xl font-black tracking-[0.4em] text-yellow-300 font-mono">{devCode}</p>
                  <p className="text-[10px] text-yellow-600">Set up SMTP in backend/.env to receive real emails</p>
                </div>
              )}

              {/* 6 Individual Digit Input Boxes */}
              <div className="flex justify-between gap-2" onPaste={handleOtpPaste}>
                {otpDigits.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={(el) => (inputRefs.current[idx] = el)}
                    type="text"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleOtpChange(idx, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                    className="w-11 h-12 bg-[#0d0f1f] border border-purple-500/30 rounded-xl text-center font-mono font-bold text-lg text-white focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20"
                  />
                ))}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-sm shadow-glow-purple flex items-center justify-center space-x-2 transition-all disabled:opacity-50"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>{loading ? 'Verifying...' : 'Verify Code'}</span>
              </button>

              <div className="flex items-center justify-between text-xs text-slate-400 pt-2 border-t border-purple-500/10">
                <span>Didn't receive the code?</span>
                <button
                  type="button"
                  onClick={handleResendCode}
                  disabled={cooldown > 0 || loading}
                  className="font-bold text-purple-400 hover:text-purple-300 disabled:opacity-40 flex items-center gap-1"
                >
                  <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />
                  <span>{cooldown > 0 ? `Resend (${cooldown}s)` : 'Resend Code'}</span>
                </button>
              </div>
            </form>
          )}

          {/* STEP 3: Create New Password */}
          {step === 3 && (
            <form onSubmit={handleResetPassword} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300">New Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="NewPassword123!"
                    className="w-full bg-[#0d0f1f] border border-purple-500/10 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-purple-500/50 transition-all"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300">Confirm New Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="NewPassword123!"
                    className="w-full bg-[#0d0f1f] border border-purple-500/10 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-purple-500/50 transition-all"
                  />
                </div>
              </div>

              {/* Password Requirements Checklist */}
              <div className="p-3 rounded-xl bg-[#0d0f1f] border border-purple-500/10 space-y-1.5 text-[11px]">
                <p className="font-semibold text-slate-400 mb-1">Password Requirements:</p>
                <div className="grid grid-cols-2 gap-1">
                  <span className={passwordCriteria.length ? 'text-emerald-400' : 'text-slate-500'}>
                    {passwordCriteria.length ? '✓' : '•'} Min 8 characters
                  </span>
                  <span className={passwordCriteria.uppercase ? 'text-emerald-400' : 'text-slate-500'}>
                    {passwordCriteria.uppercase ? '✓' : '•'} Uppercase letter
                  </span>
                  <span className={passwordCriteria.lowercase ? 'text-emerald-400' : 'text-slate-500'}>
                    {passwordCriteria.lowercase ? '✓' : '•'} Lowercase letter
                  </span>
                  <span className={passwordCriteria.number ? 'text-emerald-400' : 'text-slate-500'}>
                    {passwordCriteria.number ? '✓' : '•'} Number
                  </span>
                  <span className={passwordCriteria.special ? 'text-emerald-400' : 'text-slate-500'}>
                    {passwordCriteria.special ? '✓' : '•'} Special character
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || !isPasswordValid}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-sm shadow-glow-purple flex items-center justify-center space-x-2 transition-all disabled:opacity-50"
              >
                <span>{loading ? 'Resetting Password...' : 'Reset Password'}</span>
                <CheckCircle2 className="w-4 h-4" />
              </button>
            </form>
          )}

          {/* STEP 4: Success Screen */}
          {step === 4 && (
            <div className="py-4 text-center space-y-6">
              <div className="w-16 h-16 rounded-full bg-emerald-950/60 border-2 border-emerald-500/40 flex items-center justify-center mx-auto text-emerald-400">
                <CheckCircle2 className="w-10 h-10" />
              </div>

              <div className="space-y-2">
                <h3 className="text-xl font-black text-white">Password Reset Successful</h3>
                <p className="text-xs text-slate-400">
                  Your password has been successfully updated in MongoDB. You can now log in with your new credentials.
                </p>
              </div>

              <button
                onClick={() => onNavigate('/login')}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-sm shadow-glow-purple flex items-center justify-center space-x-2 transition-all"
              >
                <span>Go to Login</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
