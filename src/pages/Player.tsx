import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Activity,
  AlertCircle,
  Loader2,
  Info,
  CheckCircle2,
} from 'lucide-react';
import PageTransition from '../components/layout/PageTransition';
import { storage } from '../utils/storage';
import { WellnessSession, Raga } from '../types';
import { ragas } from '../data/ragas';
import { useAudioPlayer } from '../context/AudioContext';

export default function Player() {
  const navigate = useNavigate();
  const { sessionId } = useParams();

  const [session, setSession] = useState<WellnessSession | null>(null);
  const [raga, setRaga] = useState<Raga | null>(null);
  const [skipWarning, setSkipWarning] = useState(false);
  const [skipCount, setSkipCount] = useState(0);

  const {
    currentRaga,
    isPlaying,
    currentTime,
    duration,
    isMetadataLoaded,
    volume,
    isMuted,
    isLoading,
    error,
    hasAudioSource,
    actualListenedSeconds,
    loadRaga,
    play,
    togglePlay,
    seek,
    setVolume,
    toggleMute,
    setOnEndedCallback,
    recordSessionDuration,
    clearError,
    pause,
  } = useAudioPlayer();

  const autoPlayTriggeredRef = React.useRef(false);

  // Load session and sync with AudioPlayer
  useEffect(() => {
    if (!sessionId) {
      navigate('/home');
      return;
    }

    const s = storage.getSession(sessionId);
    if (s && s.raga) {
      setSession(s);
      const matchedRaga = ragas.find((x) => x.name === s.raga) || ragas[0];
      setRaga(matchedRaga);

      // Load raga into persistent player
      loadRaga(matchedRaga, s.id);

      // Cleanly initiate wellness session playback if not already started
      if (!autoPlayTriggeredRef.current && matchedRaga.audioUrl) {
        autoPlayTriggeredRef.current = true;
        play();
      }
    } else {
      navigate('/home');
    }
  }, [sessionId, navigate, loadRaga, play]);

  // Handle actual audio completion (called when real audio ends)
  useEffect(() => {
    const handleAudioEnded = () => {
      if (sessionId) {
        navigate(`/complete/${sessionId}`);
      }
    };

    setOnEndedCallback(handleAudioEnded);

    return () => {
      setOnEndedCallback(null);
    };
  }, [sessionId, navigate, setOnEndedCallback]);

  // Synchronize listened time when leaving this page
  useEffect(() => {
    return () => {
      recordSessionDuration();
      const targetId = sessionId;
      if (targetId) {
        const current = storage.getSession(targetId);
        if (current && current.audioCompletionStatus !== 'natural') {
          storage.updateSession(targetId, {
            audioCompletionStatus: 'early',
          });
        }
      }
    };
  }, [sessionId, recordSessionDuration]);

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!hasAudioSource || !isMetadataLoaded) return;
    const time = Number(e.target.value);
    seek(time);
  };

  const handleFinishSession = () => {
    pause();
    recordSessionDuration();
    const targetId = session?.id || sessionId;
    if (targetId) {
      const current = storage.getSession(targetId);
      const isNatural = current?.audioCompletionStatus === 'natural';
      if (!isNatural) {
        storage.updateSession(targetId, {
          audioCompletionStatus: 'early',
          sessionStatus: 'audio_completed',
        });
      }
      navigate(`/complete/${targetId}`);
    }
  };

  const handleSkip = (direction: 'next' | 'prev') => {
    if (!hasAudioSource) return;

    if (direction === 'prev') {
      seek(0);
      setSkipCount(0);
      return;
    }

    // Skip forward / next
    const targetId = session?.id || sessionId;
    const current = targetId ? storage.getSession(targetId) : null;
    const isNatural = current?.audioCompletionStatus === 'natural';

    if (isNatural) {
      pause();
      recordSessionDuration();
      navigate(`/complete/${targetId}`);
      return;
    }

    if (skipCount === 0) {
      setSkipWarning(true);
      setSkipCount(1);
      setTimeout(() => setSkipWarning(false), 3500);
    } else {
      // User insisted on skipping ahead: record session as ended early and pause
      pause();
      recordSessionDuration();
      if (targetId) {
        storage.updateSession(targetId, {
          audioCompletionStatus: 'early',
          sessionStatus: 'audio_completed',
        });
      }
      navigate(`/complete/${targetId}`);
    }
  };

  const formatTime = (seconds: number) => {
    if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const activeRaga = currentRaga || raga;

  if (!activeRaga) return null;

  // Active audible playback occurs only when playing and not buffering/loading
  const isActivelyPlaying = isPlaying && !isLoading;

  // Determine color palette based on timeOfDay
  const isNight =
    (activeRaga.timeOfDay?.toLowerCase().includes('night') ||
      activeRaga.timeOfDay?.toLowerCase().includes('evening')) ??
    false;

  const bgGradient = isNight
    ? 'from-[#E0F2F1] via-[#B2DFDB] to-[#80CBC4]'
    : 'from-[#FFF8E1] via-[#FFECB3] to-[#FFE082]';

  return (
    <PageTransition
      className={`flex flex-col items-center justify-center min-h-screen bg-gradient-to-br ${bgGradient} text-[#091E16] px-6 relative overflow-hidden`}
    >
      {/* Dynamic Background Visualization */}
      <motion.div
        animate={{
          scale: isActivelyPlaying ? [1, 1.25, 1] : 1,
          opacity: isActivelyPlaying ? [0.4, 0.6, 0.4] : 0.3,
        }}
        transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute top-[-10%] right-[-10%] w-[600px] h-[600px] bg-gradient-to-bl from-[#FFF9C4] to-transparent rounded-full blur-[130px] mix-blend-multiply"
      />
      <motion.div
        animate={{
          scale: isActivelyPlaying ? [1, 1.3, 1] : 1,
          opacity: isActivelyPlaying ? [0.3, 0.5, 0.3] : 0.2,
          rotate: isActivelyPlaying ? [0, 90, 0] : 0,
        }}
        transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
        className="absolute bottom-[-10%] left-[-10%] w-[700px] h-[700px] bg-gradient-to-tr from-[#C8E6C9] to-[#A5D6A7] rounded-full blur-[150px] mix-blend-multiply"
      />

      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/noise-lines.png')] opacity-[0.03] pointer-events-none z-0" />

      <div className="relative z-10 w-full max-w-md flex flex-col items-center mt-8">
        {/* Error Notification Banner if playback fails or autoplay is blocked */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="w-full mb-6 p-4 bg-amber-50/95 border border-amber-200 text-amber-900 rounded-2xl text-sm flex items-start space-x-3 shadow-md backdrop-blur-md"
            >
              <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="font-medium">{error}</p>
              </div>
              <button
                onClick={clearError}
                className="text-amber-600 hover:text-amber-800 font-bold text-xs uppercase px-2 py-1"
              >
                Dismiss
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Audio Pending Notice when raga has no uploaded audioUrl */}
        {!hasAudioSource && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full mb-6 p-4 bg-white/80 border border-[#00695C]/20 rounded-2xl text-center shadow-sm backdrop-blur-md"
          >
            <div className="inline-flex items-center space-x-2 text-[#00695C] font-semibold text-sm mb-1">
              <Info className="w-4 h-4" />
              <span>Audio coming soon</span>
            </div>
            <p className="text-xs text-gray-600">
              The actual individual audio recording for this raga is coming soon. Playback controls are disabled until the audio is available.
            </p>
          </motion.div>
        )}

        {/* Raga Artwork & Audio Visualizer */}
        <div className="relative mb-12">
          {/* Pulsing rings behind artwork only during active audible playback */}
          <AnimatePresence>
            {isActivelyPlaying && (
              <>
                <motion.div
                  initial={{ scale: 1, opacity: 0.5 }}
                  animate={{ scale: 1.5, opacity: 0 }}
                  transition={{ duration: 2, repeat: Infinity, ease: 'easeOut' }}
                  className="absolute inset-0 rounded-full border-2 border-[#00695C]/20"
                />
                <motion.div
                  initial={{ scale: 1, opacity: 0.5 }}
                  animate={{ scale: 1.8, opacity: 0 }}
                  transition={{ duration: 2.5, repeat: Infinity, ease: 'easeOut', delay: 0.5 }}
                  className="absolute inset-0 rounded-full border border-[#00695C]/10"
                />
              </>
            )}
          </AnimatePresence>
          <motion.div
            animate={{ scale: isActivelyPlaying ? 1.05 : 1 }}
            transition={{ duration: 2, ease: 'easeOut' }}
            className="w-64 h-64 md:w-80 md:h-80 rounded-full relative shadow-[0_10px_40px_rgba(0,105,92,0.15)] flex items-center justify-center overflow-hidden border-2 border-white/60 z-10 bg-white/40 backdrop-blur-md"
          >
            {/* Sound wave visualization active only when audio is audible */}
            {isActivelyPlaying ? (
              <div className="absolute inset-0 flex items-center justify-center space-x-1 opacity-60">
                {[...Array(24)].map((_, i) => (
                  <motion.div
                    key={i}
                    animate={{
                      height: ['10%', `${Math.random() * 60 + 20}%`, '10%'],
                    }}
                    transition={{
                      duration: 0.8 + Math.random() * 0.5,
                      repeat: Infinity,
                      ease: 'easeInOut',
                      delay: i * 0.05,
                    }}
                    className="w-1.5 bg-[#00695C]/80 rounded-full"
                  />
                ))}
              </div>
            ) : (
              <Activity className="w-16 h-16 text-[#00695C]/30" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-white/80 via-transparent to-transparent z-10 pointer-events-none" />

            <div className="absolute bottom-6 text-center z-20 px-4 w-full">
              <h2 className="text-3xl font-['Playfair_Display'] mb-1 text-[#091E16] drop-shadow-sm">
                {activeRaga.name}
              </h2>
              <p className="text-xs text-[#00695C] uppercase tracking-[0.2em] font-semibold">
                {activeRaga.emotion}
              </p>
            </div>
          </motion.div>
        </div>

        {/* Info & Status Badge */}
        <div className="text-center mb-8 w-full">
          <p className="text-[#004D40]/70 text-xs font-semibold tracking-widest uppercase mb-2">
            {isLoading ? 'Preparing Audio...' : isPlaying ? 'Now Playing' : hasAudioSource ? 'Paused' : 'Raga Selected'}
          </p>
          <p className="text-[#37474F] font-medium tracking-wide text-lg">{activeRaga.tagline}</p>
        </div>

        {/* Progress Bar & Timing */}
        <div className="w-full mb-8 px-2">
          <input
            type="range"
            min="0"
            max={hasAudioSource && isMetadataLoaded && duration > 0 ? duration : 100}
            value={hasAudioSource && isMetadataLoaded && duration > 0 ? Math.min(currentTime, duration) : 0}
            onChange={handleSeek}
            disabled={!hasAudioSource || !isMetadataLoaded}
            aria-label="Audio progress slider"
            className={`w-full h-1.5 rounded-lg appearance-none transition-colors ${
              hasAudioSource && isMetadataLoaded
                ? 'bg-[#00695C]/15 cursor-pointer accent-[#00695C] hover:accent-[#004D40]'
                : 'bg-gray-200/80 cursor-not-allowed opacity-50'
            }`}
          />
          <div className="flex justify-between mt-2.5 text-xs text-[#004D40] font-semibold tracking-wider">
            <span>{formatTime(currentTime)}</span>
            <span>
              {hasAudioSource ? (
                isMetadataLoaded && duration > 0 ? (
                  formatTime(duration)
                ) : (
                  <span className="inline-flex items-center space-x-1 text-gray-500 font-normal">
                    <Loader2 className="w-3 h-3 animate-spin inline mr-1 text-[#00695C]" />
                    <span>Loading...</span>
                  </span>
                )
              ) : (
                <span className="text-gray-400 font-normal">--:--</span>
              )}
            </span>
          </div>
        </div>

        {/* Playback Controls */}
        <div className="flex items-center justify-center space-x-10 w-full mb-8">
          <button
            onClick={() => handleSkip('prev')}
            disabled={!hasAudioSource}
            className={`transition-all p-2 ${
              hasAudioSource
                ? 'text-[#00695C]/70 hover:text-[#00695C] hover:scale-110 active:scale-95'
                : 'text-gray-300 cursor-not-allowed'
            }`}
            title="Restart track"
            aria-label="Previous or restart"
          >
            <SkipBack className="w-7 h-7" />
          </button>

          <button
            onClick={togglePlay}
            disabled={!hasAudioSource || isLoading}
            className={`w-20 h-20 rounded-full flex items-center justify-center transition-all shadow-[0_8px_32px_rgba(0,105,92,0.3)] ${
              !hasAudioSource
                ? 'bg-gray-200 text-gray-400 cursor-not-allowed shadow-none'
                : 'bg-[#00695C] text-white hover:scale-105 active:scale-95 hover:bg-[#004D40]'
            }`}
            title={
              !hasAudioSource
                ? 'Audio coming soon'
                : isLoading
                ? 'Preparing audio...'
                : isPlaying
                ? 'Pause'
                : 'Play'
            }
            aria-label={
              !hasAudioSource
                ? 'Audio coming soon'
                : isLoading
                ? 'Preparing audio'
                : isPlaying
                ? 'Pause Raga'
                : 'Play Raga'
            }
          >
            {isLoading ? (
              <Loader2 className="w-8 h-8 animate-spin" />
            ) : isPlaying ? (
              <Pause className="w-8 h-8 fill-current" />
            ) : (
              <Play className="w-8 h-8 fill-current ml-1.5" />
            )}
          </button>

          <button
            onClick={() => handleSkip('next')}
            disabled={!hasAudioSource}
            className={`transition-all p-2 ${
              hasAudioSource
                ? 'text-[#00695C]/70 hover:text-[#00695C] hover:scale-110 active:scale-95 cursor-pointer'
                : 'text-gray-300 cursor-not-allowed'
            }`}
            title={hasAudioSource ? 'Next / Complete' : 'Audio coming soon'}
            aria-label="Skip to completion"
          >
            <SkipForward className="w-7 h-7" />
          </button>
        </div>

        {/* Volume & Mute Controls */}
        <div className="flex items-center space-x-4 text-[#00695C]/70 w-full max-w-[240px]">
          <button
            onClick={toggleMute}
            disabled={!hasAudioSource}
            className={`transition-colors ${
              hasAudioSource ? 'hover:text-[#00695C] cursor-pointer' : 'text-gray-300 cursor-not-allowed'
            }`}
            aria-label={isMuted ? 'Unmute' : 'Mute'}
          >
            {isMuted || volume === 0 ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
          </button>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={isMuted ? 0 : volume}
            onChange={(e) => setVolume(Number(e.target.value))}
            disabled={!hasAudioSource}
            className={`w-full h-1 rounded-lg appearance-none transition-colors ${
              hasAudioSource
                ? 'bg-[#00695C]/20 cursor-pointer accent-[#00695C] hover:bg-[#00695C]/30'
                : 'bg-gray-200/80 cursor-not-allowed opacity-50'
            }`}
            aria-label="Volume slider"
          />
        </div>

        {/* Finish Session Button */}
        <div className="w-full flex justify-center mt-7">
          <button
            onClick={handleFinishSession}
            className="w-full max-w-xs py-3.5 px-6 rounded-full bg-white/80 hover:bg-white text-[#00695C] hover:text-[#004D40] border border-[#00695C]/25 hover:border-[#00695C]/50 font-medium text-sm tracking-wide shadow-sm hover:shadow-md active:scale-95 transition-all flex items-center justify-center space-x-2 backdrop-blur-sm cursor-pointer"
            aria-label="Finish Session"
          >
            <CheckCircle2 className="w-4 h-4 text-[#00695C]" />
            <span>Finish Session</span>
          </button>
        </div>

        {/* Skip Warning Dialog */}
        <AnimatePresence>
          {skipWarning && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.9 }}
              className="absolute bottom-6 left-0 right-0 mx-auto w-max max-w-sm text-center bg-white/95 backdrop-blur-md text-[#091E16] px-5 py-3 rounded-full text-xs font-medium border border-white shadow-xl"
            >
              Please complete the current Raga to continue, or press skip again to finish early.
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </PageTransition>
  );
}
