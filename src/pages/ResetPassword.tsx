import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  Loader2,
  KeyRound,
  ShieldAlert,
  ArrowRight,
} from 'lucide-react';
import PageTransition from '../components/layout/PageTransition';
import { Button } from '../components/ui/Button';

export default function ResetPassword() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');

  // Verification state
  const [isVerifying, setIsVerifying] = useState(true);
  const [tokenValid, setTokenValid] = useState(false);
  const [tokenError, setTokenError] = useState('');
  const [accountEmail, setAccountEmail] = useState('');

  // Form state
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPass, setShowNewPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  // Password strength calculation
  const getPasswordStrength = (pass: string) => {
    if (!pass) return { score: 0, label: '', color: '' };
    let score = 0;
    if (pass.length >= 8) score++;
    if (/[A-Z]/.test(pass)) score++;
    if (/[a-z]/.test(pass)) score++;
    if (/[0-9]/.test(pass)) score++;
    if (/[^A-Za-z0-9]/.test(pass)) score++;

    if (score < 3) return { score, label: 'Weak', color: 'text-red-500 bg-red-100' };
    if (score < 5) return { score, label: 'Medium', color: 'text-yellow-600 bg-yellow-100' };
    return { score, label: 'Strong', color: 'text-emerald-600 bg-emerald-100' };
  };

  const passStrength = getPasswordStrength(newPassword);

  // Verify token on server on mount
  useEffect(() => {
    if (!token) {
      setIsVerifying(false);
      setTokenValid(false);
      setTokenError('No password reset token was provided in the link. Please request a fresh reset link.');
      return;
    }

    let isMounted = true;

    async function verifyToken() {
      try {
        const response = await fetch(`/api/auth/verify-reset-token?token=${encodeURIComponent(token!)}`);
        const data = await response.json();

        if (!isMounted) return;

        if (response.ok && data.valid) {
          setTokenValid(true);
          setAccountEmail(data.email || '');
          setTokenError('');
        } else {
          setTokenValid(false);
          setTokenError(data.error || 'This password reset link is invalid, expired, or has already been used.');
        }
      } catch (err: any) {
        if (!isMounted) return;
        setTokenValid(false);
        setTokenError('Unable to connect to the server to verify your reset token. Please check your connection.');
      } finally {
        if (isMounted) {
          setIsVerifying(false);
        }
      }
    }

    verifyToken();

    return () => {
      isMounted = false;
    };
  }, [token]);

  // Handle submit new password
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!token) {
      setFormError('Missing reset token. Please request a new link.');
      return;
    }

    if (!newPassword || !confirmPassword) {
      setFormError('Please fill out both password fields.');
      return;
    }

    if (newPassword.length < 6) {
      setFormError('Password must be at least 6 characters long.');
      return;
    }

    if (passStrength.label === 'Weak') {
      setFormError('Please choose a stronger password containing uppercase, lowercase, numbers, or special characters.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setFormError('Passwords do not match. Please ensure both fields are identical.');
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          token,
          newPassword,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setFormError(data.error || 'Password reset failed. The token may have expired or already been used.');
        setIsSubmitting(false);
        return;
      }

      setIsSuccess(true);
    } catch (err: any) {
      setFormError('A network error occurred while updating your password. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <PageTransition className="flex items-center justify-center p-4 md:p-6 relative min-h-screen">
      {/* Background Ambience */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#E8F4FF] via-[#F3FBF6] to-[#FFF9EE] -z-10" />
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[var(--color-rw-mint)] rounded-full blur-[100px] opacity-40 mix-blend-multiply -z-10" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-[var(--color-rw-yellow)] rounded-full blur-[100px] opacity-30 mix-blend-multiply -z-10" />

      <div className="w-full max-w-md relative z-10 my-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/85 backdrop-blur-xl p-8 rounded-3xl shadow-[0_20px_50px_rgba(23,107,77,0.08)] border border-white/80"
        >
          {/* State 1: Verifying token on server */}
          {isVerifying && (
            <div className="py-12 flex flex-col items-center justify-center text-center">
              <Loader2 className="w-10 h-10 text-[var(--color-rw-primary)] animate-spin mb-4" />
              <h2 className="text-xl font-semibold text-[var(--color-rw-dark)] font-['Playfair_Display']">
                Verifying Reset Link
              </h2>
              <p className="text-xs text-[var(--color-rw-text-sec)] mt-1.5 font-light">
                Confirming server-side token validity and expiration...
              </p>
            </div>
          )}

          {/* State 2: Invalid, expired, or already used token */}
          {!isVerifying && !tokenValid && !isSuccess && (
            <div className="text-center py-4">
              <div className="w-16 h-16 rounded-3xl bg-red-50 text-red-600 flex items-center justify-center mx-auto mb-4 border border-red-100 shadow-sm">
                <ShieldAlert className="w-8 h-8" />
              </div>
              <h2 className="text-2xl font-semibold text-red-950 font-['Playfair_Display'] mb-2">
                Reset Link Invalid or Expired
              </h2>
              <p className="text-sm text-gray-600 font-light mb-6 leading-relaxed">
                {tokenError}
              </p>
              <div className="space-y-3">
                <Button
                  onClick={() => navigate('/forgot-password')}
                  className="w-full py-3 bg-[var(--color-rw-primary)] hover:bg-[var(--color-rw-dark)] text-white shadow-sm"
                >
                  Request a New Reset Link
                </Button>
                <Button
                  variant="outline"
                  onClick={() => navigate('/auth')}
                  className="w-full py-3 bg-white text-[var(--color-rw-text-sec)] hover:bg-gray-50 border-gray-200"
                >
                  Return to Login
                </Button>
              </div>
            </div>
          )}

          {/* State 3: Password Reset Successful */}
          {isSuccess && (
            <div className="text-center py-4">
              <div className="w-16 h-16 rounded-3xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-4 border border-emerald-100 shadow-sm">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h2 className="text-2xl font-semibold text-[var(--color-rw-dark)] font-['Playfair_Display'] mb-2">
                Password Reset Complete
              </h2>
              <p className="text-sm text-[var(--color-rw-text-sec)] font-light mb-2">
                Your password has been successfully updated.
              </p>
              <p className="text-xs text-gray-500 mb-8">
                Your previous password has been invalidated. You can now log in using your new credentials.
              </p>
              <Button
                onClick={() => navigate('/auth')}
                className="w-full py-3.5 bg-[var(--color-rw-primary)] hover:bg-[var(--color-rw-dark)] text-white shadow-md flex items-center justify-center space-x-2 text-base rounded-xl"
              >
                <span>Proceed to Login</span>
                <ArrowRight className="w-5 h-5" />
              </Button>
            </div>
          )}

          {/* State 4: Valid Token - New Password Form */}
          {!isVerifying && tokenValid && !isSuccess && (
            <>
              <div className="text-center mb-6">
                <div className="w-14 h-14 rounded-2xl bg-[var(--color-rw-mint)] text-[var(--color-rw-primary)] flex items-center justify-center mx-auto mb-3 shadow-xs border border-[var(--color-rw-primary)]/15">
                  <KeyRound className="w-7 h-7" />
                </div>
                <h1 className="text-2xl md:text-3xl font-semibold text-[var(--color-rw-dark)] font-['Playfair_Display'] mb-1">
                  Create New Password
                </h1>
                {accountEmail && (
                  <p className="text-xs text-[var(--color-rw-text-sec)]">
                    For account: <span className="font-semibold text-[var(--color-rw-primary)]">{accountEmail}</span>
                  </p>
                )}
              </div>

              <AnimatePresence>
                {formError && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    className="mb-5 p-4 bg-red-50 text-red-600 rounded-xl text-sm flex items-start space-x-2.5 border border-red-100 shadow-xs"
                  >
                    <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-red-500" />
                    <span className="leading-snug">{formError}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* New Password */}
                <div>
                  <label className="block text-sm font-medium text-[var(--color-rw-dark)] mb-1">
                    New Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-3.5 h-5 w-5 text-gray-400" />
                    <input
                      type={showNewPass ? 'text' : 'password'}
                      required
                      value={newPassword}
                      onChange={(e) => {
                        setNewPassword(e.target.value);
                        if (formError) setFormError('');
                      }}
                      disabled={isSubmitting}
                      className="w-full pl-11 pr-12 py-3 bg-white/60 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[var(--color-rw-primary)] focus:border-transparent outline-none transition-all text-sm"
                      placeholder="Enter new password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPass(!showNewPass)}
                      className="absolute right-3 top-3 text-gray-400 hover:text-gray-600 cursor-pointer p-0.5"
                    >
                      {showNewPass ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                  </div>

                  {/* Strength indicator */}
                  {newPassword && (
                    <div className="mt-2 flex items-center justify-between text-xs px-1">
                      <span className="text-gray-500 font-light">Password Strength:</span>
                      <span className={`font-semibold px-2 py-0.5 rounded-full ${passStrength.color}`}>
                        {passStrength.label}
                      </span>
                    </div>
                  )}
                </div>

                {/* Confirm Password */}
                <div>
                  <label className="block text-sm font-medium text-[var(--color-rw-dark)] mb-1">
                    Confirm New Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-3.5 h-5 w-5 text-gray-400" />
                    <input
                      type={showConfirmPass ? 'text' : 'password'}
                      required
                      value={confirmPassword}
                      onChange={(e) => {
                        setConfirmPassword(e.target.value);
                        if (formError) setFormError('');
                      }}
                      disabled={isSubmitting}
                      className="w-full pl-11 pr-12 py-3 bg-white/60 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[var(--color-rw-primary)] focus:border-transparent outline-none transition-all text-sm"
                      placeholder="Re-enter new password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPass(!showConfirmPass)}
                      className="absolute right-3 top-3 text-gray-400 hover:text-gray-600 cursor-pointer p-0.5"
                    >
                      {showConfirmPass ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                  </div>

                  {confirmPassword && newPassword !== confirmPassword && (
                    <p className="text-xs text-red-500 mt-1.5 px-1 font-medium">
                      Passwords do not match
                    </p>
                  )}
                  {confirmPassword && newPassword === confirmPassword && (
                    <p className="text-xs text-emerald-600 mt-1.5 px-1 font-medium flex items-center space-x-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Passwords match</span>
                    </p>
                  )}
                </div>

                <div className="pt-2">
                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3.5 text-base shadow-md hover:shadow-lg transition-all bg-[var(--color-rw-primary)] text-white hover:bg-[var(--color-rw-dark)] rounded-xl flex items-center justify-center space-x-2"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        <span>Updating Password...</span>
                      </>
                    ) : (
                      <span>Reset Password</span>
                    )}
                  </Button>
                </div>
              </form>

              <div className="mt-6 pt-5 border-t border-gray-100 text-center">
                <button
                  type="button"
                  onClick={() => navigate('/auth')}
                  className="text-xs text-[var(--color-rw-text-sec)] hover:text-[var(--color-rw-primary)] font-medium transition-colors cursor-pointer"
                >
                  Cancel and return to Login
                </button>
              </div>
            </>
          )}
        </motion.div>
      </div>
    </PageTransition>
  );
}
