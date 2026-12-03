import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Leaf, Wind, EyeOff } from 'lucide-react';
import PageTransition from '../components/layout/PageTransition';

const MEDITATION_AUDIO_URL = encodeURI('/audio/om 30 sec.mp3');

export default function Preparation() {
  const navigate = useNavigate();
  const { sessionId } = useParams();
  
  const [phase, setPhase] = useState<'intro' | 'breathe'>('intro');
  const [count, setCount] = useState(5); // 5 seconds for intro

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const isBreathingActiveRef = useRef<boolean>(false);
  const isPlayPendingRef = useRef<boolean>(false);
  const unlockHandlerRef = useRef<(() => void) | null>(null);

  const clearUnlockListeners = useCallback(() => {
    if (unlockHandlerRef.current) {
      window.removeEventListener('pointerdown', unlockHandlerRef.current);
      window.removeEventListener('keydown', unlockHandlerRef.current);
      unlockHandlerRef.current = null;
    }
  }, []);

  const stopMeditationAudio = useCallback((destroy = false) => {
    isBreathingActiveRef.current = false;
    isPlayPendingRef.current = false;
    clearUnlockListeners();

    const audio = audioRef.current;
    if (!audio) return;

    try {
      audio.pause();
      audio.currentTime = 0;
    } catch {
      // Ignore media state errors while stopping
    }

    if (destroy) {
      try {
        audio.removeAttribute('src');
        audio.load();
      } catch {
        // Ignore teardown errors
      }
      audioRef.current = null;
    }
  }, [clearUnlockListeners]);

  const startMeditationAudio = useCallback(() => {
    if (!isBreathingActiveRef.current) return;

    let audio = audioRef.current;
    if (!audio) {
      audio = new Audio(MEDITATION_AUDIO_URL);
      audio.preload = 'auto';
      audio.loop = false;
      audioRef.current = audio;
    }

    // Prevent duplicate or overlapping playback
    if (!audio.paused || isPlayPendingRef.current) {
      return;
    }

    isPlayPendingRef.current = true;
    try {
      audio.currentTime = 0;
    } catch {
      // Ignore if metadata is not yet loaded; playback starts at 0
    }

    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          isPlayPendingRef.current = false;
          clearUnlockListeners();
          if (!isBreathingActiveRef.current) {
            try {
              audio.pause();
              audio.currentTime = 0;
            } catch {
              // Ignore teardown errors
            }
          }
        })
        .catch((err: unknown) => {
          isPlayPendingRef.current = false;
          const errorName = err instanceof Error ? err.name : '';

          if (errorName === 'AbortError') {
            return;
          }

          if (errorName === 'NotAllowedError' && isBreathingActiveRef.current) {
            clearUnlockListeners();
            const handleUserGesture = () => {
              clearUnlockListeners();
              if (isBreathingActiveRef.current) {
                startMeditationAudio();
              }
            };
            unlockHandlerRef.current = handleUserGesture;
            window.addEventListener('pointerdown', handleUserGesture, { once: true });
            window.addEventListener('keydown', handleUserGesture, { once: true });
            return;
          }

          console.error('Meditation audio playback error:', err);
        });
    } else {
      isPlayPendingRef.current = false;
    }
  }, [clearUnlockListeners]);

  // Preload single meditation audio instance on mount and stop immediately on exit/unmount
  useEffect(() => {
    const audio = new Audio(MEDITATION_AUDIO_URL);
    audio.preload = 'auto';
    audio.loop = false;
    audioRef.current = audio;

    const handleAudioError = () => {
      isPlayPendingRef.current = false;
      if (audio.error && audio.getAttribute('src')) {
        console.error('Meditation audio failed to load:', audio.error.message || audio.error.code);
      }
    };

    const handlePageExit = () => {
      stopMeditationAudio();
    };

    audio.addEventListener('error', handleAudioError);
    window.addEventListener('pagehide', handlePageExit);
    window.addEventListener('beforeunload', handlePageExit);

    return () => {
      audio.removeEventListener('error', handleAudioError);
      window.removeEventListener('pagehide', handlePageExit);
      window.removeEventListener('beforeunload', handlePageExit);
      stopMeditationAudio(true);
    };
  }, [stopMeditationAudio]);

  // Play meditation audio exclusively during the 30-second breathing phase
  useEffect(() => {
    if (phase === 'breathe') {
      isBreathingActiveRef.current = true;
      startMeditationAudio();
    } else {
      stopMeditationAudio();
    }

    return () => {
      if (phase === 'breathe') {
        stopMeditationAudio();
      }
    };
  }, [phase, startMeditationAudio, stopMeditationAudio]);

  useEffect(() => {
    let timer: any;
    if (phase === 'intro') {
      timer = setInterval(() => {
        setCount((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
    } else if (phase === 'breathe') {
      timer = setInterval(() => {
        setCount((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [phase]);

  useEffect(() => {
    if (phase === 'intro' && count === 0) {
      setPhase('breathe');
      setCount(30);
    } else if (phase === 'breathe' && count === 0) {
      stopMeditationAudio();
      navigate(`/recommendation/${sessionId}`);
    }
  }, [phase, count, navigate, sessionId, stopMeditationAudio]);

  return (
    <PageTransition className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-[#E0F2F1] via-[#F1F8E9] to-[#FFF3E0] text-[#091E16] relative overflow-hidden">
      
      {/* Light premium background elements */}
      <motion.div
        animate={{ 
          scale: phase === 'breathe' ? [1, 1.2, 1] : 1,
          opacity: phase === 'breathe' ? [0.4, 0.6, 0.4] : 0.3
        }}
        transition={{ 
          duration: 12, 
          repeat: Infinity, 
          ease: "easeInOut" 
        }}
        className="absolute top-[-10%] right-[-10%] w-[600px] h-[600px] bg-gradient-to-bl from-[#B2DFDB] to-transparent rounded-full blur-[120px] mix-blend-multiply"
      />
      
      <motion.div
        animate={{ 
          scale: phase === 'breathe' ? [1, 1.3, 1] : 1,
          opacity: phase === 'breathe' ? [0.3, 0.5, 0.3] : 0.2
        }}
        transition={{ 
          duration: 15, 
          repeat: Infinity, 
          ease: "easeInOut",
          delay: 4
        }}
        className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-gradient-to-tr from-[#C8E6C9] to-[#81C784] rounded-full blur-[130px] mix-blend-multiply"
      />
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/noise-lines.png')] opacity-[0.03] pointer-events-none z-0"></div>

      <div className="relative z-10 flex flex-col items-center text-center px-6 w-full max-w-2xl">
        <AnimatePresence mode="wait">
          {phase === 'intro' ? (
            <motion.div
              key="intro"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20, filter: 'blur(10px)' }}
              transition={{ duration: 0.8 }}
              className="flex flex-col items-center w-full"
            >
              <h1 className="text-3xl md:text-5xl font-['Playfair_Display'] mb-4 text-[#00695C] drop-shadow-sm">
                Get Ready for Your Session
              </h1>
              
              <div className="mb-8 w-20 h-20 rounded-full border-4 border-[#00695C]/20 flex items-center justify-center relative shadow-[0_0_20px_rgba(0,105,92,0.1)] bg-white/40 backdrop-blur-sm">
                <motion.svg className="absolute inset-0 w-full h-full -rotate-90">
                  <motion.circle
                    cx="50%" cy="50%" r="36"
                    fill="none"
                    stroke="#00695C"
                    strokeWidth="4"
                    strokeDasharray="226"
                    initial={{ strokeDashoffset: 0 }}
                    animate={{ strokeDashoffset: 226 }}
                    transition={{ duration: 5, ease: "linear" }}
                  />
                </motion.svg>
                <span className="text-3xl font-['Playfair_Display'] font-medium text-[#091E16]">{count}</span>
              </div>

              <h3 className="text-sm tracking-[0.2em] uppercase text-[#004D40] mb-6 font-semibold">Tips for a better experience</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full mb-10">
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="flex flex-col items-center bg-white/60 p-4 rounded-2xl border border-white/80 shadow-sm backdrop-blur-md">
                  <div className="bg-[#E0F2F1] p-3 rounded-full mb-3"><Leaf className="w-6 h-6 text-[#00695C]" /></div>
                  <span className="text-sm font-medium text-gray-700">Sit comfortably</span>
                </motion.div>
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="flex flex-col items-center bg-white/60 p-4 rounded-2xl border border-white/80 shadow-sm backdrop-blur-md">
                  <div className="bg-[#E0F2F1] p-3 rounded-full mb-3"><EyeOff className="w-6 h-6 text-[#00695C]" /></div>
                  <span className="text-sm font-medium text-gray-700">Close/relax your eyes</span>
                </motion.div>
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }} className="flex flex-col items-center bg-white/60 p-4 rounded-2xl border border-white/80 shadow-sm backdrop-blur-md">
                  <div className="bg-[#E0F2F1] p-3 rounded-full mb-3"><Wind className="w-6 h-6 text-[#00695C]" /></div>
                  <span className="text-sm font-medium text-gray-700">Breathe slowly and deeply</span>
                </motion.div>
              </div>
              
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }} className="mt-4 border-t border-[#00695C]/10 pt-6 w-full">
                <p className="text-xl md:text-2xl font-['Playfair_Display'] italic text-[#004D40]">
                  "A calm mind is the first step to healing."
                </p>
              </motion.div>
            </motion.div>
          ) : ( 
            <motion.div
              key="breathe"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.1 }}
              transition={{ duration: 1.5 }}
              className="flex flex-col items-center justify-center"
            >
              <motion.h2 
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
                className="text-2xl font-medium text-[#00695C] mb-12 tracking-[0.3em] uppercase"
              >
                Find Your Center
              </motion.h2>
              
              <div className="relative w-72 h-72 flex items-center justify-center">
                 <svg width="100%" height="100%" viewBox="0 0 100 100" className="absolute inset-0 drop-shadow-[0_0_15px_rgba(0,105,92,0.2)] -rotate-90">
                  <motion.circle
                    cx="50" cy="50" r="48"
                    fill="none"
                    stroke="url(#gradient)"
                    strokeWidth="2"
                    strokeDasharray="301.59"
                    animate={{ strokeDashoffset: [301.59, 0] }}
                    transition={{ duration: 30, ease: "linear" }}
                    strokeLinecap="round"
                  />
                  <circle cx="50" cy="50" r="48" fill="none" stroke="#00695C" strokeWidth="2" strokeOpacity="0.1" />
                  <defs>
                    <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#00695C" />
                      <stop offset="100%" stopColor="#827717" />
                    </linearGradient>
                  </defs>
                </svg>
                
                {/* Expanding inner breath circle */}
                <motion.div
                  animate={{ scale: [1, 1.4, 1], opacity: [0.3, 0.1, 0.3] }}
                  transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
                  className="absolute inset-4 bg-gradient-to-tr from-[#A5D6A7] to-[#FFF59D] rounded-full blur-md"
                />
                <motion.div 
                  animate={{ scale: [1, 1.05, 1] }}
                  transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
                  className="text-7xl font-light text-[#091E16] font-['Playfair_Display'] relative z-10 drop-shadow-sm"
                >
                  {count}
                </motion.div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </PageTransition>
  );
}
