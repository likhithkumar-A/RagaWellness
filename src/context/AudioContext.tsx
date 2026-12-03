import React, { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import { Raga } from '../types';
import { storage } from '../utils/storage';

export interface AudioContextType {
  currentRaga: Raga | null;
  sessionId: string | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  isMetadataLoaded: boolean;
  volume: number;
  isMuted: boolean;
  isLoading: boolean;
  error: string | null;
  hasAudioSource: boolean;
  actualListenedSeconds: number;
  loadRaga: (raga: Raga, sessionId: string) => void;
  play: () => Promise<boolean>;
  pause: () => void;
  togglePlay: () => Promise<boolean>;
  seek: (time: number) => void;
  setVolume: (vol: number) => void;
  toggleMute: () => void;
  setOnEndedCallback: (cb: (() => void) | null) => void;
  recordSessionDuration: () => void;
  clearError: () => void;
  stopPlayback: () => void;
}

const AudioContext = createContext<AudioContextType | null>(null);

export function AudioPlayerProvider({ children }: { children: React.ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const [currentRaga, setCurrentRaga] = useState<Raga | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);
  const [isMetadataLoaded, setIsMetadataLoaded] = useState<boolean>(false);
  const [volume, setVolumeState] = useState<number>(1);
  const [isMuted, setIsMutedState] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [actualListenedSeconds, setActualListenedSeconds] = useState<number>(0);

  // Mutable refs to prevent stale closures in event listeners and immediate load->play transitions
  const currentRagaRef = useRef<Raga | null>(null);
  currentRagaRef.current = currentRaga;

  const sessionIdRef = useRef<string | null>(null);
  sessionIdRef.current = sessionId;

  const hasAudioSourceRef = useRef<boolean>(false);

  const actualListenedSecondsRef = useRef<number>(0);
  actualListenedSecondsRef.current = actualListenedSeconds;

  const durationRef = useRef<number>(0);
  durationRef.current = duration;

  // Active playback timestamp (null when paused, seeking, or stopped)
  const playbackStartTimeRef = useRef<number | null>(null);
  const onEndedCallbackRef = useRef<(() => void) | null>(null);

  // Audio promise and concurrency tracking
  const playPromiseRef = useRef<Promise<void> | null>(null);
  const isPlayPendingRef = useRef<boolean>(false);
  const loadGenerationRef = useRef<number>(0);

  // Manual seeking detection for accurate natural completion tracking
  const hasManuallySeekedRef = useRef<boolean>(false);
  const isInternalResetRef = useRef<boolean>(false);

  // Helper to ensure audio has loaded sufficient data for audible playback (readyState >= 3)
  const waitForAudioReady = (audio: HTMLAudioElement, timeoutMs = 8000): Promise<boolean> => {
    if (audio.readyState >= 3) {
      return Promise.resolve(true);
    }
    return new Promise((resolve) => {
      let settled = false;
      const finish = (result: boolean) => {
        if (!settled) {
          settled = true;
          audio.removeEventListener('canplay', onReady);
          audio.removeEventListener('canplaythrough', onReady);
          audio.removeEventListener('error', onError);
          clearTimeout(timer);
          resolve(result);
        }
      };
      const onReady = () => finish(true);
      const onError = () => finish(false);
      const timer = setTimeout(() => finish(true), timeoutMs);

      audio.addEventListener('canplay', onReady, { once: true });
      audio.addEventListener('canplaythrough', onReady, { once: true });
      audio.addEventListener('error', onError, { once: true });
    });
  };

  // Flush any elapsed playback time since playbackStartTimeRef
  const flushActivePlayback = useCallback(() => {
    if (playbackStartTimeRef.current !== null) {
      const now = performance.now();
      const deltaSeconds = (now - playbackStartTimeRef.current) / 1000;
      if (deltaSeconds > 0) {
        actualListenedSecondsRef.current += deltaSeconds;
        setActualListenedSeconds(actualListenedSecondsRef.current);
      }
      playbackStartTimeRef.current = null;
    }
  }, []);

  // Record session duration to storage using ONLY accumulated actual listening time
  const recordSessionDuration = useCallback(() => {
    flushActivePlayback();
    const activeSessionId = sessionIdRef.current;
    if (activeSessionId) {
      const listened = Math.max(0, Math.round(actualListenedSecondsRef.current));
      storage.updateSession(activeSessionId, {
        listeningDuration: listened,
      });
    }
  }, [flushActivePlayback]);

  // Initialize single persistent Audio element and listeners ONCE
  useEffect(() => {
    if (!audioRef.current) {
      const audio = new Audio();
      audio.preload = 'metadata';
      audioRef.current = audio;
    }

    const audio = audioRef.current;

    const handlePlaying = () => {
      if (audio && !audio.seeking) {
        isInternalResetRef.current = false;
      }
      setIsPlaying(true);
      setIsLoading(false);
      setError(null);
      // Start tracking playback time from this moment
      playbackStartTimeRef.current = performance.now();
    };

    const handlePause = () => {
      flushActivePlayback();
      setIsPlaying(false);
      setIsLoading(false);
      recordSessionDuration();
    };

    const handleWaiting = () => {
      flushActivePlayback();
      setIsLoading(true);
    };

    const handleStalled = () => {
      if (audio && !audio.paused) {
        flushActivePlayback();
        setIsLoading(true);
      }
    };

    const handleCanPlay = () => {
      if (audio && !audio.seeking) {
        isInternalResetRef.current = false;
      }
      if (audio && Number.isFinite(audio.duration) && audio.duration > 0) {
        setDuration(audio.duration);
        durationRef.current = audio.duration;
        setIsMetadataLoaded(true);
      }
      // If paused and not actively trying to play, we are no longer loading
      if (audio && audio.paused && !isPlayPendingRef.current) {
        setIsLoading(false);
      }
    };

    const handleSeeking = () => {
      // User is seeking: flush any time before the seek and stop counting
      flushActivePlayback();
      if (!isInternalResetRef.current) {
        hasManuallySeekedRef.current = true;
      }
    };

    const handleSeeked = () => {
      if (isInternalResetRef.current) {
        isInternalResetRef.current = false;
      } else {
        hasManuallySeekedRef.current = true;
      }
      if (audio && !audio.paused) {
        playbackStartTimeRef.current = performance.now();
      }
    };

    const handleTimeUpdate = () => {
      if (!audio) return;
      const curr = audio.currentTime;
      setCurrentTime(curr);

      // Accumulate active listening time continuously while playing
      if (!audio.paused && !audio.seeking) {
        const now = performance.now();
        if (playbackStartTimeRef.current !== null) {
          const deltaSeconds = (now - playbackStartTimeRef.current) / 1000;
          if (deltaSeconds > 0) {
            actualListenedSecondsRef.current += deltaSeconds;
            setActualListenedSeconds(actualListenedSecondsRef.current);
          }
        }
        playbackStartTimeRef.current = now;
      }

      // Sync duration if not yet captured
      if (Number.isFinite(audio.duration) && audio.duration > 0 && (!durationRef.current || durationRef.current <= 0)) {
        setDuration(audio.duration);
        durationRef.current = audio.duration;
        setIsMetadataLoaded(true);
      }
    };

    const handleLoadedMetadata = () => {
      if (audio && !audio.seeking) {
        isInternalResetRef.current = false;
      }
      if (audio && Number.isFinite(audio.duration) && audio.duration > 0) {
        setDuration(audio.duration);
        durationRef.current = audio.duration;
        setIsMetadataLoaded(true);
      }
    };

    const handleDurationChange = () => {
      if (audio && Number.isFinite(audio.duration) && audio.duration > 0) {
        setDuration(audio.duration);
        durationRef.current = audio.duration;
        setIsMetadataLoaded(true);
      }
    };

    const handleError = () => {
      setIsLoading(false);
      setIsPlaying(false);
      flushActivePlayback();
      if (audio.error) {
        if (audio.src && audio.src !== window.location.href) {
          setError('Audio recording failed to load. Please verify your connection or audio source.');
        }
      }
    };

    const handleEnded = () => {
      flushActivePlayback();
      setIsPlaying(false);
      setIsLoading(false);

      const activeSessionId = sessionIdRef.current;
      const finalDuration = Math.max(0, Math.round(actualListenedSecondsRef.current));
      const isNaturallyCompleted = !hasManuallySeekedRef.current;

      if (activeSessionId) {
        storage.updateSession(activeSessionId, {
          listeningDuration: finalDuration,
          audioCompletionStatus: isNaturallyCompleted ? 'natural' : 'early',
          sessionStatus: 'audio_completed',
        });
      }

      if (onEndedCallbackRef.current) {
        onEndedCallbackRef.current();
      }
    };

    audio.addEventListener('playing', handlePlaying);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('waiting', handleWaiting);
    audio.addEventListener('stalled', handleStalled);
    audio.addEventListener('canplay', handleCanPlay);
    audio.addEventListener('seeking', handleSeeking);
    audio.addEventListener('seeked', handleSeeked);
    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('durationchange', handleDurationChange);
    audio.addEventListener('error', handleError);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.removeEventListener('playing', handlePlaying);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('waiting', handleWaiting);
      audio.removeEventListener('stalled', handleStalled);
      audio.removeEventListener('canplay', handleCanPlay);
      audio.removeEventListener('seeking', handleSeeking);
      audio.removeEventListener('seeked', handleSeeked);
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('durationchange', handleDurationChange);
      audio.removeEventListener('error', handleError);
      audio.removeEventListener('ended', handleEnded);
      audio.pause();
    };
  }, [flushActivePlayback, recordSessionDuration]);

  // Window visibility and beforeunload event listeners to guarantee save
  useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') {
        recordSessionDuration();
      }
    };
    const handleUnload = () => {
      recordSessionDuration();
    };
    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('beforeunload', handleUnload);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('beforeunload', handleUnload);
    };
  }, [recordSessionDuration]);

  // Load a raga and session
  const loadRaga = useCallback((raga: Raga, newSessionId: string) => {
    const audio = audioRef.current;
    // If already loaded with this exact raga in this session and without error, keep playing without disruption
    if (
      currentRagaRef.current?.id === raga.id &&
      sessionIdRef.current === newSessionId &&
      audio?.getAttribute('src') &&
      !audio.error
    ) {
      return;
    }

    loadGenerationRef.current += 1;

    if (audio) {
      try {
        audio.pause();
      } catch (e) {
        // Safe catch
      }
    }
    flushActivePlayback();

    // Check if session has previous listeningDuration to accumulate across visits
    const existingSession = storage.getSession(newSessionId);
    const initialListened = (existingSession && Number.isFinite(existingSession.listeningDuration) && existingSession.listeningDuration > 0)
      ? existingSession.listeningDuration
      : 0;

    const rawUrl = raga.audioUrl?.trim() || '';
    const hasSource = rawUrl.length > 0;

    currentRagaRef.current = raga;
    sessionIdRef.current = newSessionId;
    hasAudioSourceRef.current = hasSource;

    setCurrentRaga(raga);
    setSessionId(newSessionId);
    setIsPlaying(false);
    setError(null);
    setCurrentTime(0);
    setDuration(0);
    setIsMetadataLoaded(false);
    setActualListenedSeconds(initialListened);
    actualListenedSecondsRef.current = initialListened;
    durationRef.current = 0;
    playbackStartTimeRef.current = null;
    isPlayPendingRef.current = false;
    playPromiseRef.current = null;
    hasManuallySeekedRef.current = false;

    if (hasSource) {
      if (audio) {
        isInternalResetRef.current = true;
        setIsLoading(true);
        audio.preload = 'auto';
        let encodedUrl = rawUrl;
        try {
          encodedUrl = encodeURI(decodeURI(rawUrl));
        } catch {
          encodedUrl = encodeURI(rawUrl);
        }
        audio.src = encodedUrl;
        audio.currentTime = 0;
        audio.load();
      }
    } else {
      isInternalResetRef.current = false;
      if (audio) {
        audio.removeAttribute('src');
        audio.load();
      }
      setIsLoading(false);
    }
  }, [flushActivePlayback]);

  const hasAudioSource = Boolean(currentRaga?.audioUrl && currentRaga.audioUrl.trim().length > 0);

  // Play audio - waits for sufficient data buffering before audible playback begins
  const play = useCallback(async (): Promise<boolean> => {
    const audio = audioRef.current;
    if (!hasAudioSourceRef.current || !audio || !audio.getAttribute('src')) {
      setError('Audio recording will be available soon.');
      return false;
    }

    const generation = loadGenerationRef.current;

    // If already actively playing with audio frames buffered, return true immediately
    if (!audio.paused && audio.readyState >= 3 && isPlaying) {
      return true;
    }

    // Avoid competing or duplicate play requests
    if (isPlayPendingRef.current) {
      if (playPromiseRef.current) {
        try {
          await playPromiseRef.current;
          return generation === loadGenerationRef.current && !audio.paused;
        } catch {
          return false;
        }
      }
      return false;
    }

    isPlayPendingRef.current = true;
    setIsLoading(true);
    setError(null);

    try {
      if (audio.ended) {
        isInternalResetRef.current = true;
        hasManuallySeekedRef.current = false;
        audio.currentTime = 0;
        setCurrentTime(0);
      }

      // Ensure audio has buffered enough data before playing to guarantee immediate audible sound
      if (audio.readyState < 3) {
        const isReady = await waitForAudioReady(audio);
        if (generation !== loadGenerationRef.current) {
          return false;
        }
        if (!isReady || audio.error) {
          setIsLoading(false);
          setIsPlaying(false);
          setError('Audio recording failed to load. Please verify your connection or audio source.');
          return false;
        }
      }

      if (generation !== loadGenerationRef.current) {
        return false;
      }

      const promise = audio.play();
      playPromiseRef.current = promise;
      await promise;

      if (generation !== loadGenerationRef.current) {
        return false;
      }

      // Ensure synchronized state after audio.play() resolves
      if (!audio.paused) {
        if (audio.readyState >= 3) {
          setIsPlaying(true);
          setIsLoading(false);
          if (playbackStartTimeRef.current === null) {
            playbackStartTimeRef.current = performance.now();
          }
        } else {
          // Play request accepted; wait for browser 'playing' event before showing playing state
          setIsLoading(true);
        }
        return true;
      } else {
        setIsPlaying(false);
        setIsLoading(false);
        return false;
      }
    } catch (err: any) {
      if (generation !== loadGenerationRef.current) {
        return false;
      }
      setIsLoading(false);
      setIsPlaying(false);
      flushActivePlayback();

      if (err.name === 'AbortError') {
        // Discard AbortError quietly as it occurs when play was cleanly interrupted by pause/seek
        return false;
      } else if (err.name === 'NotAllowedError') {
        setError('Playback was restricted by your browser. Please tap Play to begin.');
      } else if (err.name === 'NotSupportedError') {
        setError('Audio format not supported by your browser.');
      } else {
        setError(err.message || 'Unable to play audio recording.');
      }
      return false;
    } finally {
      if (generation === loadGenerationRef.current) {
        isPlayPendingRef.current = false;
        playPromiseRef.current = null;
      }
    }
  }, [isPlaying, flushActivePlayback]);

  // Pause audio smoothly without track resetting or unnecessary reloads
  const pause = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const executePause = () => {
      try {
        audio.pause();
      } catch (e) {
        // Safe catch
      }
      flushActivePlayback();
      setIsPlaying(false);
      setIsLoading(false);
      recordSessionDuration();
    };

    if (playPromiseRef.current) {
      playPromiseRef.current
        .then(() => executePause())
        .catch(() => executePause());
    } else {
      executePause();
    }
  }, [flushActivePlayback, recordSessionDuration]);

  // Toggle play/pause
  const togglePlay = useCallback(async (): Promise<boolean> => {
    if (isPlaying) {
      pause();
      return false;
    } else {
      return await play();
    }
  }, [isPlaying, play, pause]);

  // Seek position smoothly without counting seek jump as listened time
  const seek = useCallback((time: number) => {
    const audio = audioRef.current;
    if (!hasAudioSourceRef.current || !audio) return;
    if (Number.isFinite(time)) {
      flushActivePlayback();
      const currentDuration = durationRef.current || audio.duration || 0;
      const bounded = currentDuration > 0 ? Math.max(0, Math.min(time, currentDuration)) : Math.max(0, time);
      isInternalResetRef.current = false;
      if (Math.abs(bounded - audio.currentTime) > 0.01) {
        hasManuallySeekedRef.current = true;
      }
      try {
        audio.currentTime = bounded;
        setCurrentTime(bounded);
      } catch (e) {
        // Safe catch
      }
      if (!audio.paused) {
        playbackStartTimeRef.current = performance.now();
      }
    }
  }, [flushActivePlayback]);

  // Volume
  const setVolume = useCallback((vol: number) => {
    const audio = audioRef.current;
    const bounded = Math.max(0, Math.min(1, vol));
    setVolumeState(bounded);
    if (audio) {
      audio.volume = bounded;
      if (bounded > 0 && audio.muted) {
        audio.muted = false;
        setIsMutedState(false);
      }
    }
  }, []);

  // Mute
  const toggleMute = useCallback(() => {
    const audio = audioRef.current;
    if (audio) {
      const nextMuted = !audio.muted;
      audio.muted = nextMuted;
      setIsMutedState(nextMuted);
    }
  }, []);

  const setOnEndedCallback = useCallback((cb: (() => void) | null) => {
    onEndedCallbackRef.current = cb;
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // Stop playback, reset audio to start, and clear active player state
  const stopPlayback = useCallback(() => {
    const audio = audioRef.current;
    loadGenerationRef.current += 1;
    hasManuallySeekedRef.current = false;
    isInternalResetRef.current = true;
    currentRagaRef.current = null;
    sessionIdRef.current = null;
    hasAudioSourceRef.current = false;
    isPlayPendingRef.current = false;
    playPromiseRef.current = null;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
      audio.removeAttribute('src');
      audio.load();
    }
    isInternalResetRef.current = false;
    playbackStartTimeRef.current = null;
    setIsPlaying(false);
    setIsLoading(false);
    setCurrentRaga(null);
    setSessionId(null);
    setCurrentTime(0);
    setDuration(0);
    setIsMetadataLoaded(false);
    setActualListenedSeconds(0);
    actualListenedSecondsRef.current = 0;
    durationRef.current = 0;
    setError(null);
  }, []);

  // Media Session API Metadata
  useEffect(() => {
    if (!('mediaSession' in navigator)) return;

    if (!currentRaga) {
      navigator.mediaSession.metadata = null;
      return;
    }

    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: currentRaga.name,
        artist: 'RagaWellness',
        album: `${currentRaga.emotion} • ${currentRaga.timeOfDay || 'Indian Classical'} Raga`,
        artwork: currentRaga.image ? [
          { src: currentRaga.image, sizes: '512x512', type: 'image/png' },
        ] : [
          { src: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=512&auto=format&fit=crop&q=80', sizes: '512x512', type: 'image/jpeg' },
        ],
      });
    } catch (e) {
      console.warn('MediaSession metadata assignment failed or not permitted', e);
    }
  }, [currentRaga]);

  // Media Session Action Handlers - stable registration without per-second re-attachment
  useEffect(() => {
    if (!('mediaSession' in navigator)) return;

    const actionHandlers: [MediaSessionAction, MediaSessionActionHandler | null][] = [
      ['play', () => { play(); }],
      ['pause', () => { pause(); }],
      ['stop', () => { pause(); seek(0); }],
      ['seekto', (details) => {
        if (details.seekTime !== undefined) {
          seek(details.seekTime);
        }
      }],
      ['seekbackward', (details) => {
        const offset = details.seekOffset || 10;
        const curr = audioRef.current?.currentTime || 0;
        seek(Math.max(0, curr - offset));
      }],
      ['seekforward', (details) => {
        const offset = details.seekOffset || 10;
        const curr = audioRef.current?.currentTime || 0;
        const dur = audioRef.current?.duration || durationRef.current || 0;
        seek(dur > 0 ? Math.min(dur, curr + offset) : curr + offset);
      }],
    ];

    for (const [action, handler] of actionHandlers) {
      try {
        navigator.mediaSession.setActionHandler(action, handler);
      } catch (e) {
        // Unsupported on some platforms
      }
    }

    return () => {
      for (const [action] of actionHandlers) {
        try {
          navigator.mediaSession.setActionHandler(action, null);
        } catch (e) {}
      }
    };
  }, [play, pause, seek]);

  // Media Session Playback State
  useEffect(() => {
    if (!('mediaSession' in navigator)) return;
    try {
      navigator.mediaSession.playbackState = isPlaying ? 'playing' : 'paused';
    } catch (e) {}
  }, [isPlaying]);

  // Media Session Position State (throttled when duration is finite and active)
  useEffect(() => {
    if (!('mediaSession' in navigator) || !('setPositionState' in navigator.mediaSession)) return;
    const audio = audioRef.current;
    if (audio && Number.isFinite(audio.duration) && audio.duration > 0 && Number.isFinite(audio.currentTime)) {
      try {
        navigator.mediaSession.setPositionState({
          duration: audio.duration,
          playbackRate: audio.playbackRate || 1,
          position: Math.min(audio.currentTime, audio.duration),
        });
      } catch (e) {
        // Silently catch positioning errors on rapid seeking
      }
    }
  }, [currentTime, duration]);

  return (
    <AudioContext.Provider
      value={{
        currentRaga,
        sessionId,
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
        pause,
        togglePlay,
        seek,
        setVolume,
        toggleMute,
        setOnEndedCallback,
        recordSessionDuration,
        clearError,
        stopPlayback,
      }}
    >
      {children}
    </AudioContext.Provider>
  );
}

export function useAudioPlayer(): AudioContextType {
  const context = useContext(AudioContext);
  if (!context) {
    throw new Error('useAudioPlayer must be used within an AudioPlayerProvider');
  }
  return context;
}
