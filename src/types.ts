export interface UserAccount {
  id: string;
  fullName: string;
  dateOfBirth: string;
  email: string;
  createdAt?: string;
}

export interface FinalScores {
  Focus: number;
  Energy: number;
  Happiness: number;
  'Emotional Balance': number;
  Relaxation: number;
  Motivation: number;
}

export interface WellnessSession {
  id: string;
  userId: string;
  date: string;
  currentEmotion: string;
  energyLevel: string;
  desiredFeeling: string;
  durationFeeling: string;
  matchedEmotion: string;
  matchPercentage: number;
  scores?: FinalScores;
  combinationId?: number;
  raga: string;
  listeningDuration: number;
  moodBefore: number;
  moodAfter: number;
  musicHelpfulness: number;
  ragaEffectiveness: number;
  overallExperience: number;
  overallRating?: number;
  moodImprovement?: number;
  completed: boolean;
  audioCompletionStatus?: 'natural' | 'early' | 'pending';
  sessionStatus?: 'in_progress' | 'audio_completed' | 'completed';
}

export interface Raga {
  id: string;
  name: string;
  emotion: string;
  tagline: string;
  description: string;
  duration: number; // in seconds
  timeOfDay?: string;
  image?: string;
  audioUrl?: string;
}

export interface AssessmentState {
  currentEmotion: string | null;
  energyLevel: string | null;
  desiredFeeling: string | null;
  durationFeeling: string | null;
  moodBefore: number | null;
}
