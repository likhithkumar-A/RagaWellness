import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { Star, TrendingUp, TrendingDown, Minus, Smile, Music, Sparkles } from 'lucide-react';
import PageTransition from '../components/layout/PageTransition';
import { Button } from '../components/ui/Button';
import { storage } from '../utils/storage';
import { WellnessSession } from '../types';

export default function Result() {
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

  const moodBefore = session.moodBefore || 0;
  const moodAfter = session.moodAfter || 0;
  const hasValidMoodComparison = Boolean(session.moodBefore && session.moodAfter);
  const moodImprovement = hasValidMoodComparison ? moodAfter - moodBefore : null;

  const musicHelpfulness = session.musicHelpfulness || 0;
  const ragaEffectiveness = session.ragaEffectiveness || 0;
  const overallExperience = session.overallExperience || 0;
  
  // Overall Rating = (Mood + Music + Raga + Experience) / 4
  const calculatedRating = (moodAfter + musicHelpfulness + ragaEffectiveness + overallExperience) / 4;
  const overallScore = session.overallRating !== undefined
    ? session.overallRating.toFixed(1)
    : calculatedRating > 0
    ? calculatedRating.toFixed(1)
    : '0.0';

  const StatCard = ({ label, value, icon: Icon, colorClass }: any) => (
    <div className={`p-6 rounded-[2rem] ${colorClass} border border-white/60 flex flex-col items-center justify-center text-center shadow-sm hover:shadow-md transition-shadow`}>
      <Icon className="w-8 h-8 mb-3 opacity-80" />
      <div className="text-3xl font-['Playfair_Display'] mb-1 font-semibold">{value}</div>
      <div className="text-xs font-semibold uppercase tracking-wider opacity-80">{label}</div>
    </div>
  );

  return (
    <PageTransition className="pt-24 pb-32 px-6 flex flex-col items-center min-h-screen relative overflow-hidden bg-gradient-to-br from-[#E0F2F1] via-[#F1F8E9] to-[#FFF3E0]">
      
      {/* Decorative background elements */}
      <motion.div 
        animate={{ scale: [1, 1.1, 1], opacity: [0.3, 0.5, 0.3] }}
        transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-0 left-[-10%] w-[600px] h-[600px] bg-gradient-to-tr from-[#B2DFDB]/60 to-transparent rounded-full blur-[100px] mix-blend-multiply -z-10" 
      />
      <motion.div 
        animate={{ scale: [1, 1.15, 1], opacity: [0.2, 0.4, 0.2] }}
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut", delay: 2 }}
        className="absolute bottom-[-10%] right-[-10%] w-[700px] h-[700px] bg-gradient-to-bl from-[#FFF9C4]/50 to-[#C8E6C9]/40 rounded-full blur-[120px] mix-blend-multiply -z-10" 
      />
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/noise-lines.png')] opacity-[0.03] pointer-events-none -z-10"></div>

      <div className="text-center mb-12 max-w-2xl relative z-10">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="inline-block bg-[var(--color-rw-primary)]/10 text-[var(--color-rw-primary)] px-5 py-2 rounded-full text-xs font-semibold tracking-[0.2em] uppercase mb-4"
        >
          Session Summary
        </motion.div>
        <h1 className="text-4xl md:text-5xl text-[var(--color-rw-dark)] font-['Playfair_Display'] mb-6">
          Your Wellness Result
        </h1>
        <p className="text-[var(--color-rw-text-sec)] text-xl font-light">
          Thank you for taking time for yourself today. Keep listening, keep breathing, keep shining.
        </p>
      </div>

      <div className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-3 gap-8 relative z-10">
        
        {/* Main Score Card */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="md:col-span-1 bg-gradient-to-br from-[#123D2E] to-[#176B4D] rounded-[2rem] p-10 text-white flex flex-col items-center justify-center text-center shadow-[0_20px_60px_rgba(23,107,77,0.2)] relative overflow-hidden"
        >
          <motion.div 
            animate={{ rotate: 360 }}
            transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
            className="absolute top-[-20%] right-[-20%] p-4 opacity-10"
          >
            <Sparkles className="w-64 h-64" />
          </motion.div>
          <div className="relative z-10">
            <div className="text-sm font-semibold tracking-widest uppercase mb-4 text-[var(--color-rw-gold)]">Overall Score</div>
            <div className="text-7xl font-['Playfair_Display'] mb-6 font-semibold drop-shadow-md">{overallScore}</div>
            <div className="flex justify-center space-x-1.5 mb-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star key={star} className={`w-6 h-6 ${star <= Math.round(Number(overallScore)) ? 'fill-[var(--color-rw-gold)] text-[var(--color-rw-gold)] drop-shadow-[0_2px_10px_rgba(201,154,46,0.5)]' : 'text-white/20'}`} />
              ))}
            </div>
          </div>
        </motion.div>

        {/* Stats */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="md:col-span-2 grid grid-cols-2 gap-6"
        >
          <StatCard label="Mood" value={`${moodAfter}/5`} icon={Smile} colorClass="bg-gradient-to-br from-orange-50 to-orange-100 text-orange-900 border-orange-200" />
          <StatCard label="Music" value={`${musicHelpfulness}/5`} icon={Music} colorClass="bg-gradient-to-br from-purple-50 to-purple-100 text-purple-900 border-purple-200" />
          <StatCard label="Raga" value={`${ragaEffectiveness}/5`} icon={Sparkles} colorClass="bg-gradient-to-br from-teal-50 to-teal-100 text-teal-900 border-teal-200" />
          <StatCard label="Experience" value={`${overallExperience}/5`} icon={Star} colorClass="bg-gradient-to-br from-yellow-50 to-amber-100 text-amber-900 border-yellow-200" />
        </motion.div>

      </div>

      {/* Improvement Card */}
      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.4 }}
        className="mt-10 w-full max-w-5xl bg-white/70 backdrop-blur-md rounded-[2rem] p-10 border border-white/80 shadow-[0_12px_40px_rgba(23,107,77,0.06)] flex flex-col md:flex-row items-center justify-between relative z-10"
      >
        {hasValidMoodComparison && moodImprovement !== null ? (
          <>
            <div className="flex items-center space-x-12 mb-8 md:mb-0">
              <div className="text-center">
                <div className="text-sm font-semibold text-[var(--color-rw-text-sec)] uppercase tracking-wider mb-2">Mood Before</div>
                <div className="text-5xl font-['Playfair_Display'] text-gray-500 font-semibold">{moodBefore}</div>
              </div>
              <div className="text-[var(--color-rw-mint)]/80 text-4xl font-light">→</div>
              <div className="text-center">
                <div className="text-sm font-semibold text-[var(--color-rw-text-sec)] uppercase tracking-wider mb-2">Mood After</div>
                <div className="text-5xl font-['Playfair_Display'] text-[var(--color-rw-primary)] font-semibold">{moodAfter}</div>
              </div>
            </div>

            <div className="flex flex-col items-center md:items-end">
              <div className="text-sm font-semibold text-[var(--color-rw-text-sec)] uppercase tracking-wider mb-2">Improvement</div>
              <div className={`text-5xl font-['Playfair_Display'] font-semibold flex items-center space-x-3 ${moodImprovement > 0 ? 'text-[#228765]' : moodImprovement < 0 ? 'text-red-500' : 'text-gray-600'}`}>
                <span>{moodImprovement > 0 ? `+${moodImprovement}` : moodImprovement}</span>
                {moodImprovement > 0 ? <TrendingUp className="w-10 h-10 opacity-80" /> : moodImprovement < 0 ? <TrendingDown className="w-10 h-10 opacity-80" /> : <Minus className="w-10 h-10 opacity-80" />}
              </div>
            </div>
          </>
        ) : (
          <div className="w-full text-center py-4">
            <div className="text-sm font-semibold text-[var(--color-rw-text-sec)] uppercase tracking-wider mb-2">Mood Tracking</div>
            <div className="text-2xl font-['Playfair_Display'] text-gray-600 font-medium">Mood change unavailable</div>
          </div>
        )}
      </motion.div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.6 }}
        className="mt-14 relative z-10"
      >
        <Button size="lg" onClick={() => navigate(`/session/${sessionId}`)} className="px-16 py-6 text-lg shadow-[0_8px_20px_rgba(23,107,77,0.2)] hover:shadow-[0_12px_24px_rgba(23,107,77,0.3)] transition-all rounded-full">
          View Full Details →
        </Button>
      </motion.div>

    </PageTransition>
  );
}
