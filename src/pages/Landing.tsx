import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { Music, Brain } from 'lucide-react';
import PageTransition from '../components/layout/PageTransition';
import { Button } from '../components/ui/Button';

export default function Landing() {
  const navigate = useNavigate();

  return (
    <PageTransition className="flex flex-col items-center justify-center relative overflow-hidden px-6 min-h-screen">
      <div className="absolute inset-0 z-0 bg-gradient-to-tr from-[#E8F4FF] via-[#F3FBF6] to-[#FFF9EE]">
        <img 
          src="https://images.unsplash.com/photo-1518241353330-0f7941c2d9b5?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80" 
          alt="Peaceful nature" 
          className="w-full h-full object-cover opacity-10 mix-blend-overlay"
        />
        {/* Soft decorative blur circles */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[var(--color-rw-mint)] rounded-full blur-[120px] opacity-60 mix-blend-multiply" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-[var(--color-rw-peach)] rounded-full blur-[120px] opacity-40 mix-blend-multiply" />
      </div>

      <div className="relative z-10 flex flex-col items-center text-center max-w-3xl mx-auto py-20 mt-12">
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 1, ease: "easeOut" }}
          className="mb-10 flex flex-col items-center"
        >
          {/* Subtle Symbol for Welcome screen */}
          <div className="relative w-28 h-28 mb-8 bg-white/50 backdrop-blur-md rounded-full shadow-[0_8px_32px_rgba(23,107,77,0.08)] border border-white/60 flex items-center justify-center">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
              className="absolute inset-0 border border-dashed border-[var(--color-rw-primary)]/20 rounded-full m-2"
            />
            <div className="relative flex items-center justify-center z-10">
              <Brain className="w-12 h-12 text-[var(--color-rw-primary)] opacity-90 relative z-10" strokeWidth={1.5} />
              <Music className="w-8 h-8 text-[var(--color-rw-gold)] absolute ml-8 mt-6 z-20" strokeWidth={2} />
            </div>
          </div>

          <h2 className="text-[var(--color-rw-secondary)] font-medium tracking-[0.2em] uppercase mb-4 text-sm">
            Music for Mind, Body & Soul
          </h2>
          <h1 className="text-5xl md:text-7xl text-[var(--color-rw-dark)] mb-6 leading-tight font-['Playfair_Display']">
            RagaWellness
          </h1>
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.3 }}
          className="text-xl md:text-2xl text-[var(--color-rw-text-sec)] mb-14 font-light leading-relaxed max-w-2xl"
        >
          The right music can <span className="text-[var(--color-rw-primary)] font-medium">change your mood</span>,{' '}
          <span className="text-[var(--color-rw-secondary)] font-medium">calm your mind</span> and{' '}
          <span className="text-[var(--color-rw-gold)] font-medium">heal your soul</span>.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.6 }}
          className="flex flex-col items-center"
        >
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Button 
              size="lg" 
              onClick={() => navigate('/auth')}
              className="text-lg px-12 py-4 mb-6 shadow-xl shadow-[var(--color-rw-primary)]/20 bg-[var(--color-rw-primary)] hover:bg-[var(--color-rw-dark)] text-white"
            >
              Get Started →
            </Button>
          </motion.div>
          
          <p className="text-[var(--color-rw-text-sec)] text-sm tracking-wide opacity-80">
            Your wellness journey begins here
          </p>

          {/* Legal Footer Links */}
          <div className="mt-12 flex items-center justify-center space-x-4 sm:space-x-6 text-xs text-[var(--color-rw-text-sec)]">
            <button
              onClick={() => navigate('/privacy-policy')}
              className="hover:text-[var(--color-rw-primary)] transition-colors underline-offset-4 hover:underline cursor-pointer font-medium"
            >
              Privacy Policy
            </button>
            <span className="opacity-40">•</span>
            <button
              onClick={() => navigate('/terms')}
              className="hover:text-[var(--color-rw-primary)] transition-colors underline-offset-4 hover:underline cursor-pointer font-medium"
            >
              Terms & Conditions
            </button>
          </div>
        </motion.div>
      </div>
    </PageTransition>
  );
}
