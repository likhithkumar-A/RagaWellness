import { Raga } from '../types';

/**
 * AUDIO CONFIGURATION
 * 
 * Only actual individual audio recordings assigned to each raga are played.
 * Temporary sample audio fallbacks have been removed.
 * If a raga has no actual recording assigned, its audioUrl is empty ('') and
 * the interface displays "Audio coming soon" while disabling the Play button.
 * 
 * To assign an individual recording:
 * 1. Place the audio file in `/public/audio/` (e.g. `/public/audio/yaman.mp3`).
 * 2. Set the `audioUrl` on the corresponding raga (e.g. `audioUrl: resolveAudioUrl('/audio/yaman.mp3')`).
 */

// Helper that validates and safely URI-encodes actual individual audio recordings, with no sample fallback
export function resolveAudioUrl(individualAudioUrlOrRagaId: string = '', maybeIndividualUrl?: string): string {
  const target = maybeIndividualUrl !== undefined ? maybeIndividualUrl : individualAudioUrlOrRagaId;
  if (target && typeof target === 'string' && target.trim().length > 0) {
    const trimmed = target.trim();
    try {
      return encodeURI(decodeURI(trimmed));
    } catch {
      return encodeURI(trimmed);
    }
  }
  return '';
}

export const ragas: Raga[] = [
  {
    id: 'raga-anandabhairavi',
    name: 'Raga Anandabhairavi',
    emotion: 'Relaxation',
    tagline: 'Peaceful • Calm • Serenity',
    description: 'An evening raga that brings a sense of deep peace and tranquility, perfect for unwinding at the end of the day.',
    duration: 1800,
    timeOfDay: 'Evening',
    audioUrl: resolveAudioUrl('/audio/Relaxation-Raga Anandabhairavi.mp3'),
  },
  {
    id: 'raga-sahana',
    name: 'Raga Sahana',
    emotion: 'Emotional Balance',
    tagline: 'Soothing • Deep • Restful',
    description: 'Evokes a feeling of calmness and longing, helping to release stress and relax the mind.',
    duration: 1800,
    timeOfDay: 'Late Night',
    audioUrl: resolveAudioUrl('/audio/Emotional Balance-Raga Sahana.mp3'),
  },
  {
    id: 'raga-shankarabharanam',
    name: 'Raga Shankarabharanam',
    emotion: 'Focus',
    tagline: 'Majestic • Profound • Grounding',
    description: 'A late-night raga known for its deep, majestic resonance that helps center the mind and enhance focus.',
    duration: 1800,
    timeOfDay: 'Late Night',
    audioUrl: resolveAudioUrl('/audio/Focus – Shankarabharanam.mp3'),
  },
  {
    id: 'raga-malayamarutham',
    name: 'Raga Malayamarutham',
    emotion: 'Focus',
    tagline: 'Clear • Meditative • Centered',
    description: 'A pentatonic raga that brings clarity and concentration, ideal for meditative focus.',
    duration: 1800,
    timeOfDay: 'Evening',
    audioUrl: resolveAudioUrl('/audio/Focus-Raga Malayamarutham.mp3'),
  },
  {
    id: 'raga-kalyani',
    name: 'Raga Kalyani',
    emotion: 'Happiness',
    tagline: 'Joyful • Sweet • Uplifting',
    description: 'A beautiful, light raga that evokes feelings of joy, sweetness, and lighthearted happiness.',
    duration: 1800,
    timeOfDay: 'Late Night',
    audioUrl: resolveAudioUrl('/audio/Happiness – Kalyani.mp3'),
  },
  {
    id: 'raga-kadanakuthuhalam',
    name: 'Raga Kadanakuthuhalam',
    emotion: 'Happiness',
    tagline: 'Bright • Auspicious • Cheerful',
    description: 'An uplifting raga that radiates positive energy and is often played to invoke good beginnings.',
    duration: 1800,
    timeOfDay: 'Evening',
    audioUrl: resolveAudioUrl('/audio/Happiness-Raga Kadanakuthuhalam.mp3'),
  },
  {
    id: 'raga-bilahari',
    name: 'Raga Bilahari',
    emotion: 'Energy',
    tagline: 'Vibrant • Passionate • Dynamic',
    description: 'An afternoon raga full of vitality and energy, designed to awaken the senses and drive action.',
    duration: 1800,
    timeOfDay: 'Afternoon',
    audioUrl: resolveAudioUrl('/audio/Energy-Raga Bilahari.mp3'),
  },
  {
    id: 'raga-mohanam',
    name: 'Raga Mohanam',
    emotion: 'Energy',
    tagline: 'Active • Spirited • Lively',
    description: 'An ancient raga associated with spring and vitality, perfect for boosting your energy levels.',
    duration: 1800,
    timeOfDay: 'Morning',
    audioUrl: resolveAudioUrl('/audio/Energy-Raga Mohanam.mp3'),
  },
  {
    id: 'raga-kapi',
    name: 'Raga Kapi',
    emotion: 'Emotional Balance',
    tagline: 'Soulful • Reflective • Harmonious',
    description: 'A morning raga that blends devotion with a touch of melancholy, bringing emotional equilibrium.',
    duration: 1800,
    timeOfDay: 'Morning',
    audioUrl: resolveAudioUrl('/audio/Emotional Balance – Kapi.mp3'),
  },
  {
    id: 'raga-neelambari',
    name: 'Raga Neelambari',
    emotion: 'Relaxation',
    tagline: 'Deep • Intense • Grounding',
    description: 'A profound midnight raga that helps process deep emotions and restores inner balance.',
    duration: 1800,
    timeOfDay: 'Midnight',
    audioUrl: resolveAudioUrl('/audio/Relaxation-Raga Neelambari.mp3'),
  },
  {
    id: 'raga-hamsadhvani',
    name: 'Raga Hamsadhvani',
    emotion: 'Motivation',
    tagline: 'Confident • Bright • Inspiring',
    description: 'A morning raga that instills confidence, clarity, and motivation for the day ahead.',
    duration: 1800,
    timeOfDay: 'Morning',
    audioUrl: resolveAudioUrl('/audio/Motivation-Raga Hamsadhvani.mp3'),
  },
  {
    id: 'raga-nattai',
    name: 'Raga Nattai',
    emotion: 'Motivation',
    tagline: 'Expressive • Encouraging • Warm',
    description: 'An evening raga that is light yet expressive, providing a gentle push of inspiration and warmth.',
    duration: 1800,
    timeOfDay: 'Evening',
    audioUrl: resolveAudioUrl('/audio/Motivation-Raga Nattai.mp3'),
  },
];