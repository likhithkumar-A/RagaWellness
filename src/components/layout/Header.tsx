import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { MoreVertical, Home, Info, HelpCircle, History, LogOut, User, Shield, FileText, BookOpen, BookOpenCheck } from 'lucide-react';
import { storage } from '../../utils/storage';
import { logoutUser } from '../../utils/auth';
import { useAudioPlayer } from '../../context/AudioContext';

export default function Header() {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const currentUser = storage.getCurrentUser();
  const { pause, recordSessionDuration } = useAudioPlayer();

  const isGuest = currentUser?.id === 'guest';

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    setIsOpen(false);
    await logoutUser();
    navigate('/auth');
  };

  const handleNavigate = (path: string) => {
    setIsOpen(false);
    if (location.pathname.startsWith('/player/')) {
      const parts = location.pathname.split('/player/');
      const activeSessionId = parts[1];
      if (activeSessionId) {
        pause();
        recordSessionDuration();
        const s = storage.getSession(activeSessionId);
        if (s && s.audioCompletionStatus !== 'natural') {
          storage.updateSession(activeSessionId, {
            audioCompletionStatus: 'early',
            sessionStatus: 'audio_completed',
          });
          navigate(`/complete/${activeSessionId}`);
          return;
        }
      }
    }
    navigate(path);
  };

  const navItem = (path: string, icon: React.ReactNode, label: string) => (
    <button 
      onClick={() => handleNavigate(path)}
      className={`w-full flex items-center space-x-3 px-4 py-3 text-left hover:bg-[var(--color-rw-mint)] transition-colors rounded-lg ${location.pathname === path ? 'text-[var(--color-rw-primary)] font-medium bg-[var(--color-rw-mint-light)]' : 'text-[var(--color-rw-text-sec)]'}`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );

  if (!currentUser) return null;

  return (
    <header className="fixed top-0 w-full p-6 z-50 flex justify-between items-center pointer-events-none">
      <div className="pointer-events-auto cursor-pointer" onClick={() => handleNavigate('/home')}>
        <h1 className="text-2xl font-['Playfair_Display'] text-[var(--color-rw-dark)]">
          RagaWellness
        </h1>
      </div>

      <div className="relative pointer-events-auto" ref={menuRef}>
        <button 
          onClick={() => setIsOpen(!isOpen)}
          className="p-2 rounded-full bg-white/80 backdrop-blur-md shadow-sm border border-[var(--color-rw-mint)] text-[var(--color-rw-dark)] hover:bg-[var(--color-rw-mint)] transition-colors"
        >
          <MoreVertical className="w-6 h-6" />
        </button>

        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95, transformOrigin: 'top right' }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-[0_10px_40px_rgba(0,0,0,0.1)] border border-[var(--color-rw-mint)] p-2 overflow-hidden"
            >
              {!isGuest && (
                <div className="px-4 py-3 border-b border-gray-100 mb-2">
                  <p className="font-medium text-[var(--color-rw-dark)] truncate">{currentUser.fullName}</p>
                  <p className="text-xs text-[var(--color-rw-text-sec)] truncate">{currentUser.email}</p>
                </div>
              )}
              
              <div className="space-y-1">
                {!isGuest && navItem('/profile', <User className="w-5 h-5" />, 'User Profile')}
                {navItem('/home', <Home className="w-5 h-5" />, 'Home')}
                {navItem('/user-guide', <BookOpenCheck className="w-5 h-5" />, 'Complete User Guide')}
                {navItem('/raga-guide', <BookOpen className="w-5 h-5" />, 'Explore Carnatic Ragas')}
                {navItem('/about', <Info className="w-5 h-5" />, 'About Us')}
                {navItem('/help', <HelpCircle className="w-5 h-5" />, 'Help')}
                {!isGuest && navItem('/history', <History className="w-5 h-5" />, 'History')}
                {navItem('/privacy-policy', <Shield className="w-5 h-5" />, 'Privacy Policy')}
                {navItem('/terms', <FileText className="w-5 h-5" />, 'Terms & Conditions')}
                
                <div className="my-2 border-t border-gray-100" />
                
                <button 
                  onClick={handleLogout}
                  className="w-full flex items-center space-x-3 px-4 py-3 text-left text-red-500 hover:bg-red-50 transition-colors rounded-lg"
                >
                  <LogOut className="w-5 h-5" />
                  <span>{isGuest ? 'Login' : 'Logout'}</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
