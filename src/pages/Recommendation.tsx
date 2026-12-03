import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { Play, Clock, Music, Sparkles, Loader2 } from 'lucide-react';
import PageTransition from '../components/layout/PageTransition';
import { storage } from '../utils/storage';
import { WellnessSession, Raga } from '../types';
import { ragas } from '../data/ragas';

const getExplanation = (emotion: string | undefined, ragaName: string) => {
  if (!emotion) return '';
  const emotions = emotion.split(',').map((e) => e.trim());
  if (emotions.length > 1) {
    return `${ragaName} combines the restorative properties of ${emotions.join(' and ')} to harmonize your emotional state and revitalize your spirit.`;
  }
  const single = emotions[0];
  switch (single) {
    case 'Focus':
      return `The structured notes of ${ragaName} help anchor a distracted mind, creating mental clarity and sharpening your focus for the tasks ahead.`;
    case 'Energy':
      return `Listening to ${ragaName} stimulates the senses and combats tiredness, gently revitalizing your energy levels naturally.`;
    case 'Happiness':
      return `The uplifting microtones in ${ragaName} stimulate serotonin production, melting away sadness and nurturing a genuine sense of joy.`;
    case 'Emotional Balance':
      return `When feeling upset or unstable, the grounding frequencies of ${ragaName} help restore emotional equilibrium and inner stability.`;
    case 'Relaxation':
      return `The slow, meditative pacing of ${ragaName} is scientifically designed to lower cortisol, easing stress and dissolving anxiety.`;
    case 'Motivation':
      return `The progressive melodic ascent in ${ragaName} helps overcome boredom, inspiring creativity and renewed motivation.`;
    default:
      return `${ragaName} is uniquely attuned to your current emotional state, helping guide your mind toward a place of peace and healing.`;
  }
};

// In-memory cache for audio durations keyed by audioUrl
const audioDurationCache: Record<string, number> = {};
const DURATION_CACHE_STORAGE_KEY = 'ragawellness_audio_durations';

function getCachedDuration(audioUrl: string): number | null {
  if (audioDurationCache[audioUrl] && audioDurationCache[audioUrl] > 0) {
    return audioDurationCache[audioUrl];
  }
  if (typeof window !== 'undefined' && window.sessionStorage) {
    try {
      const stored = sessionStorage.getItem(DURATION_CACHE_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (typeof parsed[audioUrl] === 'number' && parsed[audioUrl] > 0) {
          audioDurationCache[audioUrl] = parsed[audioUrl];
          return parsed[audioUrl];
        }
      }
    } catch {
      // Ignore storage errors
    }
  }
  return null;
}

function setCachedDuration(audioUrl: string, duration: number) {
  if (!Number.isFinite(duration) || duration <= 0) return;
  audioDurationCache[audioUrl] = duration;
  if (typeof window !== 'undefined' && window.sessionStorage) {
    try {
      const stored = sessionStorage.getItem(DURATION_CACHE_STORAGE_KEY);
      const parsed = stored ? JSON.parse(stored) : {};
      parsed[audioUrl] = duration;
      sessionStorage.setItem(DURATION_CACHE_STORAGE_KEY, JSON.stringify(parsed));
    } catch {
      // Ignore storage errors
    }
  }
}

const formatActualDuration = (totalSeconds: number): string => {
  if (!Number.isFinite(totalSeconds) || totalSeconds <= 0) {
    return 'Duration unavailable';
  }
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = Math.floor(totalSeconds % 60);

  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  }
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
};

export default function Recommendation() {
  const navigate = useNavigate();
  const { sessionId } = useParams();
  const [session, setSession] = useState<WellnessSession | null>(null);
  const [recommendedRagas, setRecommendedRagas] = useState<Raga[]>([]);
  const [durations, setDurations] = useState<Record<string, number | 'unavailable'>>({});
  const [startingRagaId, setStartingRagaId] = useState<string | null>(null);

  useEffect(() => {
    if (sessionId) {
      const s = storage.getSession(sessionId);
      if (s) {
        setSession(s);
        // Find ragas matching the recommended emotion(s)
        const targetEmotions = s.matchedEmotion
          ? s.matchedEmotion.split(',').map((e) => e.trim())
          : [];
        const matches = ragas.filter((r) => targetEmotions.includes(r.emotion));
        if (matches.length === 0) {
          const direct = ragas.filter((r) => r.emotion === s.matchedEmotion);
          setRecommendedRagas(direct.length > 0 ? direct : ragas.slice(0, 2));
        } else {
          setRecommendedRagas(matches);
        }
      } else {
        navigate('/home');
      }
    }
  }, [sessionId, navigate]);

  // Dynamically retrieve actual duration for each recommended raga using HTML5 Audio API
  useEffect(() => {
    if (recommendedRagas.length === 0) return;

    const cleanupFns: (() => void)[] = [];

    recommendedRagas.forEach((raga) => {
      const url = raga.audioUrl?.trim();
      if (!url) return;

      // Check cache first to avoid redundant metadata requests
      const cached = getCachedDuration(url);
      if (cached && cached > 0) {
        setDurations((prev) => (prev[url] === cached ? prev : { ...prev, [url]: cached }));
        return;
      }

      let isCancelled = false;
      const audio = new Audio();
      audio.preload = 'metadata';

      const handleLoadedMetadata = () => {
        if (isCancelled) return;
        const dur = audio.duration;
        if (dur && Number.isFinite(dur) && dur > 0) {
          setCachedDuration(url, dur);
          setDurations((prev) => ({ ...prev, [url]: dur }));
        } else {
          setDurations((prev) => ({ ...prev, [url]: 'unavailable' }));
        }
        cleanup();
      };

      const handleError = () => {
        if (isCancelled) return;
        setDurations((prev) => ({ ...prev, [url]: 'unavailable' }));
        cleanup();
      };

      const cleanup = () => {
        isCancelled = true;
        audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
        audio.removeEventListener('error', handleError);
        audio.removeAttribute('src');
        audio.load();
      };

      cleanupFns.push(cleanup);

      audio.addEventListener('loadedmetadata', handleLoadedMetadata);
      audio.addEventListener('error', handleError);

      // Timeout guard: if metadata cannot be retrieved within 8 seconds, mark as unavailable
      const timeoutId = setTimeout(() => {
        if (!isCancelled) {
          setDurations((prev) => {
            if (typeof prev[url] === 'number') return prev;
            return { ...prev, [url]: 'unavailable' };
          });
          cleanup();
        }
      }, 8000);

      cleanupFns.push(() => clearTimeout(timeoutId));

      audio.src = url;
    });

    return () => {
      cleanupFns.forEach((fn) => fn());
    };
  }, [recommendedRagas]);

  const getDurationDisplay = (raga: Raga): string => {
    if (!raga.audioUrl || !raga.audioUrl.trim()) {
      return 'Audio coming soon';
    }
    const cached = getCachedDuration(raga.audioUrl.trim());
    const current = cached ?? durations[raga.audioUrl.trim()];

    if (typeof current === 'number' && Number.isFinite(current) && current > 0) {
      return formatActualDuration(current);
    }
    return 'Duration unavailable';
  };

  const handlePlay = (raga: Raga) => {
    if (session) {
      setStartingRagaId(raga.id);
      storage.updateSession(session.id, { raga: raga.name });
      navigate(`/player/${session.id}`);
    }
  };

  if (!session) return null;

  return (
    <PageTransition className="pt-24 pb-32 px-6 max-w-5xl mx-auto relative min-h-screen bg-gradient-to-br from-[#E0F2F1] via-[#F1F8E9] to-[#FFF3E0]">
      {/* Light premium background elements */}
      <motion.div 
        animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
        transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-[-10%] right-[-10%] w-[800px] h-[800px] bg-gradient-to-br from-[#B2DFDB] to-transparent rounded-full blur-[130px] opacity-60 mix-blend-multiply -z-20"
      />
      <motion.div 
        animate={{ scale: [1, 1.3, 1], opacity: [0.2, 0.4, 0.2] }}
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut", delay: 2 }}
        className="absolute bottom-[-10%] left-[-15%] w-[700px] h-[700px] bg-gradient-to-tr from-[#C8E6C9] via-[#81C784] to-transparent rounded-full blur-[140px] opacity-40 mix-blend-multiply -z-20"
      />
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/noise-lines.png')] opacity-[0.03] pointer-events-none -z-10"></div>
      
      <div className="text-center mb-16 relative z-10">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8 }}
          className="inline-flex items-center space-x-2 bg-white/60 backdrop-blur-md px-6 py-2 rounded-full border border-white/80 shadow-sm mb-6"
        >
          <Sparkles className="w-5 h-5 text-[#827717]" />
          <span className="text-sm font-semibold text-[#00695C] uppercase tracking-wider">Perfect Matches Found</span>
        </motion.div>
        
        <h1 className="text-4xl md:text-5xl text-[#091E16] mb-6 font-['Playfair_Display'] drop-shadow-sm">Your Raga Recommendations</h1>
        <p className="text-xl text-[#37474F] max-w-2xl mx-auto mb-6">
          Based on your assessment, we recommend these Ragas to help with your feeling of <br/>
          <span className="inline-block mt-4 px-6 py-2 bg-[#00695C]/10 border border-[#00695C]/20 text-[#00695C] rounded-full font-semibold shadow-sm">
            {session.matchedEmotion}
          </span>
        </p>
        
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="max-w-2xl mx-auto mt-8 p-6 bg-white/70 backdrop-blur-md rounded-2xl border border-white/80 shadow-sm"
        >
          <p className="text-lg text-[#004D40] font-light italic leading-relaxed">
            "{getExplanation(session.matchedEmotion, "These Ragas")}"
          </p>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 relative z-10">
        {recommendedRagas.map((raga, i) => (
          <motion.div
            key={raga.id}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: i * 0.2 }}
            className="bg-white/80 backdrop-blur-xl rounded-[2.5rem] overflow-hidden shadow-[0_12px_40px_rgba(0,105,92,0.1)] border border-white/90 hover:shadow-[0_16px_50px_rgba(0,105,92,0.15)] hover:border-[#00695C]/30 transition-all duration-300 group flex flex-col"
          >
            {/* Raga Visual Placeholder - More colorful and attractive */}
            <div className="h-64 relative overflow-hidden flex items-center justify-center">
              <div className={`absolute inset-0 opacity-80 ${
                i % 2 === 0 ? 'bg-gradient-to-br from-[#80CBC4] via-[#4DB6AC] to-[#26A69A]' : 'bg-gradient-to-bl from-[#C5E1A5] via-[#AED581] to-[#81C784]'
              }`} />
              <motion.div
                animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.6, 0.3] }}
                transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
                className="absolute inset-0 bg-gradient-to-tr from-[#FFF9C4] to-transparent rounded-full blur-[80px] mix-blend-overlay"
              />
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
                className="absolute inset-0 border-[2px] border-white/40 rounded-full m-8 border-dashed"
              />
              <Music className="w-20 h-20 text-white drop-shadow-md relative z-10" strokeWidth={1.5} />
              
              <div className="absolute top-4 right-4 flex items-center space-x-1.5 bg-white/40 backdrop-blur-md px-4 py-1.5 rounded-full border border-white/60 shadow-sm text-[#091E16]">
                <Clock className="w-4 h-4 text-[#00695C]" />
                <span className="text-sm font-semibold">
                  {getDurationDisplay(raga)}
                </span>
              </div>
            </div>

            <div className="p-8 flex flex-col items-center text-center flex-grow">
              <h2 className="text-3xl font-['Playfair_Display'] text-[#091E16] mb-2 group-hover:text-[#00695C] transition-colors">{raga.name}</h2>
              <p className="text-sm font-bold text-[#00695C] uppercase tracking-[0.15em] mb-8 opacity-90">{raga.tagline}</p>
              
              <div className="mt-auto w-full">
                {raga.audioUrl ? (
                  <button 
                    onClick={() => handlePlay(raga)}
                    disabled={startingRagaId === raga.id}
                    className="w-full flex items-center justify-center space-x-3 bg-[#00695C] text-white px-8 py-4 rounded-full hover:bg-[#004D40] transition-all active:scale-95 shadow-[0_8px_20px_rgba(0,105,92,0.25)] hover:shadow-[0_12px_24px_rgba(0,105,92,0.35)] cursor-pointer disabled:opacity-80"
                  >
                    {startingRagaId === raga.id ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        <span className="text-lg font-medium tracking-wide">Starting Session...</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-5 h-5 fill-current" />
                        <span className="text-lg font-medium tracking-wide">Play Raga</span>
                      </>
                    )}
                  </button>
                ) : (
                  <button 
                    disabled
                    className="w-full flex items-center justify-center space-x-3 bg-gray-100 border border-gray-200 text-gray-400 px-8 py-4 rounded-full cursor-not-allowed shadow-none"
                    title="Audio coming soon"
                  >
                    <Play className="w-5 h-5 fill-current opacity-30" />
                    <span className="text-lg font-medium tracking-wide">Audio coming soon</span>
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </PageTransition>
  );
}
