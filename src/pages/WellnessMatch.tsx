import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { Brain, Sparkles } from 'lucide-react';
import PageTransition from '../components/layout/PageTransition';
import { Button } from '../components/ui/Button';
import { storage } from '../utils/storage';
import { WellnessSession } from '../types';

export default function WellnessMatch() {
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

  return (
    <PageTransition className="pt-24 pb-32 px-6 flex items-center justify-center min-h-screen bg-gradient-to-br from-[#E0F2F1] via-[#F1F8E9] to-[#FFF3E0] relative overflow-hidden text-[#091E16]">
      {/* Light, Premium Animated Background Elements */}
      
      <motion.div 
        animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
        transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-[-20%] left-[-10%] w-[800px] h-[800px] bg-gradient-to-br from-[#B2DFDB] to-transparent rounded-full blur-[130px] opacity-60 mix-blend-multiply -z-20"
      />
      <motion.div 
        animate={{ scale: [1, 1.3, 1], opacity: [0.2, 0.4, 0.2] }}
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut", delay: 2 }}
        className="absolute bottom-[-10%] right-[-15%] w-[700px] h-[700px] bg-gradient-to-tl from-[#C8E6C9] via-[#81C784] to-transparent rounded-full blur-[140px] opacity-40 mix-blend-multiply -z-20"
      />
      
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/noise-lines.png')] opacity-[0.03] pointer-events-none -z-10"></div>

      <div className="max-w-4xl w-full grid grid-cols-1 md:grid-cols-2 gap-12 items-center relative z-10">
        
        {/* Left: The Match */}
        <div className="flex flex-col items-center text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, type: "spring", bounce: 0.4 }}
            className="relative w-64 h-64 flex flex-col items-center justify-center mb-8"
          >
            <motion.div 
              animate={{ rotate: 360 }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
              className="absolute inset-0 border-2 border-dashed border-[#00695C]/20 rounded-full"
            />
            <motion.div 
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="absolute inset-4 bg-gradient-to-tr from-[#A5D6A7] to-[#FFF59D] rounded-full opacity-30 blur-xl"
            />
            
            <div className="relative z-10 bg-white/60 p-6 rounded-full shadow-[0_10px_40px_rgba(0,105,92,0.1)] backdrop-blur-xl border border-white/80 w-48 h-48 flex flex-col items-center justify-center">
              <Brain className="w-10 h-10 text-[#00695C] mb-2" />
              <div className="text-4xl font-['Playfair_Display'] text-[#091E16] drop-shadow-sm">
                {session.matchPercentage}%
              </div>
              <div className="text-xs text-[#00695C] tracking-widest uppercase mt-1 font-semibold">Match</div>
            </div>
            
            {/* Particles */}
            {[...Array(6)].map((_, i) => (
              <motion.div
                key={i}
                animate={{ 
                  y: [0, -20, 0], 
                  opacity: [0.3, 0.8, 0.3],
                  scale: [1, 1.2, 1] 
                }}
                transition={{ 
                  duration: 3 + Math.random() * 2, 
                  repeat: Infinity, 
                  delay: i * 0.5 
                }}
                className="absolute w-2 h-2 bg-[#F9A825] rounded-full drop-shadow-sm"
                style={{
                  top: `${20 + Math.random() * 60}%`,
                  left: `${10 + Math.random() * 80}%`,
                }}
              />
            ))}
          </motion.div>
          <h2 className="text-sm font-semibold text-[#004D40] tracking-widest uppercase mb-2">Your Wellness Match</h2>
          <h1 className="text-4xl md:text-5xl text-[#091E16] font-['Playfair_Display'] drop-shadow-sm">{session.matchedEmotion}</h1>
        </div>

        {/* Right: Meaning & Actions */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="bg-white/95 p-8 md:p-10 rounded-3xl shadow-[0_12px_40px_rgba(0,0,0,0.2)] border border-[#A5D6A7]/20 relative overflow-hidden backdrop-blur-md"
        >
          <div className="absolute top-0 right-0 p-6 opacity-[0.03]">
            <Sparkles className="w-24 h-24 text-[#00695C]" />
          </div>
          
          <h3 className="text-xl text-[#004D40] mb-4 font-medium flex items-center space-x-2">
            <span>What this means</span>
            <Sparkles className="w-5 h-5 text-[#827717]" />
          </h3>
          
          <p className="text-[#37474F] leading-relaxed mb-8 text-lg font-light">
            Based on your responses, music associated with <span className="text-[#00695C] font-semibold">{session.matchedEmotion}</span> may best support your current state. We have selected specific Indian classical Ragas designed to guide your mind toward this emotional frequency.
          </p>
          <div className="flex flex-col space-y-4">
            <Button size="lg" onClick={() => navigate(`/prepare/${sessionId}`)} className="w-full shadow-lg bg-[#00695C] hover:bg-[#004D40] text-white">
              Continue →
            </Button>
            <Button size="lg" variant="ghost" onClick={() => navigate('/assessment')} className="w-full text-[#00695C] hover:bg-[#00695C]/5">
              Edit Responses
            </Button>
          </div>
        </motion.div>

        {/* Dimension Scores Breakdown */}
        {session.scores && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="md:col-span-2 bg-white/95 p-8 md:p-10 rounded-3xl shadow-[0_12px_40px_rgba(0,0,0,0.1)] border border-[#A5D6A7]/30 backdrop-blur-md"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 pb-4 border-b border-gray-100">
              <div>
                <h3 className="text-xl font-['Playfair_Display'] text-[#004D40] font-semibold flex items-center space-x-2">
                  <span>Emotion Dimension Analysis</span>
                </h3>
                <p className="text-sm text-gray-500 mt-1">
                  Evaluated across all 6 core wellness dimensions based on your responses
                </p>
              </div>
              {session.combinationId && (
                <span className="text-xs font-mono bg-[#00695C]/10 text-[#00695C] px-3.5 py-1.5 rounded-full mt-3 sm:mt-0 self-start sm:self-auto font-medium border border-[#00695C]/15">
                  Combination #{session.combinationId}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                { name: 'Focus', score: session.scores.Focus },
                { name: 'Energy', score: session.scores.Energy },
                { name: 'Happiness', score: session.scores.Happiness },
                { name: 'Emotional Balance', score: session.scores['Emotional Balance'] },
                { name: 'Relaxation', score: session.scores.Relaxation },
                { name: 'Motivation', score: session.scores.Motivation },
              ].map(({ name, score }) => {
                const isWinner = session.matchedEmotion.includes(name);
                return (
                  <div
                    key={name}
                    className={`p-4 rounded-2xl border transition-all ${
                      isWinner
                        ? 'bg-[#00695C]/5 border-[#00695C]/30 shadow-sm ring-1 ring-[#00695C]/20'
                        : 'bg-gray-50/70 border-gray-100'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className={`text-sm font-medium ${isWinner ? 'text-[#004D40] font-semibold' : 'text-gray-700'}`}>
                        {name}
                      </span>
                      <div className="flex items-center space-x-1">
                        <span className={`text-sm font-bold ${isWinner ? 'text-[#00695C]' : 'text-gray-900'}`}>
                          {score}
                        </span>
                        <span className="text-xs text-gray-400">/100</span>
                      </div>
                    </div>
                    <div className="w-full bg-gray-200/70 h-2 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-1000 ${
                          isWinner ? 'bg-[#00695C]' : 'bg-[#81C784]'
                        }`}
                        style={{ width: `${Math.min(100, Math.max(0, score))}%` }}
                      />
                    </div>
                    {isWinner && (
                      <div className="mt-2 flex items-center justify-between text-[11px] font-semibold text-[#00695C]">
                        <span>Recommended Match</span>
                        <span>★ Top Score</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </div>
    </PageTransition>
  );
}
