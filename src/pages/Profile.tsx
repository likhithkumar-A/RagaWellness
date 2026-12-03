import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  User, 
  Mail, 
  Calendar, 
  Clock, 
  Activity, 
  ArrowLeft, 
  LogOut, 
  RefreshCw, 
  AlertCircle, 
  Loader2, 
  Sparkles, 
  ShieldCheck, 
  Music2 
} from 'lucide-react';
import PageTransition from '../components/layout/PageTransition';
import { Button } from '../components/ui/Button';
import { storage } from '../utils/storage';
import { logoutUser, fetchUserProfile } from '../utils/auth';
import { UserAccount, WellnessSession } from '../types';

export default function Profile() {
  const navigate = useNavigate();
  const [user, setUser] = useState<UserAccount | null>(() => storage.getCurrentUser());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isRetrying, setIsRetrying] = useState(false);
  const [sessions, setSessions] = useState<WellnessSession[]>([]);

  const loadProfile = useCallback(async (isRetry = false) => {
    if (isRetry) {
      setIsRetrying(true);
    } else {
      setLoading(true);
    }
    setError(null);

    const currentUser = storage.getCurrentUser();
    if (!currentUser) {
      setLoading(false);
      setIsRetrying(false);
      navigate('/auth');
      return;
    }

    // Guest users run strictly client-side
    if (currentUser.id === 'guest') {
      setUser(currentUser);
      setSessions(storage.getSessions('guest'));
      setLoading(false);
      setIsRetrying(false);
      return;
    }

    try {
      const result = await fetchUserProfile();

      if (result.success && result.user) {
        setUser(result.user);
        setSessions(storage.getSessions(result.user.id));
        setError(null);
      } else if (result.unauthenticated) {
        // Redirect to login ONLY when the server confirms genuine unauthenticated status
        navigate('/auth');
        return;
      } else {
        // Server or network error: DO NOT redirect to login!
        setError(result.error || 'Unable to refresh profile from the server.');
        if (currentUser) {
          setUser(currentUser);
          setSessions(storage.getSessions(currentUser.id));
        }
      }
    } catch {
      setError('A network error occurred while connecting to the server.');
      if (currentUser) {
        setUser(currentUser);
        setSessions(storage.getSessions(currentUser.id));
      }
    } finally {
      setLoading(false);
      setIsRetrying(false);
    }
  }, [navigate]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleLogout = async () => {
    await logoutUser();
    navigate('/auth');
  };

  const isGuest = user?.id === 'guest';

  // Format date of birth or creation date
  const formatDate = (dateStr?: string) => {
    if (!dateStr) return 'Not available';
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return dateStr;
      return d.toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  // Calculate actual total listening duration from saved sessions
  const totalSeconds = sessions.reduce((acc, s) => acc + (s.listeningDuration || 0), 0);
  const totalSessionsCount = sessions.length;

  const formatListeningTime = (seconds: number) => {
    if (!seconds || seconds <= 0) return '0 mins';
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = Math.round(seconds % 60);
    if (hours > 0) {
      return `${hours} hr${hours > 1 ? 's' : ''} ${minutes} min${minutes !== 1 ? 's' : ''}`;
    }
    if (minutes > 0) {
      return `${minutes} min${minutes !== 1 ? 's' : ''}${remainingSeconds > 0 ? ` ${remainingSeconds}s` : ''}`;
    }
    return `${remainingSeconds}s`;
  };

  // Loading state: do NOT redirect to login while loading!
  if (loading && !user) {
    return (
      <PageTransition className="pt-28 pb-32 px-6 flex flex-col items-center justify-center min-h-screen">
        <div className="bg-white/85 backdrop-blur-xl rounded-3xl p-10 max-w-md w-full shadow-[0_12px_40px_rgba(23,107,77,0.08)] border border-[var(--color-rw-mint)] text-center">
          <Loader2 className="w-12 h-12 text-[var(--color-rw-primary)] animate-spin mx-auto mb-4" />
          <h2 className="text-xl font-['Playfair_Display'] text-[var(--color-rw-dark)] mb-2">Loading User Profile</h2>
          <p className="text-sm text-[var(--color-rw-text-sec)]">Verifying session and loading your wellness account...</p>
        </div>
      </PageTransition>
    );
  }

  return (
    <PageTransition className="pt-28 pb-32 px-4 md:px-6 relative min-h-screen">
      {/* Decorative ambient gradients */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#E8F4FF] via-[#F3FBF6] to-[#FFF9EE] -z-10" />
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[var(--color-rw-mint)] rounded-full blur-[120px] opacity-35 mix-blend-multiply -z-10 pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-[var(--color-rw-yellow)] rounded-full blur-[120px] opacity-25 mix-blend-multiply -z-10 pointer-events-none" />

      <div className="max-w-2xl mx-auto w-full relative z-10">
        
        {/* Navigation Bar */}
        <div className="mb-6 flex items-center justify-between">
          <button
            onClick={() => navigate('/home')}
            className="inline-flex items-center space-x-2 text-sm font-medium text-[var(--color-rw-primary)] bg-white/80 hover:bg-white px-4 py-2 rounded-full border border-[var(--color-rw-mint)] shadow-sm hover:shadow transition-all cursor-pointer backdrop-blur-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </button>
          <span className="text-xs font-semibold tracking-wider uppercase text-[var(--color-rw-text-sec)]">
            Account Details
          </span>
        </div>

        {/* Temporary Error Notice with Retry */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mb-6 bg-amber-50/90 border border-amber-200/80 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm"
            >
              <div className="flex items-start space-x-3">
                <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-amber-900">{error}</p>
                  <p className="text-xs text-amber-700 mt-0.5">Showing locally cached profile details. Click retry to sync with the server.</p>
                </div>
              </div>
              <button
                onClick={() => loadProfile(true)}
                disabled={isRetrying}
                className="inline-flex items-center justify-center space-x-1.5 px-3 py-1.5 text-xs font-semibold text-amber-900 bg-amber-100 hover:bg-amber-200 rounded-lg transition-colors cursor-pointer shrink-0 disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isRetrying ? 'animate-spin' : ''}`} />
                <span>{isRetrying ? 'Retrying...' : 'Retry'}</span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Profile Card */}
        <div className="bg-white/85 backdrop-blur-xl rounded-3xl overflow-hidden shadow-[0_16px_45px_rgba(23,107,77,0.08)] border border-white/80">
          
          {/* Header Banner */}
          <div className="h-36 bg-gradient-to-r from-[var(--color-rw-primary)] via-[#1E825D] to-[var(--color-rw-secondary)] relative flex items-end justify-center">
            <div className="absolute top-4 right-4 flex items-center space-x-1.5 px-3 py-1 bg-white/20 backdrop-blur-md rounded-full text-white text-xs font-medium">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-200" />
              <span>{isGuest ? 'Guest Session' : 'Verified Member'}</span>
            </div>

            <div className="absolute -bottom-12 left-1/2 -translate-x-1/2 w-24 h-24 bg-white rounded-full p-1.5 shadow-[0_8px_25px_rgba(0,0,0,0.12)]">
              <div className="w-full h-full bg-gradient-to-br from-[var(--color-rw-mint)] to-[var(--color-rw-mint-light)] rounded-full flex items-center justify-center text-[var(--color-rw-primary)] border border-[var(--color-rw-primary)]/20">
                <User className="w-10 h-10" />
              </div>
            </div>
          </div>

          {/* User Headline */}
          <div className="pt-16 pb-6 px-6 sm:px-8 text-center border-b border-gray-100/80">
            <h1 className="text-3xl font-['Playfair_Display'] text-[var(--color-rw-dark)] mb-1">
              {user?.fullName || 'Registered User'}
            </h1>
            <p className="text-sm text-[var(--color-rw-text-sec)]">
              {user?.email || 'user@ragawellness.com'}
            </p>
          </div>

          {/* Wellness Summary Stats Cards */}
          <div className="p-6 sm:p-8 bg-gradient-to-b from-[#F9FCFA] to-white border-b border-gray-100">
            <h2 className="text-xs uppercase tracking-wider text-[var(--color-rw-text-sec)] font-semibold mb-4 flex items-center space-x-1.5">
              <Sparkles className="w-4 h-4 text-[var(--color-rw-primary)]" />
              <span>Wellness Engagement</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-white p-4 rounded-2xl border border-[var(--color-rw-mint)]/60 shadow-sm flex items-center space-x-4">
                <div className="w-12 h-12 rounded-xl bg-[var(--color-rw-mint-light)] flex items-center justify-center text-[var(--color-rw-primary)]">
                  <Music2 className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs text-[var(--color-rw-text-sec)] font-medium">Total Sessions</p>
                  <p className="text-2xl font-bold text-[var(--color-rw-dark)]">{totalSessionsCount}</p>
                </div>
              </div>

              <div className="bg-white p-4 rounded-2xl border border-[var(--color-rw-mint)]/60 shadow-sm flex items-center space-x-4">
                <div className="w-12 h-12 rounded-xl bg-amber-50 flex items-center justify-center text-amber-700">
                  <Clock className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs text-[var(--color-rw-text-sec)] font-medium">Total Listening Time</p>
                  <p className="text-2xl font-bold text-[var(--color-rw-dark)]">{formatListeningTime(totalSeconds)}</p>
                </div>
              </div>
            </div>
          </div>

          {/* User Information Details */}
          <div className="p-6 sm:p-8 space-y-4">
            <h2 className="text-xs uppercase tracking-wider text-[var(--color-rw-text-sec)] font-semibold mb-3">
              Account Information
            </h2>

            <div className="divide-y divide-gray-100 border border-gray-100 rounded-2xl overflow-hidden bg-white">
              
              {/* Full Name */}
              <div className="flex items-center justify-between p-4 hover:bg-[#F9FCFA] transition-colors">
                <div className="flex items-center space-x-3.5">
                  <div className="w-9 h-9 rounded-full bg-[var(--color-rw-mint-light)] flex items-center justify-center text-[var(--color-rw-primary)]">
                    <User className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs text-[var(--color-rw-text-sec)]">Full Name</p>
                    <p className="text-sm font-semibold text-[var(--color-rw-dark)]">{user?.fullName || 'Not provided'}</p>
                  </div>
                </div>
              </div>

              {/* Email Address */}
              <div className="flex items-center justify-between p-4 hover:bg-[#F9FCFA] transition-colors">
                <div className="flex items-center space-x-3.5">
                  <div className="w-9 h-9 rounded-full bg-[var(--color-rw-mint-light)] flex items-center justify-center text-[var(--color-rw-primary)]">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs text-[var(--color-rw-text-sec)]">Email Address</p>
                    <p className="text-sm font-semibold text-[var(--color-rw-dark)] break-all">{user?.email}</p>
                  </div>
                </div>
              </div>

              {/* Date of Birth */}
              {!isGuest && (
                <div className="flex items-center justify-between p-4 hover:bg-[#F9FCFA] transition-colors">
                  <div className="flex items-center space-x-3.5">
                    <div className="w-9 h-9 rounded-full bg-[var(--color-rw-mint-light)] flex items-center justify-center text-[var(--color-rw-primary)]">
                      <Calendar className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs text-[var(--color-rw-text-sec)]">Date of Birth</p>
                      <p className="text-sm font-semibold text-[var(--color-rw-dark)]">{formatDate(user?.dateOfBirth)}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Account Type */}
              <div className="flex items-center justify-between p-4 hover:bg-[#F9FCFA] transition-colors">
                <div className="flex items-center space-x-3.5">
                  <div className="w-9 h-9 rounded-full bg-[var(--color-rw-mint-light)] flex items-center justify-center text-[var(--color-rw-primary)]">
                    <Activity className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs text-[var(--color-rw-text-sec)]">Account Type</p>
                    <p className="text-sm font-semibold text-[var(--color-rw-dark)]">
                      {isGuest ? 'Guest User' : 'Standard Registered Member'}
                    </p>
                  </div>
                </div>
                <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${isGuest ? 'bg-gray-100 text-gray-700' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'}`}>
                  {isGuest ? 'Guest' : 'Active'}
                </span>
              </div>

              {/* Account Creation Date, if stored */}
              {user?.createdAt && (
                <div className="flex items-center justify-between p-4 hover:bg-[#F9FCFA] transition-colors">
                  <div className="flex items-center space-x-3.5">
                    <div className="w-9 h-9 rounded-full bg-[var(--color-rw-mint-light)] flex items-center justify-center text-[var(--color-rw-primary)]">
                      <Calendar className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs text-[var(--color-rw-text-sec)]">Member Since</p>
                      <p className="text-sm font-semibold text-[var(--color-rw-dark)]">{formatDate(user.createdAt)}</p>
                    </div>
                  </div>
                </div>
              )}

            </div>

            {/* Actions */}
            <div className="pt-6 space-y-3">
              <Button
                variant="outline"
                className="w-full flex items-center justify-center space-x-2 text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700 transition-colors py-3"
                onClick={handleLogout}
              >
                <LogOut className="w-4 h-4" />
                <span>Log Out</span>
              </Button>
            </div>

          </div>

        </div>

      </div>
    </PageTransition>
  );
}
