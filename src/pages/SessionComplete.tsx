import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { CheckCircle2, RotateCcw, Play, Check, Clock, AlertCircle } from 'lucide-react';
import PageTransition from '../components/layout/PageTransition';
import { Button } from '../components/ui/Button';
import { storage } from '../utils/storage';
import { WellnessSession } from '../types';

export default function SessionComplete() {
  const navigate = useNavigate();
  const { sessionId } = useParams();
  const [session, setSession] = useState<WellnessSession | null>(null);

  useEffect(() => {
    if (sessionId) {
      const s = storage.getSession(sessionId);
      if (s) setSession(s);
      else navigate('/home');
    }
  }, [sessionId, navigate]);

  if (!session) return null;

  const isNatural = session.audioCompletionStatus === 'natural';

  const formatListeningDuration = (seconds?: number | null) => {
    if (seconds === undefined || seconds === null || seconds <= 0) return '0 seconds';
    const m = Math.floor(seconds / 60);
    const s = Math.round(seconds % 60);
    if (m === 0) return `${s} second${s === 1 ? '' : 's'}`;
    return `${m}m ${s.toString().padStart(2, '0')}s`;
  };

  return (
    <PageTransition className="pt-24 pb-32 px-6 flex items-center justify-center min-h-screen relative overflow-hidden bg-gradient-to-br from-[#E0F2F1] via-[#F1F8E9] to-[#FFF3E0]">
      
      {/* Background Ambience */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.5, ease: "easeOut" }}
        className="absolute inset-0 flex items-center justify-center pointer-events-none -z-20"
      >
        <motion.div 
          animate={{ scale: [1, 1.1, 1], opacity: [0.3, 0.5, 0.3] }}
          transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
          className="w-[120vw] h-[120vw] md:w-[60vw] md:h-[60vw] bg-gradient-to-tr from-[#B2DFDB] to-[#FFF9C4]/60 rounded-full blur-[130px] mix-blend-multiply" 
        />
      </motion.div>
      
      <motion.div 
        animate={{ scale: [1, 1.3, 1], opacity: [0.2, 0.4, 0.2] }}
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut", delay: 1 }}
        className="absolute top-10 right-10 w-[500px] h-[500px] bg-gradient-to-bl from-[#C8E6C9] to-[#81C784] rounded-full blur-[140px] opacity-40 pointer-events-none mix-blend-multiply -z-20"
      />
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/noise-lines.png')] opacity-[0.03] pointer-events-none -z-10"></div>

      <div className="relative z-10 max-w-md w-full flex flex-col items-center text-center bg-white/85 p-8 sm:p-12 rounded-[2.5rem] backdrop-blur-xl border border-white/90 shadow-[0_24px_80px_rgba(0,105,92,0.1)]">
        
        {isNatural ? (
          <>
            {/* Natural Audio Completion Design */}
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", bounce: 0.5, delay: 0.2 }}
              className="w-24 h-24 bg-gradient-to-br from-[#00695C] to-[#004D40] rounded-full flex items-center justify-center mb-6 shadow-[0_12px_30px_rgba(0,105,92,0.2)] border-4 border-[#00695C]/10"
            >
              <CheckCircle2 className="w-12 h-12 text-[#FFF59D]" strokeWidth={2.5} />
            </motion.div>

            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="text-3xl md:text-4xl text-[#091E16] font-['Playfair_Display'] mb-3 drop-shadow-sm font-semibold"
            >
              Session Complete
            </motion.h1>
            
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="text-[#37474F] text-lg mb-10 font-light"
            >
              Take a deep breath and notice how you feel.
            </motion.p>
          </>
        ) : (
          <>
            {/* Incomplete Audio Session Design */}
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", bounce: 0.5, delay: 0.2 }}
              className="w-24 h-24 bg-gradient-to-br from-amber-500 to-amber-700 rounded-full flex items-center justify-center mb-6 shadow-[0_12px_30px_rgba(217,119,6,0.2)] border-4 border-amber-500/10"
            >
              <Clock className="w-12 h-12 text-amber-100" strokeWidth={2.3} />
            </motion.div>

            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="text-3xl md:text-4xl text-[#091E16] font-['Playfair_Display'] mb-3 drop-shadow-sm font-semibold"
            >
              Session Incomplete
            </motion.h1>
            
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="text-[#37474F] text-base mb-3 font-medium"
            >
              Your listening session ended before the audio finished.
            </motion.p>

            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.55 }}
              className="text-xs text-gray-500 mb-6 leading-relaxed max-w-sm"
            >
              Even brief moments of mindful listening can bring clarity. Your actual listening time of <span className="font-semibold text-[#00695C]">{formatListeningDuration(session.listeningDuration)}</span> has been saved.
            </motion.p>
          </>
        )}

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="flex flex-col w-full space-y-4"
        >
          <Button 
            onClick={() => navigate(`/player/${sessionId}`)} 
            variant="outline"
            className="w-full flex items-center justify-center space-x-2 py-6 bg-white hover:bg-[#F1F8E9] border-[#00695C]/20 text-[#00695C]"
          >
            <RotateCcw className="w-4 h-4 text-[#827717]" />
            <span className="font-medium">{isNatural ? 'Replay Raga' : 'Resume / Replay Raga'}</span>
          </Button>
          
          <Button 
            onClick={() => navigate(`/recommendation/${sessionId}`)} 
            variant="outline"
            className="w-full flex items-center justify-center space-x-2 py-6 bg-white hover:bg-[#F1F8E9] border-[#00695C]/20 text-[#00695C]"
          >
            <Play className="w-4 h-4 text-[#827717]" />
            <span className="font-medium">Try Another Raga</span>
          </Button>

          <Button 
            onClick={() => navigate(`/feedback/${sessionId}`)} 
            size="lg"
            className="w-full shadow-[0_8px_20px_rgba(0,105,92,0.25)] mt-4 flex items-center justify-center space-x-2 py-6 text-lg tracking-wide hover:shadow-[0_12px_24px_rgba(0,105,92,0.35)] transition-all bg-[#00695C] hover:bg-[#004D40] text-white border-none"
          >
            <Check className="w-5 h-5" />
            <span>{isNatural ? 'Finish Session' : 'Continue to Feedback'}</span>
          </Button>
        </motion.div>
      </div>
    </PageTransition>
  );
}
