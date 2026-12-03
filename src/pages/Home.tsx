import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'motion/react';
import { Target, Zap, Smile, Scale, Leaf, Flame, Brain, Music, Heart, AudioLines, Sparkles, Activity } from 'lucide-react';
import PageTransition from '../components/layout/PageTransition';
import { Button } from '../components/ui/Button';
import { storage } from '../utils/storage';

const getEmotionEmoji = (emotion: string) => {
  const map: Record<string, string> = {
    'Focus': '🎯',
    'Energy': '⚡',
    'Happiness': '😊',
    'Emotional Balance': '⚖️',
    'Relaxation': '🌿',
    'Motivation': '🔥',
    'Distracted': '🌪️',
    'Unfocused': '🌫️',
    'Tiredness': '🔋',
    'Laziness': '🛋️',
    'Sad': '🌧️',
    'Unhappy': '🌧️',
    'Upset': '🌩️',
    'Unstable': '🌊',
    'Stressed': '🌋',
    'Anxious': '🌪️',
    'Bored': '🥱',
    'Uninspired': '🌫️',
  };
  return map[emotion] || '✨';
};

export default function Home() {
  const navigate = useNavigate();
  const { scrollY } = useScroll();
  const opacity = useTransform(scrollY, [0, 300], [1, 0]);
  const scale = useTransform(scrollY, [0, 300], [1, 0.9]);
  
  const [recentEmotion, setRecentEmotion] = useState<string | null>(null);

  useEffect(() => {
    const user = storage.getCurrentUser();
    if (user) {
      const sessions = storage.getSessions(user.id);
      if (sessions.length > 0) {
        // Find the most recent session
        const lastSession = sessions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];
        setRecentEmotion(lastSession.matchedEmotion || lastSession.currentEmotion);
      }
    }
  }, []);

  const benefits = [
    { title: 'Calms the Mind', icon: Brain, desc: 'Reduce mental clutter and find inner stillness.', color: 'bg-gradient-to-br from-[#F0FDF4] to-[#DCFCE7]' },
    { title: 'Improves Focus', icon: Target, desc: 'Enhance your concentration and clarity of thought.', color: 'bg-gradient-to-br from-[#FAF5FF] to-[#F3E8FF]' },
    { title: 'Emotional Balance', icon: Scale, desc: 'Restore harmony to your emotional state.', color: 'bg-gradient-to-br from-[#EFF6FF] to-[#DBEAFE]' },
    { title: 'Better Sleep', icon: Leaf, desc: 'Drift into deeper, more restorative rest.', color: 'bg-gradient-to-br from-[#F0FDFA] to-[#CCFBF1]' },
    { title: 'Natural Healing', icon: Heart, desc: 'Support your body\'s innate healing capacity.', color: 'bg-gradient-to-br from-[#FFF1F2] to-[#FFE4E6]' },
    { title: 'Supports Well-being', icon: Music, desc: 'Elevate your overall quality of life.', color: 'bg-gradient-to-br from-[#FFFBEB] to-[#FEF3C7]' },
  ];

  return (
    <PageTransition className="pb-32 pt-24 min-h-screen relative overflow-hidden bg-gradient-to-br from-[#E0F2F1] via-[#F1F8E9] to-[#FFF3E0]">
      
      {/* Premium Background Elements inspired by nature, music, mind */}
      <motion.div 
        animate={{ scale: [1, 1.15, 1], opacity: [0.4, 0.6, 0.4] }}
        transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-[-10%] right-[-5%] w-[800px] h-[800px] bg-gradient-to-b from-[#B2DFDB]/40 to-transparent rounded-full blur-[120px] mix-blend-multiply pointer-events-none"
      />
      <motion.div 
        animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut", delay: 3 }}
        className="absolute bottom-[-20%] left-[-10%] w-[700px] h-[700px] bg-gradient-to-tr from-[#FFF9C4]/50 to-[#C8E6C9]/40 rounded-full blur-[150px] mix-blend-multiply pointer-events-none"
      />
      
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/noise-lines.png')] opacity-[0.03] pointer-events-none z-0"></div>

      {/* HERO */}
      <div 
        className="min-h-[75vh] flex flex-col items-center justify-center relative px-6 z-10"
      >
        <div className="text-center mb-16 max-w-3xl pt-10">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8 }}
            className="inline-block bg-[#00695C]/10 text-[#00695C] px-4 py-1.5 rounded-full text-xs font-semibold tracking-[0.2em] uppercase mb-6 shadow-sm border border-[#00695C]/20"
          >
            Acoustic Healing
          </motion.div>
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-4xl md:text-5xl lg:text-6xl text-[#004D40] mb-6 leading-tight font-['Playfair_Display']"
          >
            Let the rhythm within you find its <span className="text-[#00695C] italic">balance</span>.
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="text-lg text-[#37474F] font-light max-w-xl mx-auto"
          >
            Discover personalized Raga therapies to align your emotional state and restore harmony to your mind and body.
          </motion.p>
        </div>

        {/* Central Visual: Brain + Music Symbol with Surround Emotions */}
        <div className="relative flex items-center justify-center mb-24 mt-12 w-full max-w-3xl h-64 md:h-80 mx-auto">
          {/* Glowing backdrop */}
          <motion.div 
            animate={{ 
              scale: [1, 1.1, 1],
              opacity: [0.3, 0.6, 0.3]
            }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            className="absolute inset-0 bg-gradient-to-r from-[#00695C] to-[#827717] rounded-full blur-3xl opacity-30"
          />
          
          <div className="relative w-56 h-56 md:w-64 md:h-64 bg-white/70 backdrop-blur-2xl rounded-full shadow-[0_12px_40px_rgba(0,105,92,0.15)] border border-white/90 flex items-center justify-center overflow-hidden z-10">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
              className="absolute inset-0 border-[3px] border-dashed border-[#00695C]/15 rounded-full m-4"
            />
            
            <div className="relative flex items-center justify-center z-10">
              <motion.div
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
              >
                <Brain className="w-24 h-24 text-[#00695C] opacity-95 relative z-10 drop-shadow-md" strokeWidth={1.5} />
              </motion.div>
              <motion.div
                animate={{ y: [0, 6, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                className="absolute"
              >
                <Music className="w-16 h-16 text-[#827717] ml-16 mt-14 z-20 drop-shadow-lg" strokeWidth={2} />
              </motion.div>
              <motion.div
                animate={{ scale: [1, 1.15, 1], opacity: [0.2, 0.5, 0.2] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                className="absolute z-0"
              >
                 <AudioLines className="w-32 h-32 text-[#00695C] -ml-4 -mt-4 opacity-50" strokeWidth={1} />
              </motion.div>
            </div>
            
            {/* Floating Sparkles */}
            {[...Array(5)].map((_, i) => (
              <motion.div
                key={i}
                animate={{ 
                  y: [0, -30, 0], 
                  opacity: [0, 1, 0],
                  scale: [0.6, 1.2, 0.6]
                }}
                transition={{ 
                  duration: 3 + i, 
                  repeat: Infinity, 
                  ease: "easeInOut",
                  delay: i * 0.4 
                }}
                className="absolute z-20"
                style={{
                  top: `${15 + i * 15}%`,
                  left: `${15 + i * 20}%`
                }}
              >
                <Sparkles className="w-6 h-6 text-[#F9A825] opacity-80 drop-shadow-sm" strokeWidth={1.5} />
              </motion.div>
            ))}
          </div>

          {/* Emotion Nodes */}
          {[
            { label: 'Focus', icon: '🎯', align: 'left', className: 'left-0 md:left-12 top-[10%]', delay: 0.5 },
            { label: 'Relaxation', icon: '🌿', align: 'left', className: 'left-0 md:left-[-10%] top-[45%]', delay: 0.7 },
            { label: 'Happiness', icon: '😊', align: 'left', className: 'left-4 md:left-16 bottom-[10%]', delay: 0.9 },
            { label: 'Energy', icon: '⚡', align: 'right', className: 'right-0 md:right-12 top-[10%]', delay: 0.6 },
            { label: 'Emotional Balance', display: 'Balance', icon: '⚖️', align: 'right', className: 'right-0 md:right-[-10%] top-[45%]', delay: 0.8 },
            { label: 'Motivation', icon: '🔥', align: 'right', className: 'right-4 md:right-16 bottom-[10%]', delay: 1.0 },
          ].map((item) => {
            const isRecent = recentEmotion === item.label;
            return (
              <motion.div 
                key={item.label}
                initial={{ opacity: 0, x: item.align === 'left' ? -30 : 30 }} 
                animate={{ opacity: 1, x: 0 }} 
                transition={{ delay: item.delay }} 
                className={`absolute ${item.className} flex items-center gap-2 md:gap-3 bg-white/60 backdrop-blur-sm px-3 py-1.5 md:px-4 md:py-2 rounded-full shadow-sm border border-white/50 z-20 ${isRecent ? 'ring-2 ring-[#00695C]/50 bg-white/90' : ''}`}
              >
                {item.align === 'left' ? (
                  <>
                    <span className="text-lg md:text-xl">{item.icon}</span> <span className="text-xs md:text-sm font-medium text-[#37474F]">{item.display || item.label}</span>
                  </>
                ) : (
                  <>
                    <span className="text-xs md:text-sm font-medium text-[#37474F]">{item.display || item.label}</span> <span className="text-lg md:text-xl">{item.icon}</span>
                  </>
                )}
                {isRecent && (
                  <motion.div 
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="absolute -bottom-8 left-1/2 -translate-x-1/2 bg-white rounded-full px-3 py-1.5 shadow-md border border-[#E0F2F1] flex items-center justify-center z-30 min-w-max"
                  >
                    <div className="text-[9px] font-semibold text-[#00695C] uppercase tracking-wider leading-none text-center">
                      Last Listened
                    </div>
                  </motion.div>
                )}
              </motion.div>
            );
          })}

          {/* Fallback Circular Emotion Indicator (If returning user but emotion not in the visual ring) */}
          {recentEmotion && !['Focus', 'Relaxation', 'Happiness', 'Energy', 'Emotional Balance', 'Motivation'].includes(recentEmotion) && (
            <motion.div
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: "spring", bounce: 0.5, delay: 1 }}
              className="absolute left-1/2 -bottom-6 -translate-x-1/2 bg-white rounded-full p-4 shadow-[0_8px_30px_rgba(0,0,0,0.15)] border border-[#E0F2F1] flex flex-col items-center justify-center z-30 min-w-[80px]"
            >
              <div className="text-3xl mb-1">{getEmotionEmoji(recentEmotion)}</div>
              <div className="text-[10px] font-semibold text-[#00695C] uppercase tracking-wider leading-none text-center">
                Last<br/>Listened
              </div>
            </motion.div>
          )}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="z-20 mt-4"
        >
          <Button size="lg" onClick={() => navigate('/assessment')} className="px-14 py-5 shadow-[0_8px_25px_rgba(0,105,92,0.25)] hover:shadow-[0_12px_35px_rgba(0,105,92,0.35)] text-lg rounded-full bg-[#00695C] hover:bg-[#004D40] text-white">
            Begin Assessment →
          </Button>
        </motion.div>
      </div>

      {/* BENEFITS SECTION */}
      <div className="max-w-6xl mx-auto px-6 pt-24 relative z-10">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-4xl text-[var(--color-rw-dark)] mb-4 font-['Playfair_Display']">Why RagaWellness?</h2>
          <p className="text-[var(--color-rw-text-sec)] max-w-2xl mx-auto text-lg font-light">
            Experience the transformative power of ancient Indian classical music, precisely matched to your emotional needs through modern science.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {benefits.map((benefit, i) => (
            <motion.div
              key={benefit.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ delay: i * 0.1 }}
              className={`p-8 rounded-[2rem] ${benefit.color} border border-white/80 shadow-sm hover:shadow-[0_12px_30px_rgba(0,0,0,0.05)] transition-all duration-300 group`}
            >
              <div className="w-14 h-14 bg-white/60 rounded-full flex items-center justify-center mb-6 shadow-sm group-hover:scale-110 transition-transform duration-300">
                <benefit.icon className="w-7 h-7 text-[var(--color-rw-primary)]" />
              </div>
              <h3 className="text-2xl text-[var(--color-rw-dark)] mb-3 font-['Playfair_Display']">{benefit.title}</h3>
              <p className="text-[var(--color-rw-text-sec)] font-light leading-relaxed">{benefit.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </PageTransition>
  );
}
