import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Play, Pause, Music, Maximize2, AlertCircle, X } from 'lucide-react';
import { useAudioPlayer } from '../../context/AudioContext';

export default function MiniPlayer() {
  const location = useLocation();
  const navigate = useNavigate();
  const {
    currentRaga,
    sessionId,
    isPlaying,
    currentTime,
    duration,
    isMetadataLoaded,
    togglePlay,
    stopPlayback,
    hasAudioSource,
    isLoading,
  } = useAudioPlayer();

  // Hide on the full player page itself or if no raga loaded, or if no audio is actively loaded/playing
  const isPlayerPage = Boolean(sessionId && location.pathname.startsWith(`/player/${sessionId}`));

  if (!currentRaga || !sessionId || isPlayerPage) {
    return null;
  }

  // Do not show floating mini player on other routes if no audio recording exists and nothing is playing
  if (!hasAudioSource && !isPlaying) {
    return null;
  }

  // Check if player was opened from Explore Carnatic Ragas page
  const isExplorePlayer = Boolean(sessionId && sessionId.startsWith('explore-'));

  const handleClose = (e: React.MouseEvent) => {
    e.stopPropagation();
    // Stop currently playing music, reset playback to 0, close player, and clear active state
    stopPlayback();
  };

  const formatTime = (seconds: number) => {
    if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const progressPercent = hasAudioSource && isMetadataLoaded && duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <AnimatePresence>
      <motion.aside
        aria-label="Audio player dock"
        initial={{ y: 80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 80, opacity: 0 }}
        transition={{ duration: 0.3 }}
        className="fixed bottom-4 left-4 right-4 md:left-auto md:right-6 md:w-96 z-50 bg-white/95 backdrop-blur-xl border border-[var(--color-rw-primary)]/20 shadow-[0_12px_40px_rgba(23,107,77,0.18)] rounded-2xl overflow-hidden"
      >
        {/* Top subtle progress bar */}
        <div className="w-full bg-gray-100 h-1 relative overflow-hidden">
          <div
            className="h-full bg-[var(--color-rw-primary)] transition-all duration-300"
            style={{ width: `${Math.min(100, Math.max(0, progressPercent))}%` }}
          />
        </div>

        <div className="p-3.5 flex items-center justify-between space-x-3">
          {/* Artwork & Info */}
          <div
            onClick={() => {
              if (!isExplorePlayer) {
                navigate(`/player/${sessionId}`);
              }
            }}
            className={`flex items-center space-x-3 min-w-0 text-left flex-1 focus:outline-none ${
              !isExplorePlayer ? 'cursor-pointer group' : 'cursor-default'
            }`}
            title={!isExplorePlayer ? 'Open full player' : undefined}
          >
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#176B4D] to-[#3E8E68] text-white flex items-center justify-center flex-shrink-0 shadow-sm relative overflow-hidden">
              <Music className={`w-5 h-5 ${isPlaying ? 'animate-pulse' : 'opacity-80'}`} />
              {isPlaying && (
                <div className="absolute inset-0 bg-white/10 animate-ping opacity-30 rounded-xl" />
              )}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center space-x-2">
                <p className={`text-sm font-semibold text-[var(--color-rw-dark)] truncate ${!isExplorePlayer ? 'group-hover:text-[var(--color-rw-primary)] transition-colors' : ''}`}>
                  {currentRaga.name}
                </p>
                <span className="text-[10px] font-medium bg-[var(--color-rw-primary)]/10 text-[var(--color-rw-primary)] px-1.5 py-0.5 rounded-full flex-shrink-0">
                  {currentRaga.emotion}
                </span>
              </div>
              <p className="text-xs text-[var(--color-rw-text-sec)] truncate mt-0.5">
                {hasAudioSource ? (
                  isMetadataLoaded && duration > 0 ? (
                    `${formatTime(currentTime)} / ${formatTime(duration)}`
                  ) : (
                    `${formatTime(currentTime)} / --:--`
                  )
                ) : (
                  <span className="text-amber-700 flex items-center space-x-1">
                    <AlertCircle className="w-3 h-3 inline mr-1" />
                    Audio recording pending
                  </span>
                )}
              </p>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center space-x-2 flex-shrink-0">
            <button
              onClick={togglePlay}
              disabled={!hasAudioSource || isLoading}
              className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                !hasAudioSource
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  : 'bg-[var(--color-rw-primary)] text-white hover:bg-[var(--color-rw-dark)] active:scale-95 shadow-sm'
              }`}
              title={hasAudioSource ? (isPlaying ? 'Pause' : 'Play') : 'Audio recording will be available soon'}
              aria-label={isPlaying ? 'Pause music' : 'Play music'}
            >
              {isPlaying ? (
                <Pause className="w-4 h-4 fill-current" />
              ) : (
                <Play className="w-4 h-4 fill-current ml-0.5" />
              )}
            </button>

            {isExplorePlayer ? (
              <button
                onClick={handleClose}
                className="p-2 text-gray-500 hover:text-gray-900 hover:bg-gray-100/80 rounded-lg transition-colors cursor-pointer"
                title="Close player"
                aria-label="Close music player"
              >
                <X className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={() => navigate(`/player/${sessionId}`)}
                className="p-2 text-gray-500 hover:text-[var(--color-rw-primary)] hover:bg-gray-100/70 rounded-lg transition-colors cursor-pointer"
                title="Expand to Full Player"
                aria-label="Expand player"
              >
                <Maximize2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </motion.aside>
    </AnimatePresence>
  );
}
