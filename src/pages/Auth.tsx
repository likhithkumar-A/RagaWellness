import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Eye, EyeOff, User, Mail, Calendar, Lock, Loader2, CheckCircle2 } from 'lucide-react';
import PageTransition from '../components/layout/PageTransition';
import { Button } from '../components/ui/Button';
import { storage } from '../utils/storage';

export default function Auth() {
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  
  // Login State
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPass, setShowLoginPass] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [loginSuccessMsg, setLoginSuccessMsg] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Signup State
  const [signupName, setSignupName] = useState('');
  const [signupDob, setSignupDob] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupConfirm, setSignupConfirm] = useState('');
  const [showSignupPass, setShowSignupPass] = useState(false);
  const [signupError, setSignupError] = useState('');
  const [isSigningUp, setIsSigningUp] = useState(false);

  const validateEmail = (email: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  };

  const calculateAge = (dobString: string) => {
    const today = new Date();
    const birthDate = new Date(dobString);
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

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
    return { score, label: 'Strong', color: 'text-green-600 bg-green-100' };
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoginSuccessMsg('');
    
    const cleanEmail = loginEmail.trim();

    if (!validateEmail(cleanEmail)) {
      setLoginError('Please enter a valid email address.');
      return;
    }

    if (!loginPassword) {
      setLoginError('Please enter your password.');
      return;
    }

    setIsLoggingIn(true);

    try {
      // 1. Direct login against persistent server-side database
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email: cleanEmail, password: loginPassword }),
      });
      const data = await res.json().catch(() => ({}));

      if (res.ok && data.success && data.user) {
        if (data.sessionToken) {
          storage.setSessionToken(data.sessionToken);
        }
        // Save sanitized user profile (NO password or hash)
        storage.setCurrentUser(data.user);
        storage.clearPlaintextPassword(data.user.email);
        navigate('/home');
        return;
      }

      // 2. Legacy localStorage account migration fallback
      const legacyUsers = storage.getUsers();
      const legacyUser = legacyUsers.find(
        (u) => u.email.toLowerCase() === cleanEmail.toLowerCase() && (u as any).password === loginPassword
      );

      if (legacyUser) {
        const migrateRes = await fetch('/api/auth/migrate-local-account', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({
            fullName: legacyUser.fullName,
            email: legacyUser.email,
            dateOfBirth: legacyUser.dateOfBirth,
            password: loginPassword,
          }),
        });
        const migrateData = await migrateRes.json().catch(() => ({}));
        if (migrateRes.ok && migrateData.success && migrateData.user) {
          if (migrateData.sessionToken) {
            storage.setSessionToken(migrateData.sessionToken);
          }
          storage.clearPlaintextPassword(legacyUser.email);
          storage.setCurrentUser(migrateData.user);
          navigate('/home');
          return;
        }
      }

      // Differentiate credential failure from database/server connection issues
      if (res.status === 401) {
        setLoginError(data.error || 'Incorrect email or password.');
      } else if (res.status === 429) {
        setLoginError(data.error || 'Too many login attempts. Please wait a few minutes before trying again.');
      } else if (res.status === 503) {
        setLoginError('The user database is temporarily unavailable. Please try again shortly.');
      } else if (res.status >= 500) {
        setLoginError('An internal server error occurred. Please try again in a moment.');
      } else {
        setLoginError(data.error || 'Incorrect email or password.');
      }
    } catch {
      setLoginError('Unable to connect to the authentication server. Please check your network connection.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setSignupError('');

    if (!signupName || !signupDob || !signupEmail || !signupPassword || !signupConfirm) {
      setSignupError('Please fill all fields.');
      return;
    }

    if (calculateAge(signupDob) < 10) {
      setSignupError('RagaWellness is available for users aged 10 years and above.');
      return;
    }

    const cleanEmail = signupEmail.trim();

    if (!validateEmail(cleanEmail)) {
      setSignupError('Please enter a valid email address.');
      return;
    }

    const strength = getPasswordStrength(signupPassword);
    if (strength.label === 'Weak') {
      setSignupError('Please use a stronger password with uppercase, lowercase, number and special character.');
      return;
    }

    if (signupPassword !== signupConfirm) {
      setSignupError('Passwords do not match.');
      return;
    }

    setIsSigningUp(true);

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          fullName: signupName.trim(),
          dateOfBirth: signupDob,
          email: cleanEmail,
          password: signupPassword,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data.success) {
        if (res.status === 409) {
          setSignupError(data.error || 'An account with this email address already exists. Please log in.');
        } else if (res.status === 503) {
          setSignupError('The user database is temporarily unavailable. Please try again shortly.');
        } else if (res.status >= 500) {
          setSignupError('An internal server error occurred while creating your account. Please try again.');
        } else {
          setSignupError(data.error || 'Account creation failed. Please try again.');
        }
        return;
      }

      // Save sanitized user profile without password in client user list
      storage.saveUser(data.user);
      
      const createdEmail = cleanEmail;
      // Clear form and switch to login tab with success notice
      setSignupName('');
      setSignupDob('');
      setSignupEmail('');
      setSignupPassword('');
      setSignupConfirm('');
      setLoginEmail(createdEmail);
      setLoginPassword('');
      setLoginSuccessMsg('Account created successfully! Please enter your password to log in.');
      setIsLogin(true);
    } catch {
      setSignupError('Unable to connect to the authentication server. Please check your network connection.');
    } finally {
      setIsSigningUp(false);
    }
  };

  const handleGuest = () => {
    storage.setCurrentUser({
      id: 'guest',
      fullName: 'Guest User',
      email: 'guest',
      dateOfBirth: '2000-01-01'
    });
    navigate('/home');
  };

  const handleForgotPassword = () => {
    navigate('/forgot-password');
  };

  const passStrength = getPasswordStrength(signupPassword);

  return (
    <PageTransition className="flex items-center justify-center p-4 md:p-6 relative min-h-screen">
      <div className="absolute inset-0 bg-gradient-to-br from-[#E8F4FF] via-[#F3FBF6] to-[#FFF9EE] -z-10" />
      
      {/* Decorative background elements */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[var(--color-rw-mint)] rounded-full blur-[100px] opacity-40 mix-blend-multiply -z-10" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-[var(--color-rw-peach)] rounded-full blur-[100px] opacity-30 mix-blend-multiply -z-10" />

      <div className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-2 gap-8 items-start relative z-10 py-12">
        
        {/* LOGIN CARD */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: isLogin ? 1 : 0.6, scale: isLogin ? 1 : 0.95 }}
          className={`bg-white/80 backdrop-blur-xl rounded-3xl p-6 md:p-8 shadow-[0_8px_32px_rgba(23,107,77,0.06)] border border-white/60 transition-all duration-500 ${isLogin ? 'z-20 ring-1 ring-[var(--color-rw-primary)]/20' : 'cursor-pointer hover:shadow-md hidden md:block'}`}
          onClick={() => !isLogin && setIsLogin(true)}
        >
          <h2 className="text-3xl text-[var(--color-rw-dark)] mb-6 text-center font-['Playfair_Display']">Welcome back!</h2>
          
          <form onSubmit={handleLogin} className="space-y-5 relative">
            {!isLogin && <div className="absolute inset-0 z-10 bg-transparent" />}
            <div>
              <label className="block text-sm font-medium text-[var(--color-rw-text-sec)] mb-1">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                <input 
                  type="email" 
                  value={loginEmail}
                  onChange={e => setLoginEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-white/50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[var(--color-rw-primary)] focus:border-transparent outline-none transition-all"
                  placeholder="Enter your email"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-[var(--color-rw-text-sec)] mb-1">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                <input 
                  type={showLoginPass ? 'text' : 'password'} 
                  value={loginPassword}
                  onChange={e => setLoginPassword(e.target.value)}
                  className="w-full pl-10 pr-12 py-3 bg-white/50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[var(--color-rw-primary)] focus:border-transparent outline-none transition-all"
                  placeholder="Enter your password"
                />
                <button type="button" onClick={() => setShowLoginPass(!showLoginPass)} className="absolute right-3 top-3 text-gray-400 hover:text-gray-600">
                  {showLoginPass ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input type="checkbox" className="rounded text-[var(--color-rw-primary)] focus:ring-[var(--color-rw-primary)]" />
                <span className="text-[var(--color-rw-text-sec)]">Remember me</span>
              </label>
              <button type="button" onClick={handleForgotPassword} className="text-[var(--color-rw-primary)] hover:underline font-medium cursor-pointer">Forgot Password?</button>
            </div>

            <AnimatePresence>
              {loginSuccessMsg && isLogin && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="text-emerald-700 text-sm bg-emerald-50 p-3 rounded-lg border border-emerald-100 flex items-start space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                  <span>{loginSuccessMsg}</span>
                </motion.div>
              )}
              {loginError && isLogin && (
                <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="text-red-500 text-sm bg-red-50 p-3 rounded-lg border border-red-100">
                  {loginError}
                </motion.p>
              )}
            </AnimatePresence>

            <div className="pt-2">
              <Button type="submit" disabled={isLoggingIn} className="w-full py-3 flex items-center justify-center space-x-2">
                {isLoggingIn ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Logging in...</span>
                  </>
                ) : (
                  <span>Login</span>
                )}
              </Button>
            </div>
            
            <div className="relative py-4">
              <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-200"></div></div>
              <div className="relative flex justify-center text-sm"><span className="px-2 bg-[var(--color-rw-mint-light)] text-gray-500 rounded-full">Or</span></div>
            </div>

            <Button type="button" variant="outline" className="w-full py-3 bg-white/50" onClick={handleGuest}>
              Continue as Guest
            </Button>
            
            <p className="text-center text-sm text-[var(--color-rw-text-sec)] mt-4">
              Don't have an account? <button type="button" onClick={() => setIsLogin(false)} className="text-[var(--color-rw-primary)] hover:underline font-medium">Sign up</button>
            </p>
          </form>
        </motion.div>

        {/* SIGNUP CARD */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: !isLogin ? 1 : 0.6, scale: !isLogin ? 1 : 0.95 }}
          className={`bg-white/80 backdrop-blur-xl rounded-3xl p-6 md:p-8 shadow-[0_8px_32px_rgba(23,107,77,0.06)] border border-white/60 transition-all duration-500 ${!isLogin ? 'z-20 ring-1 ring-[var(--color-rw-primary)]/20' : 'cursor-pointer hover:shadow-md hidden md:block'}`}
          onClick={() => isLogin && setIsLogin(false)}
        >
          <h2 className="text-3xl text-[var(--color-rw-dark)] mb-6 text-center font-['Playfair_Display']">Create your account</h2>
          
          <form onSubmit={handleSignup} className="space-y-4 relative">
            {isLogin && <div className="absolute inset-0 z-10 bg-transparent" />}
            
            <div>
              <label className="block text-sm font-medium text-[var(--color-rw-text-sec)] mb-1">Full Name</label>
              <div className="relative">
                <User className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                <input 
                  type="text" 
                  value={signupName}
                  onChange={e => setSignupName(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-white/50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[var(--color-rw-primary)] focus:border-transparent outline-none transition-all"
                  placeholder="John Doe"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-[var(--color-rw-text-sec)] mb-1">Date of Birth</label>
              <div className="relative">
                <Calendar className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                <input 
                  type="date" 
                  value={signupDob}
                  onChange={e => setSignupDob(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-white/50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[var(--color-rw-primary)] focus:border-transparent outline-none transition-all text-gray-600"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-[var(--color-rw-text-sec)] mb-1">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                <input 
                  type="email" 
                  value={signupEmail}
                  onChange={e => setSignupEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-white/50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[var(--color-rw-primary)] focus:border-transparent outline-none transition-all"
                  placeholder="Enter your email"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-[var(--color-rw-text-sec)] mb-1">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                <input 
                  type={showSignupPass ? 'text' : 'password'} 
                  value={signupPassword}
                  onChange={e => setSignupPassword(e.target.value)}
                  className="w-full pl-10 pr-12 py-3 bg-white/50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[var(--color-rw-primary)] focus:border-transparent outline-none transition-all"
                  placeholder="Create password"
                />
                <button type="button" onClick={() => setShowSignupPass(!showSignupPass)} className="absolute right-3 top-3 text-gray-400 hover:text-gray-600">
                  {showSignupPass ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
              {signupPassword && (
                <div className="mt-2 flex items-center justify-between text-xs">
                  <div className="flex space-x-1 w-2/3">
                    <div className={`h-1.5 w-1/3 rounded-full ${passStrength.score >= 1 ? (passStrength.score >= 3 ? 'bg-yellow-400' : 'bg-red-400') : 'bg-gray-200'} ${passStrength.score >= 5 ? 'bg-green-500' : ''}`}></div>
                    <div className={`h-1.5 w-1/3 rounded-full ${passStrength.score >= 3 ? (passStrength.score >= 5 ? 'bg-green-500' : 'bg-yellow-400') : 'bg-gray-200'}`}></div>
                    <div className={`h-1.5 w-1/3 rounded-full ${passStrength.score >= 5 ? 'bg-green-500' : 'bg-gray-200'}`}></div>
                  </div>
                  <span className={`font-medium px-2 py-0.5 rounded ${passStrength.color}`}>{passStrength.label}</span>
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-[var(--color-rw-text-sec)] mb-1">Confirm Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                <input 
                  type={showSignupPass ? 'text' : 'password'} 
                  value={signupConfirm}
                  onChange={e => setSignupConfirm(e.target.value)}
                  className="w-full pl-10 pr-12 py-3 bg-white/50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[var(--color-rw-primary)] focus:border-transparent outline-none transition-all"
                  placeholder="Confirm password"
                />
              </div>
            </div>

            <AnimatePresence>
              {signupError && !isLogin && (
                <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="text-red-500 text-sm bg-red-50 p-3 rounded-lg border border-red-100">
                  {signupError}
                </motion.p>
              )}
            </AnimatePresence>

            <div className="pt-2">
              <Button type="submit" disabled={isSigningUp} className="w-full py-3 flex items-center justify-center space-x-2">
                {isSigningUp ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Creating Account...</span>
                  </>
                ) : (
                  <span>Create Account</span>
                )}
              </Button>
            </div>
            
            <p className="text-center text-sm text-[var(--color-rw-text-sec)] mt-4">
              Already have an account? <button type="button" onClick={() => setIsLogin(true)} className="text-[var(--color-rw-primary)] hover:underline font-medium">Login</button>
            </p>
          </form>
        </motion.div>

        {/* Legal Links Footer */}
        <div className="mt-8 text-center text-xs text-[var(--color-rw-text-sec)]">
          <p className="mb-2 opacity-80">By using RagaWellness, you acknowledge our policies:</p>
          <div className="flex items-center justify-center space-x-3">
            <button
              type="button"
              onClick={() => navigate('/privacy-policy')}
              className="text-[var(--color-rw-primary)] hover:underline font-medium cursor-pointer"
            >
              Privacy Policy
            </button>
            <span className="opacity-40">•</span>
            <button
              type="button"
              onClick={() => navigate('/terms')}
              className="text-[var(--color-rw-primary)] hover:underline font-medium cursor-pointer"
            >
              Terms & Conditions
            </button>
          </div>
        </div>

      </div>
    </PageTransition>
  );
}
