import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { Music, Brain, Sparkles, AudioLines } from 'lucide-react';

export default function Splash() {
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => {
      navigate('/welcome');
    }, 5000);
    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-[#E8F4FF] via-[#F3FBF6] to-[#FFF9EE] relative overflow-hidden">
      {/* Light, Premium Animated Background Elements */}
      <motion.div 
        animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
        transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-[-20%] right-[-10%] w-[800px] h-[800px] bg-gradient-to-br from-[#B2DFDB] to-transparent rounded-full blur-[130px] opacity-60 mix-blend-multiply"
      />
      <motion.div 
        animate={{ scale: [1, 1.3, 1], opacity: [0.2, 0.4, 0.2] }}
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut", delay: 2 }}
        className="absolute bottom-[-10%] left-[-15%] w-[700px] h-[700px] bg-gradient-to-tr from-[#C8E6C9] via-[#81C784] to-transparent rounded-full blur-[140px] opacity-40 mix-blend-multiply"
      />
      <motion.div 
        animate={{ scale: [1.1, 1, 1.1], opacity: [0.15, 0.3, 0.15] }}
        transition={{ duration: 20, repeat: Infinity, ease: "easeInOut", delay: 5 }}
        className="absolute w-[600px] h-[600px] bg-gradient-to-r from-[#FFF59D] to-transparent rounded-full blur-[150px] opacity-30 -mt-20 mix-blend-multiply"
      />
      
      {/* Subtle Noise Texture for a natural, organic feel */}
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/noise-lines.png')] opacity-[0.03] pointer-events-none z-0"></div>

      {/* Main Content */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.5, ease: "easeOut" }}
        className="relative z-10 flex flex-col items-center"
      >
        <div className="relative flex items-center justify-center mb-12">
          {/* Glowing backdrop */}
          <motion.div 
            animate={{ 
              scale: [1, 1.1, 1],
              opacity: [0.5, 0.8, 0.5]
            }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            className="absolute inset-0 bg-gradient-to-r from-[#A5D6A7] to-[#FFF59D] rounded-full blur-3xl opacity-50"
          />
          
          <div className="relative w-48 h-48 bg-white/60 backdrop-blur-2xl rounded-full shadow-[0_8px_40px_rgba(0,105,92,0.1)] border border-white/80 flex items-center justify-center overflow-hidden">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
              className="absolute inset-0 border-[2px] border-dashed border-[#00695C]/20 rounded-full m-2"
            />
            
            <div className="relative flex items-center justify-center z-10">
              <motion.div
                animate={{ y: [0, -4, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              >
                <Brain className="w-20 h-20 text-[#00695C] opacity-90 relative z-10" strokeWidth={1.5} />
              </motion.div>
              <motion.div
                animate={{ y: [0, 4, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                className="absolute"
              >
                <Music className="w-14 h-14 text-[#827717] ml-14 mt-12 z-20 drop-shadow-sm" strokeWidth={2} />
              </motion.div>
              <motion.div
                animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.6, 0.3] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                className="absolute z-0"
              >
                 <AudioLines className="w-28 h-28 text-[#00695C] -ml-4 -mt-4 opacity-40" strokeWidth={1} />
              </motion.div>
            </div>
            
            {/* Floating Sparkles */}
            {[...Array(5)].map((_, i) => (
              <motion.div
                key={i}
                animate={{ 
                  y: [0, -25, 0], 
                  opacity: [0, 1, 0],
                  scale: [0.5, 1.2, 0.5]
                }}
                transition={{ 
                  duration: 2.5 + i, 
                  repeat: Infinity, 
                  ease: "easeInOut",
                  delay: i * 0.4 
                }}
                className="absolute z-20"
                style={{
                  top: `${20 + i * 15}%`,
                  left: `${20 + i * 20}%`
                }}
              >
                <Sparkles className="w-5 h-5 text-[#F9A825] opacity-70" strokeWidth={1.5} />
              </motion.div>
            ))}
          </div>
        </div>

        <motion.h1 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, delay: 0.5 }}
          className="text-4xl md:text-5xl lg:text-6xl text-[#091E16] mb-5 tracking-wide font-['Playfair_Display']"
        >
          RagaWellness
        </motion.h1>
        
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 1 }}
          className="flex items-center space-x-4 text-gray-600"
        >
          <div className="h-px w-10 bg-gradient-to-r from-transparent to-[#00695C]/30" />
          <p className="text-sm md:text-base font-light tracking-[0.25em] uppercase text-center max-w-md">
            Music for Mind, Body & Soul
          </p>
          <div className="h-px w-10 bg-gradient-to-l from-transparent to-[#00695C]/30" />
        </motion.div>
      </motion.div>
    </div>
  );
}
