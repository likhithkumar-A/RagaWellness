import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, Mail, AlertCircle, CheckCircle2, Loader2, KeyRound, Server, ChevronDown, ChevronUp, ExternalLink } from 'lucide-react';
import PageTransition from '../components/layout/PageTransition';
import { Button } from '../components/ui/Button';

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<{
    emailSent: boolean;
    requiresEmailConfig: boolean;
    message: string;
    resetUrl?: string;
    token?: string;
  } | null>(null);
  const [showConfigHelp, setShowConfigHelp] = useState(false);

  const validateEmail = (val: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim());
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setResult(null);

    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      setError('Please enter your email address.');
      return;
    }

    if (!validateEmail(trimmedEmail)) {
      setError('Please enter a valid email address format (e.g., name@example.com).');
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: trimmedEmail }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setError(data.error || 'Unable to process your password reset request. Please try again.');
        setIsLoading(false);
        return;
      }

      setResult({
        emailSent: Boolean(data.emailSent),
        requiresEmailConfig: Boolean(data.requiresEmailConfig),
        message: data.message,
        resetUrl: data.resetUrl,
        token: data.token,
      });
    } catch (err: any) {
      setError('A network error occurred while contacting the server. Please check your connection.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <PageTransition className="flex items-center justify-center p-4 md:p-6 relative min-h-screen">
      {/* Background Gradients */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#E8F4FF] via-[#F3FBF6] to-[#FFF9EE] -z-10" />
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[var(--color-rw-mint)] rounded-full blur-[100px] opacity-40 mix-blend-multiply -z-10" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-[var(--color-rw-yellow)] rounded-full blur-[100px] opacity-30 mix-blend-multiply -z-10" />

      <div className="w-full max-w-md relative z-10 my-10">
        {/* Top Back Action */}
        <div className="mb-6 flex items-center justify-between">
          <button
            onClick={() => navigate('/auth')}
            className="inline-flex items-center space-x-2 text-sm font-medium text-[var(--color-rw-primary)] bg-white/80 hover:bg-white px-4 py-2 rounded-full border border-[var(--color-rw-mint)] shadow-sm hover:shadow transition-all cursor-pointer backdrop-blur-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Login</span>
          </button>
          <span className="text-xs text-[var(--color-rw-text-sec)] font-medium">Password Recovery</span>
        </div>

        {/* Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/85 backdrop-blur-xl p-8 rounded-3xl shadow-[0_20px_50px_rgba(23,107,77,0.08)] border border-white/80"
        >
          {/* Header */}
          <div className="text-center mb-8">
            <div className="w-14 h-14 rounded-2xl bg-[var(--color-rw-mint)] text-[var(--color-rw-primary)] flex items-center justify-center mx-auto mb-4 shadow-sm border border-[var(--color-rw-primary)]/15">
              <KeyRound className="w-7 h-7" />
            </div>
            <h1 className="text-2xl md:text-3xl font-semibold text-[var(--color-rw-dark)] font-['Playfair_Display'] mb-2">
              Forgot Password
            </h1>
            <p className="text-sm text-[var(--color-rw-text-sec)] font-light leading-relaxed">
              Enter the email address registered with your RagaWellness account to generate a secure reset link.
            </p>
          </div>

          {/* Result Banner: Real Email Sent */}
          {result && result.emailSent && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mb-6 p-5 bg-emerald-50/90 border border-emerald-200 rounded-2xl text-emerald-950 text-sm flex items-start space-x-3 shadow-xs"
            >
              <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-semibold text-emerald-900">Reset Link Dispatched</p>
                <p className="text-emerald-800 text-xs leading-relaxed">{result.message}</p>
                <p className="text-[11px] text-emerald-700 mt-2 font-medium">
                  The link is single-use and will expire in 15 minutes.
                </p>
              </div>
            </motion.div>
          )}

          {/* Result Banner: Honest Disclosure when Email Service is Pending Configuration */}
          {result && result.requiresEmailConfig && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mb-6 p-5 bg-amber-50/90 border border-amber-200/90 rounded-2xl text-amber-950 text-sm shadow-xs space-y-3"
            >
              <div className="flex items-start space-x-3">
                <Server className="w-5 h-5 text-amber-700 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-amber-900">Secure Reset Token Generated</p>
                  <p className="text-amber-800 text-xs mt-1 leading-relaxed">
                    A single-use, 15-minute token was created on the server. Because an external SMTP email service is not yet configured, the system cannot automatically email your inbox.
                  </p>
                </div>
              </div>

              {result.token && (
                <div className="pt-2">
                  <Button
                    onClick={() => navigate(`/reset-password?token=${result.token}`)}
                    className="w-full py-3 bg-[var(--color-rw-primary)] text-white hover:bg-[var(--color-rw-dark)] flex items-center justify-center space-x-2 text-sm shadow-sm"
                  >
                    <span>Proceed with Reset Link</span>
                    <ExternalLink className="w-4 h-4" />
                  </Button>
                </div>
              )}

              {/* Collapsible SMTP Configuration Guide */}
              <div className="pt-1 border-t border-amber-200/60">
                <button
                  type="button"
                  onClick={() => setShowConfigHelp(!showConfigHelp)}
                  className="w-full flex items-center justify-between text-[11px] font-medium text-amber-900 hover:text-amber-950 py-1 cursor-pointer"
                >
                  <span>How to activate real email delivery in production</span>
                  {showConfigHelp ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>

                {showConfigHelp && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="mt-2 text-[11px] text-amber-800 space-y-1.5 font-mono bg-white/70 p-3 rounded-xl border border-amber-200/60"
                  >
                    <p className="font-sans font-semibold text-amber-900">Set in .env or Secrets Panel:</p>
                    <p>SMTP_HOST="smtp.mailprovider.com"</p>
                    <p>SMTP_PORT="587"</p>
                    <p>SMTP_USER="apikey_or_user"</p>
                    <p>SMTP_PASS="secret_password"</p>
                    <p>SMTP_FROM="RagaWellness &lt;no-reply@domain.com&gt;"</p>
                  </motion.div>
                )}
              </div>
            </motion.div>
          )}

          {/* Error Message */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="mb-6 p-4 bg-red-50 text-red-600 rounded-xl text-sm flex items-start space-x-2.5 border border-red-100 shadow-xs"
              >
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-red-500" />
                <span className="leading-snug">{error}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Form */}
          {!result?.emailSent && (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-[var(--color-rw-dark)] mb-1.5">
                  Registered Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3.5 h-5 w-5 text-gray-400" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder="Enter your account email"
                    disabled={isLoading}
                    className="w-full pl-11 pr-4 py-3 bg-white/60 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[var(--color-rw-primary)] focus:border-transparent outline-none transition-all text-sm placeholder:text-gray-400"
                  />
                </div>
              </div>

              <Button
                type="submit"
                disabled={isLoading}
                className="w-full py-3.5 text-base shadow-md hover:shadow-lg transition-all bg-[var(--color-rw-primary)] text-white hover:bg-[var(--color-rw-dark)] rounded-xl flex items-center justify-center space-x-2"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Generating Secure Token...</span>
                  </>
                ) : (
                  <span>Send Reset Link</span>
                )}
              </Button>
            </form>
          )}

          {/* Return to Login */}
          <div className="mt-6 pt-5 border-t border-gray-100 text-center">
            <button
              type="button"
              onClick={() => navigate('/auth')}
              className="text-sm text-[var(--color-rw-text-sec)] hover:text-[var(--color-rw-primary)] font-medium transition-colors cursor-pointer"
            >
              Remember your password? <span className="text-[var(--color-rw-primary)] underline">Log in</span>
            </button>
          </div>
        </motion.div>
      </div>
    </PageTransition>
  );
}
