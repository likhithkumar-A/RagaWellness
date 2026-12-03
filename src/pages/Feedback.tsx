import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Star } from 'lucide-react';
import PageTransition from '../components/layout/PageTransition';
import { Button } from '../components/ui/Button';
import { storage } from '../utils/storage';
import { WellnessSession } from '../types';

export default function Feedback() {
  const navigate = useNavigate();
  const { sessionId } = useParams();
  const [session, setSession] = useState<WellnessSession | null>(null);

  const [q1, setQ1] = useState(0);
  const [q2, setQ2] = useState(0);
  const [q3, setQ3] = useState(0);
  const [q4, setQ4] = useState(0);
  const [error, setError] = useState('');

  useEffect(() => {
    if (sessionId) {
      const s = storage.getSession(sessionId);
      if (s) setSession(s);
      else navigate('/home');
    }
  }, [sessionId, navigate]);

  const handleSubmit = () => {
    if (!q1 || !q2 || !q3 || !q4) {
      setError('Please complete your feedback before submitting.');
      return;
    }
    setError('');

    if (session) {
      const calculatedOverall = Number(((q1 + q2 + q3 + q4) / 4).toFixed(1));
      const calculatedImprovement = session.moodBefore ? q1 - session.moodBefore : undefined;

      storage.updateSession(session.id, {
        moodAfter: q1,
        musicHelpfulness: q2,
        ragaEffectiveness: q3,
        overallExperience: q4,
        overallRating: calculatedOverall,
        moodImprovement: calculatedImprovement,
        completed: true,
        sessionStatus: 'completed'
      });
      navigate(`/result/${session.id}`);
    }
  };

  const RatingRow = ({ label, value, onChange }: { label: string, value: number, onChange: (v: number) => void }) => (
    <div className="mb-8 p-6 bg-white/50 backdrop-blur-sm rounded-2xl border border-white/60 shadow-sm transition-all hover:bg-white/80">
      <p className="text-[var(--color-rw-dark)] text-lg font-medium mb-4">{label}</p>
      <div className="flex space-x-3">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            onClick={() => onChange(star)}
            className={`transition-all hover:scale-125 focus:outline-none ${star <= value ? 'scale-110' : 'scale-100'}`}
          >
            <Star 
              className={`w-10 h-10 transition-colors duration-300 ${star <= value ? 'fill-[var(--color-rw-gold)] text-[var(--color-rw-gold)] drop-shadow-[0_2px_8px_rgba(201,154,46,0.4)]' : 'text-gray-300 hover:text-gray-400'}`} 
            />
          </button>
        ))}
      </div>
    </div>
  );

  if (!session) return null;

  return (
    <PageTransition className="pt-24 pb-32 px-6 flex items-center justify-center min-h-screen relative overflow-hidden bg-gradient-to-br from-[#E0F2F1] via-[#F1F8E9] to-[#FFF3E0]">
      
      {/* Decorative background elements */}
      <motion.div 
        animate={{ scale: [1, 1.1, 1], opacity: [0.3, 0.5, 0.3] }}
        transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-[-10%] right-[-10%] w-[600px] h-[600px] bg-gradient-to-br from-[#B2DFDB]/60 to-transparent rounded-full blur-[100px] mix-blend-multiply -z-10" 
      />
      <motion.div 
        animate={{ scale: [1, 1.15, 1], opacity: [0.2, 0.4, 0.2] }}
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut", delay: 2 }}
        className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-gradient-to-tr from-[#FFF9C4]/50 to-[#C8E6C9]/40 rounded-full blur-[120px] mix-blend-multiply -z-10" 
      />
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/noise-lines.png')] opacity-[0.03] pointer-events-none -z-10"></div>

      <div className="max-w-2xl w-full bg-white/70 backdrop-blur-xl p-8 md:p-12 rounded-[2rem] shadow-[0_20px_60px_rgba(0,105,92,0.1)] border border-white/80 relative z-10">
        
        <div className="text-center mb-10">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="inline-block bg-[var(--color-rw-primary)]/10 text-[var(--color-rw-primary)] px-4 py-1.5 rounded-full text-xs font-semibold tracking-[0.2em] uppercase mb-4"
          >
            Feedback
          </motion.div>
          <h2 className="text-4xl text-[var(--color-rw-dark)] font-['Playfair_Display']">How was your experience?</h2>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
        >
          <RatingRow 
            label="How would you rate your current mood?" 
            value={q1} onChange={setQ1} 
          />
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <RatingRow 
            label="How helpful was this music for your emotional state?" 
            value={q2} onChange={setQ2} 
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
        >
          <RatingRow 
            label={`How helpful was ${session.raga} for your wellness goal?`} 
            value={q3} onChange={setQ3} 
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          <RatingRow 
            label="Overall, how would you rate your experience?" 
            value={q4} onChange={setQ4} 
          />
        </motion.div>

        <AnimatePresence>
          {error && (
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mb-6 p-4 bg-red-50 text-red-600 rounded-xl text-center border border-red-100 shadow-sm font-medium">
              {error}
            </motion.div>
          )}
        </AnimatePresence>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.5 }}
        >
          <Button size="lg" onClick={handleSubmit} className="w-full text-lg shadow-lg hover:shadow-xl py-6 rounded-2xl">
            Submit Feedback →
          </Button>
        </motion.div>

      </div>
    </PageTransition>
  );
}
