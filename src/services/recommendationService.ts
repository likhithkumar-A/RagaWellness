import emotionData from '../data/emotionScores.json';

export interface EmotionScoreRecord {
  'Combination ID': number;
  'Q1 - Current feeling': string;
  'Q1 mapped emotion': string;
  'Q2 - Energy level': string;
  'Q3 - Desired feeling': string;
  'Q4 - Duration': string;
  'Q1-Q3 exact match': string;
  'Focus - FINAL /100': number;
  'Energy - FINAL /100': number;
  'Happiness - FINAL /100': number;
  'Emotional Balance - FINAL /100': number;
  'Relaxation - FINAL /100': number;
  'Motivation - FINAL /100': number;
  'Recommended emotion(s)': string;
  'Highest final score': number;
  [key: string]: any;
}

export interface AssessmentScores {
  Focus: number;
  Energy: number;
  Happiness: number;
  'Emotional Balance': number;
  Relaxation: number;
  Motivation: number;
}

export interface RecommendationResult {
  record: EmotionScoreRecord;
  scores: AssessmentScores;
  recommendedEmotion: string;
  highestScore: number;
  combinationId: number;
}

// Access the records under sheets["2160 Final Scores"].records
const records: EmotionScoreRecord[] = (emotionData as any)?.sheets?.['2160 Final Scores']?.records || [];

// Fast lookup map indexed by exact answers
const recordIndex = new Map<string, EmotionScoreRecord>();

function getLookupKey(q1: string, q2: string, q3: string, q4: string): string {
  return `${q1.trim()}|||${q2.trim()}|||${q3.trim()}|||${q4.trim()}`;
}

// Populate map
for (const rec of records) {
  const key = getLookupKey(
    rec['Q1 - Current feeling'],
    rec['Q2 - Energy level'],
    rec['Q3 - Desired feeling'],
    rec['Q4 - Duration']
  );
  recordIndex.set(key, rec);
}

/**
 * Returns the total count of loaded records.
 */
export function getRecordCount(): number {
  return records.length;
}

/**
 * Matches all four assessment answers exactly against sheets["2160 Final Scores"].records.
 * Returns null if no record matches.
 */
export function getAssessmentRecommendation(
  currentEmotion: string,
  energyLevel: string,
  desiredFeeling: string,
  durationFeeling: string
): RecommendationResult | null {
  if (!currentEmotion || !energyLevel || !desiredFeeling || !durationFeeling) {
    return null;
  }

  const key = getLookupKey(currentEmotion, energyLevel, desiredFeeling, durationFeeling);
  const matchingRecord = recordIndex.get(key);

  if (!matchingRecord) {
    return null;
  }

  const scores: AssessmentScores = {
    Focus: matchingRecord['Focus - FINAL /100'],
    Energy: matchingRecord['Energy - FINAL /100'],
    Happiness: matchingRecord['Happiness - FINAL /100'],
    'Emotional Balance': matchingRecord['Emotional Balance - FINAL /100'],
    Relaxation: matchingRecord['Relaxation - FINAL /100'],
    Motivation: matchingRecord['Motivation - FINAL /100'],
  };

  return {
    record: matchingRecord,
    scores,
    recommendedEmotion: matchingRecord['Recommended emotion(s)'],
    highestScore: matchingRecord['Highest final score'],
    combinationId: matchingRecord['Combination ID'],
  };
}
