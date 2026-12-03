import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  Search,
  Music,
  Play,
  Pause,
  Volume2,
  Sparkles,
  Target,
  Zap,
  Smile,
  Scale,
  Leaf,
  Flame,
  Info,
  ChevronRight,
  BookOpen,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Radio,
  Clock,
  Layers,
  HeartHandshake
} from 'lucide-react';
import PageTransition from '../components/layout/PageTransition';
import { Button } from '../components/ui/Button';
import { ragas as allRagas } from '../data/ragas';
import { Raga } from '../types';
import { useAudioPlayer } from '../context/AudioContext';

interface CarnaticRagaProfile {
  id: string;
  name: string;
  wellnessGoal: 'Focus' | 'Energy' | 'Happiness' | 'Emotional Balance' | 'Relaxation' | 'Motivation';
  carnaticClassification: string;
  carnaticCounterpart: string;
  melakartaParent: string;
  arohana: string;
  avarohana: string;
  swarasList: string;
  introduction: string;
  musicalCharacteristics: string;
  traditionalAesthetics: string;
  wellnessUsage: string;
  traditionReviewNote: string;
  isFlaggedForReview?: boolean;
}

const CARNATIC_RAGA_PROFILES: Record<string, CarnaticRagaProfile> = {
  'raga-hansadhwani': {
    id: 'raga-hansadhwani',
    name: 'Raga Hansadhwani',
    wellnessGoal: 'Happiness',
    carnaticClassification: 'Audava - Audava Janya (Pentatonic)',
    carnaticCounterpart: 'Hamsadhwani (Native Carnatic Origin)',
    melakartaParent: '29th Melakarta Dheerasankarabharanam (or 65th Mechakalyani)',
    arohana: 'S R₂ G₃ P N₃ Ṡ',
    avarohana: 'Ṡ N₃ P G₃ R₂ S',
    swarasList: 'Shadjam (S), Chathusruthi Rishabham (R₂), Anthara Gandharam (G₃), Panchamam (P), Kakali Nishadam (N₃). Omits Madhyamam and Dhaivatam.',
    introduction: 'A celebrated raga born directly in the South Indian Carnatic tradition, created by composer Ramaswami Dikshitar in the 18th century. Famous worldwide for opening concerts with invocations of auspiciousness and joy.',
    musicalCharacteristics: 'Symmetrical five-note structure with bright, resonant intervals. The leap from Panchamam to Kakali Nishadam imparts an unmistakably brilliant, luminous quality that uplifts listeners immediately.',
    traditionalAesthetics: 'Veera (vital courage), Adbhuta (wonder), and Utsaha (exuberant joy). Traditionally invoked at the start of celebrations to sweep away gloom.',
    wellnessUsage: 'Pairs with Happiness (Evening). Dissolves mental fatigue, evokes a smile, and cultivates bright optimism after a taxing day.',
    traditionReviewNote: 'Native Carnatic raga. The spelling "Hansadhwani" in our catalog reflects the Sanskritized transliteration of South India\'s revered Hamsadhwani.',
    isFlaggedForReview: false,
  },
  'raga-bhopali': {
    id: 'raga-bhopali',
    name: 'Raga Bhopali',
    wellnessGoal: 'Focus',
    carnaticClassification: 'Audava - Audava Janya (Pentatonic)',
    carnaticCounterpart: 'Raga Mohanam',
    melakartaParent: '28th Melakarta Harikambhoji',
    arohana: 'S R₂ G₃ P D₂ Ṡ',
    avarohana: 'Ṡ D₂ P G₃ R₂ S',
    swarasList: 'Shadjam (S), Chathusruthi Rishabham (R₂), Anthara Gandharam (G₃), Panchamam (P), Chathusruthi Dhaivatam (D₂). Omits Madhyamam and Nishadam.',
    introduction: 'One of the oldest, most foundational melodic frameworks in human music. In the Carnatic classical system, this identical major pentatonic scale is revered under the ancient name Mohanam.',
    musicalCharacteristics: 'Possesses a naturally balanced, consonant acoustic geometry without sharp semi-tones. Every swara establishes an anchor of certainty and stability.',
    traditionalAesthetics: 'Shanta (profound inner calm), Sringara (refined grace), and Karuna (compassionate composure). Evokes warm light and emotional equilibrium.',
    wellnessUsage: 'Pairs with Focus (Evening). Ideal for filtering out sensory distractions, centering racing thoughts, and achieving steady cognitive clarity.',
    traditionReviewNote: 'Cataloged under the Hindustani name "Bhopali". In Carnatic classical performance, this exact scale is exclusively referred to and performed as Raga Mohanam.',
    isFlaggedForReview: false,
  },
  'raga-malkauns': {
    id: 'raga-malkauns',
    name: 'Raga Malkauns',
    wellnessGoal: 'Emotional Balance',
    carnaticClassification: 'Audava - Audava Janya (Pentatonic)',
    carnaticCounterpart: 'Raga Hindolam',
    melakartaParent: '20th Melakarta Natabhairavi (or 8th Melakarta Hanumatodi)',
    arohana: 'S G₂ M₁ D₁ N₂ Ṡ',
    avarohana: 'Ṡ N₂ D₁ M₁ G₂ S',
    swarasList: 'Shadjam (S), Sadharana Gandharam (G₂), Shuddha Madhyamam (M₁), Shuddha Dhaivatam (D₁), Kaisiki Nishadam (N₂). Omits Rishabham and Panchamam.',
    introduction: 'A meditative scale revered for deep introspection. While known as Malkauns in Northern India, in the South Indian Carnatic tradition this identical combination of five swaras is the beloved Raga Hindolam.',
    musicalCharacteristics: 'Characterized by soft, minor-leaning intervals that bypass the outward senses and guide attention deep within. Omitting Pa and Ri creates an ethereal, open sonic space.',
    traditionalAesthetics: 'Bhakti (transcendent devotion), Gambheeryam (quiet majesty), and Shanta (peace). Evokes the tranquil stillness of midnight contemplation.',
    wellnessUsage: 'Pairs with Emotional Balance (Midnight). Quiets emotional turmoil, alleviates anxiety, and grounds the nervous system before sleep.',
    traditionReviewNote: 'Cataloged as "Malkauns"; directly corresponds note-for-note to Carnatic Raga Hindolam. (Crucial distinction: Hindustani Hindol is entirely different from Carnatic Hindolam).',
    isFlaggedForReview: false,
  },
  'raga-yaman': {
    id: 'raga-yaman',
    name: 'Raga Yaman',
    wellnessGoal: 'Relaxation',
    carnaticClassification: 'Sampoorna Janaka (Parent 65th Melakarta)',
    carnaticCounterpart: 'Mechakalyani (Kalyani)',
    melakartaParent: '65th Melakarta Mechakalyani',
    arohana: 'S R₂ G₃ M₂ P D₂ N₃ Ṡ',
    avarohana: 'Ṡ N₃ D₂ P M₂ G₃ R₂ S',
    swarasList: 'Shadjam (S), Chathusruthi Rishabham (R₂), Anthara Gandharam (G₃), Prati Madhyamam (M₂), Panchamam (P), Chathusruthi Dhaivatam (D₂), Kakali Nishadam (N₃). Full seven-note scale featuring sharp Prati Ma.',
    introduction: 'The quintessential evening melody. In Carnatic classical music, this majestic scale constitutes the 65th Melakarta Mechakalyani, affectionately known across South India as Kalyani—the queen of ragas.',
    musicalCharacteristics: 'The presence of Prati Madhyamam (sharp fourth) gives Kalyani/Yaman its expansive, luminous space. Each phrase unfurls leisurely, soothing the nervous system like a gentle breath.',
    traditionalAesthetics: 'Mangalakara (auspicious well-being), Shanta (deep tranquility), and Vatsalya (unconditional affection). Brings an immediate feeling of safety and emotional ease.',
    wellnessUsage: 'Pairs with Relaxation (Evening). Unwinds muscular and mental tension, softens stress response, and invites restorative relaxation.',
    traditionReviewNote: 'Cataloged under the Hindustani name "Yaman"; in Carnatic music, this scale is Mechakalyani (Kalyani), one of the grandest 72 Melakarta parent ragas.',
    isFlaggedForReview: false,
  },
  'raga-bilawal': {
    id: 'raga-bilawal',
    name: 'Raga Bilawal',
    wellnessGoal: 'Motivation',
    carnaticClassification: 'Sampoorna Janaka (Parent 29th Melakarta)',
    carnaticCounterpart: 'Dheerasankarabharanam (Sankarabharanam)',
    melakartaParent: '29th Melakarta Dheerasankarabharanam',
    arohana: 'S R₂ G₃ M₁ P D₂ N₃ Ṡ',
    avarohana: 'Ṡ N₃ D₂ P M₁ G₃ R₂ S',
    swarasList: 'Shadjam (S), Chathusruthi Rishabham (R₂), Anthara Gandharam (G₃), Shuddha Madhyamam (M₁), Panchamam (P), Chathusruthi Dhaivatam (D₂), Kakali Nishadam (N₃). Natural diatonic major scale.',
    introduction: 'The crown jewel of melodic harmony. In Carnatic classical music, this scale is the iconic 29th Melakarta Dheerasankarabharanam, often described as "the jewel that adorns Shiva".',
    musicalCharacteristics: 'A symmetrical, major scale where all swaras stand in pristine acoustic harmony. Its upward progression evokes morning sunlight, clarity of thought, and decisive purpose.',
    traditionalAesthetics: 'Veera (strength), Utsaha (drive), and Gambheeryam (grandeur). Renowned for banishing self-doubt and lethargy.',
    wellnessUsage: 'Pairs with Motivation (Morning). Instills forward momentum, sharpens ambition, and energizes morning routines with clear purpose.',
    traditionReviewNote: 'Cataloged under the Hindustani name "Bilawal"; in Carnatic music, it is the fundamental 29th Melakarta Dheerasankarabharanam.',
    isFlaggedForReview: false,
  },
  'raga-khamaj': {
    id: 'raga-khamaj',
    name: 'Raga Khamaj',
    wellnessGoal: 'Motivation',
    carnaticClassification: 'Sampoorna Melakarta / Vakra Janya',
    carnaticCounterpart: 'Harikambhoji / Khamas',
    melakartaParent: '28th Melakarta Harikambhoji',
    arohana: 'S M₁ G₃ M₁ P D₂ N₂ Ṡ (Khamas) / S R₂ G₃ M₁ P D₂ N₂ Ṡ',
    avarohana: 'Ṡ N₂ D₂ P M₁ G₃ R₂ S',
    swarasList: 'Uses Chathusruthi Rishabham (R₂), Anthara Gandharam (G₃), Shuddha Madhyamam (M₁), Panchamam (P), Chathusruthi Dhaivatam (D₂), and Kaisiki Nishadam (N₂).',
    introduction: 'An evocative, heart-warming melodic family. In South Indian music, its primary parent scale is the 28th Melakarta Harikambhoji, while its most cherished concert expression is Raga Khamas.',
    musicalCharacteristics: 'The gentle presence of Kaisiki Nishadam (flat seventh) introduces warmth, emotional intimacy, and a subtle pull that stimulates creative drive without agitation.',
    traditionalAesthetics: 'Sringara (romantic warmth, beauty), Bhakti (affectionate devotion), and Harsha (delightful motivation).',
    wellnessUsage: 'Pairs with Motivation (Evening). Rekindles enthusiasm during the late afternoon or evening when willpower flags, supporting sustained creativity.',
    traditionReviewNote: 'Cataloged as "Khamaj"; closely corresponds to Carnatic parent Harikambhoji and the concert raga Khamas.',
    isFlaggedForReview: false,
  },
  'raga-ahir-bhairav': {
    id: 'raga-ahir-bhairav',
    name: 'Raga Ahir Bhairav',
    wellnessGoal: 'Emotional Balance',
    carnaticClassification: 'Sampoorna Janaka (Parent 16th Melakarta)',
    carnaticCounterpart: 'Raga Chakravakam',
    melakartaParent: '16th Melakarta Chakravakam',
    arohana: 'S R₁ G₃ M₁ P D₂ N₂ Ṡ',
    avarohana: 'Ṡ N₂ D₂ P M₁ G₃ R₁ S',
    swarasList: 'Shadjam (S), Shuddha Rishabham (R₁), Anthara Gandharam (G₃), Shuddha Madhyamam (M₁), Panchamam (P), Chathusruthi Dhaivatam (D₂), Kaisiki Nishadam (N₂).',
    introduction: 'The quintessential dawn raga of renewal. While named Ahir Bhairav in Hindustani music, this exact mathematical scale forms the 16th Melakarta Chakravakam in the Carnatic Melakarta scheme.',
    musicalCharacteristics: 'Combines the soothing, introspective Shuddha Rishabham (flat second) with a major third and flat seventh. This duality balances melancholy with profound hope.',
    traditionalAesthetics: 'Karuna (compassion), Shanta (serenity), and Prabhat (dawn renewal). It gently dissolves inner resistance and emotional instability.',
    wellnessUsage: 'Pairs with Emotional Balance (Morning). Gently aligns internal biorhythms at sunrise, dissolving residual tension from dreams or stress.',
    traditionReviewNote: 'Cataloged as "Ahir Bhairav"; the verified Carnatic parent equivalent is the 16th Melakarta Chakravakam.',
    isFlaggedForReview: false,
  },
  'raga-bhimpalasi': {
    id: 'raga-bhimpalasi',
    name: 'Raga Bhimpalasi',
    wellnessGoal: 'Energy',
    carnaticClassification: 'Audava - Sampoorna Janya',
    carnaticCounterpart: 'Raga Abheri (Karnataka Devagandhari)',
    melakartaParent: '22nd Melakarta Kharaharapriya',
    arohana: 'S G₂ M₁ P N₂ Ṡ',
    avarohana: 'Ṡ N₂ D₂ P M₁ G₂ R₂ S',
    swarasList: 'Ascends with 5 notes (omitting Ri and Dha); descends with all 7 notes using Sadharana Gandharam (G₂) and Kaisiki Nishadam (N₂).',
    introduction: 'A vibrant afternoon melody that transforms sluggishness into active vitality. In Carnatic classical music, its closest melodic counterpart is Raga Abheri, famed for popular compositions like Nagumomu.',
    musicalCharacteristics: 'The pentatonic ascent creates buoyant lift, while the complete seven-note descent provides grounding satisfaction, replenishing mental stamina.',
    traditionalAesthetics: 'Karuna (tenderness) evolving into Utsaha (vital energy) and Sringara. Renowned for lifting heavy emotional states.',
    wellnessUsage: 'Pairs with Energy (Afternoon). Overcomes the post-lunch energy dip, reviving focus and alertness without causing nervous jitteriness.',
    traditionReviewNote: 'Cataloged under the North Indian name "Bhimpalasi"; its closest Carnatic counterpart in performance and mood is Raga Abheri.',
    isFlaggedForReview: false,
  },
  'raga-bageshree': {
    id: 'raga-bageshree',
    name: 'Raga Bageshree',
    wellnessGoal: 'Relaxation',
    carnaticClassification: 'Vakra - Sampoorna Janya (Adopted into Carnatic)',
    carnaticCounterpart: 'Raga Bageshri',
    melakartaParent: '22nd Melakarta Kharaharapriya',
    arohana: 'S G₂ M₁ D₂ N₂ Ṡ',
    avarohana: 'Ṡ N₂ D₂ M₁ P D₂ G₂ M₁ R₂ S',
    swarasList: 'Shadjam (S), Sadharana Gandharam (G₂), Shuddha Madhyamam (M₁), Chathusruthi Dhaivatam (D₂), Kaisiki Nishadam (N₂), with subtle vakra phrases on descent.',
    introduction: 'A deeply soothing melody historically adopted into the Carnatic concert stage from Hindustani music, popularized by master vocalists who prized its ability to convey deep tenderness.',
    musicalCharacteristics: 'Slow, velvety movements between Gandharam and Madhyamam evoke soothing solitude, gentle longing, and release of psychological defensiveness.',
    traditionalAesthetics: 'Karuna (tender empathy), Sringara (subtle affection), and Shanta. Ideal for late-night emotional unwinding.',
    wellnessUsage: 'Pairs with Relaxation (Late Night). Guides an overstimulated mind into stillness, easing tension in the breath and chest.',
    traditionReviewNote: 'Adopted raga in the Carnatic concert repertoire; classified under the 22nd Melakarta Kharaharapriya.',
    isFlaggedForReview: false,
  },
  'raga-desh': {
    id: 'raga-desh',
    name: 'Raga Desh',
    wellnessGoal: 'Happiness',
    carnaticClassification: 'Audava - Sampoorna Janya (Concert Favorite)',
    carnaticCounterpart: 'Raga Desh',
    melakartaParent: '28th Melakarta Harikambhoji',
    arohana: 'S R₂ M₁ P N₃ Ṡ',
    avarohana: 'Ṡ N₂ D₂ P M₁ G₃ R₂ S',
    swarasList: 'Ascent: S R₂ M₁ P N₃ Ṡ. Descent: Ṡ N₂ D₂ P M₁ G₃ R₂ S. Employs both Kakali Nishadam (in ascent) and Kaisiki Nishadam (in descent).',
    introduction: 'A beloved raga widely featured in Carnatic concert finales (Tukkadas), celebrated for its evocative, patriotic, and joyous devotional feeling.',
    musicalCharacteristics: 'The dual use of both Nishada swaras creates delightful melodic color, producing a buoyant, swinging rhythm that induces feelings of contentment.',
    traditionalAesthetics: 'Ananda (delight), Desha Bhakti (heartfelt belonging), and Sringara. Known to elicit smiles and lighten heavy moods.',
    wellnessUsage: 'Pairs with Happiness (Late Night). Instills peaceful contentment and gratitude, washing away negativity before sleep.',
    traditionReviewNote: 'Widely performed in Carnatic concerts as a Janya of Harikambhoji. Shares its melodic lineage across both Indian classical traditions.',
    isFlaggedForReview: false,
  },
  'raga-darbari': {
    id: 'raga-darbari',
    name: 'Raga Darbari',
    wellnessGoal: 'Focus',
    carnaticClassification: 'Vakra Janya (Adopted into Carnatic)',
    carnaticCounterpart: 'Darbari Kanada',
    melakartaParent: '20th Melakarta Natabhairavi',
    arohana: 'S R₂ G₂ M₁ P D₁ N₂ Ṡ',
    avarohana: 'Ṡ D₁ N₂ P M₁ P G₂ M₁ R₂ S',
    swarasList: 'Shadjam (S), Chathusruthi Rishabham (R₂), Sadharana Gandharam (G₂), Shuddha Madhyamam (M₁), Panchamam (P), Shuddha Dhaivatam (D₁), Kaisiki Nishadam (N₂).',
    introduction: 'A stately, majestic raga adopted into modern Carnatic classical performance, known for its slow microtonal oscillations (Andolita Gamakas) and solemn resonance.',
    musicalCharacteristics: 'The slow, heavy oscillations on Gandhara and Dhaivata demand intense concentration, instantly drawing listeners into deep, immersive mindfulness.',
    traditionalAesthetics: 'Gambheeryam (grandeur), Veera (dignity), and Shanta (tranquility). A raga of serious royal poise and focused intellect.',
    wellnessUsage: 'Pairs with Focus (Late Night). Anchors wandering thoughts during high-concentration tasks or midnight study sessions.',
    traditionReviewNote: 'Adopted into the Carnatic Kanada family of ragas. Characterized by distinctive, deliberate microtonal gamakas.',
    isFlaggedForReview: false,
  },
  'raga-hindol': {
    id: 'raga-hindol',
    name: 'Raga Hindol',
    wellnessGoal: 'Energy',
    carnaticClassification: 'Flagged for Musical Review (Scale equivalent: Sunadavinodini)',
    carnaticCounterpart: 'Sunadavinodini / Scale of Mechakalyani Janya',
    melakartaParent: '65th Melakarta Mechakalyani (for Sunadavinodini scale)',
    arohana: 'S G₃ M₂ D₂ N₃ Ṡ',
    avarohana: 'Ṡ N₃ D₂ M₂ G₃ S',
    swarasList: 'Shadjam (S), Anthara Gandharam (G₃), Prati Madhyamam (M₂), Chathusruthi Dhaivatam (D₂), Kakali Nishadam (N₃). Omits Rishabham and Panchamam.',
    introduction: 'A bright, spring-like pentatonic melody with a sharp fourth. In Hindustani classical music, this raga is called Hindol. In Carnatic classical music, however, this exact scale is known as Raga Sunadavinodini.',
    musicalCharacteristics: 'The absence of both Sa-Pa and Sa-Ri anchors, paired with sharp Prati Madhyamam, creates an airy, floating, upwardly mobile sensation that mimics the morning swing.',
    traditionalAesthetics: 'Utsaha (vital enthusiasm), Vasant (springtime bloom), and Adbhuta (wonder). Awakens physical vitality and mental alertness.',
    wellnessUsage: 'Pairs with Energy (Morning). Overcomes morning grogginess and sharpens sensory perception at the beginning of the day.',
    traditionReviewNote: 'IMPORTANT MUSICAL REVIEW FLAG: In Carnatic music, the name "Hindolam" denotes a completely different raga (S G₂ M₁ D₁ N₂ Ṡ, equivalent to Malkauns). The scale represented here by Hindustani Hindol corresponds to Carnatic Raga Sunadavinodini. Flagged for transparency.',
    isFlaggedForReview: true,
  },
};

const WELLNESS_GOALS = [
  {
    name: 'Focus',
    icon: Target,
    tagline: 'Centering & Cognitive Clarity',
    color: 'border-purple-200 bg-purple-50 text-purple-700',
    description: 'Ragas mapped to Focus utilize stable, consonant swara relationships and deliberate melodic pathways to clear mental clutter and anchor attention.',
    clinicalMechanism: 'Promotes sustained cognitive processing by minimizing sensory overload and supporting steady alpha-brainwave synchronization.',
  },
  {
    name: 'Energy',
    icon: Zap,
    tagline: 'Vitality & Midday Renewal',
    color: 'border-amber-200 bg-amber-50 text-amber-700',
    description: 'Energy ragas feature buoyant pentatonic ascents and rhythmic lift to overcome drowsiness, fatigue, and sluggish biorhythms.',
    clinicalMechanism: 'Stimulates physiological alertness and sympathetic tone through bright, upward interval progressions without triggering anxiety.',
  },
  {
    name: 'Happiness',
    icon: Smile,
    tagline: 'Joy, Optimism & Lightness',
    color: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    description: 'Happiness ragas employ bright major intervals (like Anthara Gandhara and Kakali Nishada) that naturally elicit feelings of gratitude, warmth, and ease.',
    clinicalMechanism: 'Supports positive valence and emotional release, counteracting depressive feelings through acoustic harmony and melodic warmth.',
  },
  {
    name: 'Emotional Balance',
    icon: Scale,
    tagline: 'Equilibrium & Mood Stabilization',
    color: 'border-blue-200 bg-blue-50 text-blue-700',
    description: 'Emotional Balance ragas bridge tender minor notes with stable tonic anchors, guiding volatile moods toward grounded equilibrium.',
    clinicalMechanism: 'Facilitates parasympathetic activation and emotional reappraisal by providing a soothing, predictable melodic structure.',
  },
  {
    name: 'Relaxation',
    icon: Leaf,
    tagline: 'Serenity & Deep Decompression',
    color: 'border-teal-200 bg-teal-50 text-teal-700',
    description: 'Relaxation ragas unfold with expansive, lingering notes (such as Prati Madhyamam) that slow the heartbeat and invite restorative stillness.',
    clinicalMechanism: 'Lowers acute stress indicators (heart rate variability and muscular tension) by inducing relaxation response pathways.',
  },
  {
    name: 'Motivation',
    icon: Flame,
    tagline: 'Drive, Courage & Purpose',
    color: 'border-orange-200 bg-orange-50 text-orange-700',
    description: 'Motivation ragas draw upon majestic, balanced scales to instill inner determination, dispel procrastination, and inspire purposeful action.',
    clinicalMechanism: 'Reinforces goal-directed mental states by activating dopamine-linked anticipation and uplifting musical cadences.',
  },
];

export default function RagaGuide() {
  const navigate = useNavigate();
  const { currentRaga, isPlaying, loadRaga, play, pause } = useAudioPlayer();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGoal, setSelectedGoal] = useState<string>('All');
  const [activeTab, setActiveTab] = useState<'intro' | 'goals' | 'catalog'>('intro');

  // Filtered ragas list combining ragas.ts data with Carnatic profiles
  const displayedRagas = useMemo(() => {
    return allRagas.map((raga) => {
      const profile = CARNATIC_RAGA_PROFILES[raga.id] || {
        id: raga.id,
        name: raga.name,
        wellnessGoal: (raga.emotion as any) || 'Relaxation',
        carnaticClassification: 'Janya Raga',
        carnaticCounterpart: raga.name,
        melakartaParent: 'Carnatic Classical Heritage',
        arohana: 'Verified upon musicological review',
        avarohana: 'Verified upon musicological review',
        swarasList: 'Under ongoing review by our music therapist',
        introduction: raga.description,
        musicalCharacteristics: raga.tagline,
        traditionalAesthetics: 'Shanta',
        wellnessUsage: `Used for ${raga.emotion} in the ${raga.timeOfDay || 'evening'}.`,
        traditionReviewNote: 'Reviewed for wellness application.',
        isFlaggedForReview: false,
      };

      return {
        ...raga,
        profile,
      };
    }).filter(({ raga, profile }: any) => {
      // Filter by selected goal
      if (selectedGoal !== 'All' && profile.wellnessGoal !== selectedGoal) {
        return false;
      }
      // Filter by search query
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        profile.name.toLowerCase().includes(q) ||
        profile.carnaticCounterpart.toLowerCase().includes(q) ||
        profile.melakartaParent.toLowerCase().includes(q) ||
        profile.wellnessGoal.toLowerCase().includes(q) ||
        profile.musicalCharacteristics.toLowerCase().includes(q) ||
        profile.arohana.toLowerCase().includes(q) ||
        profile.traditionalAesthetics.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, selectedGoal]);

  const handleAudioToggle = async (ragaItem: Raga) => {
    if (currentRaga?.id === ragaItem.id && isPlaying) {
      pause();
    } else {
      loadRaga(ragaItem, `explore-${ragaItem.id}`);
      await play();
    }
  };

  return (
    <PageTransition className="pt-24 pb-32 px-4 sm:px-6 max-w-6xl mx-auto">
      {/* Top Header & Breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <button
          onClick={() => navigate('/home')}
          className="inline-flex items-center space-x-2 text-sm font-medium text-[var(--color-rw-primary)] hover:text-[var(--color-rw-dark)] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </button>

        <div className="flex items-center space-x-2 text-xs text-[var(--color-rw-text-sec)]">
          <span>RagaWellness</span>
          <ChevronRight className="w-3 h-3" />
          <span className="text-[var(--color-rw-primary)] font-medium">Explore Carnatic Ragas</span>
        </div>
      </div>

      {/* Hero Banner */}
      <div className="text-center mb-12">
        <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold uppercase tracking-wider mb-4 shadow-sm">
          <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
          <span>Carnatic Classical Music & Emotional Wellness</span>
        </div>
        <h1 className="text-4xl md:text-5xl text-[var(--color-rw-dark)] font-['Playfair_Display'] font-normal tracking-tight mb-4">
          Explore Carnatic Ragas
        </h1>
        <p className="text-lg md:text-xl text-[var(--color-rw-text-sec)] max-w-3xl mx-auto font-light leading-relaxed">
          Discover the mathematical precision, spiritual depth, and wellness benefits of South India&apos;s classical melodic system—explained simply for modern listeners.
        </p>
      </div>

      {/* Quick Navigation Tabs */}
      <div className="flex justify-center mb-12">
        <div className="inline-flex p-1.5 rounded-2xl bg-white border border-[var(--color-rw-mint)] shadow-sm">
          <button
            onClick={() => setActiveTab('intro')}
            className={`px-5 py-2.5 rounded-xl text-sm font-medium transition-all ${
              activeTab === 'intro'
                ? 'bg-[var(--color-rw-primary)] text-white shadow-sm'
                : 'text-[var(--color-rw-text-sec)] hover:text-[var(--color-rw-dark)]'
            }`}
          >
            1. Carnatic Fundamentals
          </button>
          <button
            onClick={() => setActiveTab('goals')}
            className={`px-5 py-2.5 rounded-xl text-sm font-medium transition-all ${
              activeTab === 'goals'
                ? 'bg-[var(--color-rw-primary)] text-white shadow-sm'
                : 'text-[var(--color-rw-text-sec)] hover:text-[var(--color-rw-dark)]'
            }`}
          >
            2. The 6 Wellness Goals
          </button>
          <button
            onClick={() => setActiveTab('catalog')}
            className={`px-5 py-2.5 rounded-xl text-sm font-medium transition-all ${
              activeTab === 'catalog'
                ? 'bg-[var(--color-rw-primary)] text-white shadow-sm'
                : 'text-[var(--color-rw-text-sec)] hover:text-[var(--color-rw-dark)]'
            }`}
          >
            3. Raga Cards ({allRagas.length})
          </button>
        </div>
      </div>

      {/* SECTION 1: INTRODUCTION TO CARNATIC MUSIC */}
      {activeTab === 'intro' && (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          className="space-y-12"
        >
          {/* Main Overview Card */}
          <div className="bg-white rounded-3xl p-8 md:p-12 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-[var(--color-rw-mint)]">
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 flex items-center justify-center text-emerald-800">
                <BookOpen className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs font-semibold text-emerald-700 uppercase tracking-wider">Section 1</span>
                <h2 className="text-2xl md:text-3xl font-['Playfair_Display'] text-[var(--color-rw-dark)]">
                  Introduction to Carnatic Music
                </h2>
              </div>
            </div>

            <p className="text-base md:text-lg text-[var(--color-rw-text-sec)] leading-relaxed font-light mb-8">
              Carnatic classical music is one of the world&apos;s oldest surviving musical traditions, originating in the southern regions of the Indian subcontinent (Tamil Nadu, Karnataka, Andhra Pradesh, and Kerala). Unlike Western music which is organized primarily around chordal harmony, Carnatic music is organized around <strong>melody (Raga)</strong> and <strong>rhythm (Tala)</strong>, enriched with exquisite vocal and instrumental micro-ornamentations called <strong>Gamakas</strong>.
            </p>

            {/* Concept Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Concept 1: What is a Raga? */}
              <div className="p-6 rounded-2xl bg-[#F0FDF4] border border-emerald-100">
                <h3 className="text-lg font-semibold text-[var(--color-rw-dark)] mb-2 flex items-center space-x-2">
                  <Music className="w-5 h-5 text-emerald-700" />
                  <span>What is a Raga?</span>
                </h3>
                <p className="text-sm text-[var(--color-rw-text-sec)] leading-relaxed font-light">
                  A Raga is far more than a musical scale. It is a living, expressive framework governed by specific rules: which notes are played, in what order, which notes are emphasized, and which emotions (<strong>Rasa</strong>) are evoked. Each raga possesses a distinct musical personality capable of shaping mood, thought, and atmosphere.
                </p>
              </div>

              {/* Concept 2: What are Swaras? */}
              <div className="p-6 rounded-2xl bg-[#EFF6FF] border border-blue-100">
                <h3 className="text-lg font-semibold text-[var(--color-rw-dark)] mb-2 flex items-center space-x-2">
                  <Radio className="w-5 h-5 text-blue-700" />
                  <span>What are Swaras?</span>
                </h3>
                <p className="text-sm text-[var(--color-rw-text-sec)] leading-relaxed font-light">
                  In Carnatic music, the seven foundational musical notes are called <strong>Sapta Swaras</strong>:
                  <span className="block mt-2 font-mono text-xs bg-white/80 p-2 rounded-lg text-blue-900">
                    Sa (Shadjam) • Ri (Rishabham) • Ga (Gandharam) • Ma (Madhyamam) • Pa (Panchamam) • Dha (Dhaivatam) • Ni (Nishadam)
                  </span>
                  Through microtonal variations, these 7 notes yield 16 distinct swara designations (Swarasthanas), giving Carnatic music unmatched emotional nuance.
                </p>
              </div>

              {/* Concept 3: Arohana & Avarohana */}
              <div className="p-6 rounded-2xl bg-[#FFFBEB] border border-amber-100">
                <h3 className="text-lg font-semibold text-[var(--color-rw-dark)] mb-2 flex items-center space-x-2">
                  <Layers className="w-5 h-5 text-amber-700" />
                  <span>What are Arohana & Avarohana?</span>
                </h3>
                <p className="text-sm text-[var(--color-rw-text-sec)] leading-relaxed font-light">
                  Every raga is mapped by its ascending and descending pathways:
                  <br />
                  • <strong>Arohana:</strong> The ascending order of notes from the base tonic (Sa) to high tonic (Ṡ).
                  <br />
                  • <strong>Avarohana:</strong> The descending order of notes from high tonic (Ṡ) back down to base tonic (S).
                  <br />
                  Some ragas climb with 5 notes and descend with all 7, creating unique auditory curves.
                </p>
              </div>

              {/* Concept 4: Melakarta & Janya Ragas */}
              <div className="p-6 rounded-2xl bg-[#FAF5FF] border border-purple-100">
                <h3 className="text-lg font-semibold text-[var(--color-rw-dark)] mb-2 flex items-center space-x-2">
                  <Sparkles className="w-5 h-5 text-purple-700" />
                  <span>Melakarta vs. Janya Ragas</span>
                </h3>
                <p className="text-sm text-[var(--color-rw-text-sec)] leading-relaxed font-light">
                  Carnatic music is classified by a mathematically complete system of <strong>72 Melakarta (Parent) ragas</strong> formulated by Venkatamakhin in the 17th century.
                  <br />
                  • <strong>Melakarta (Janaka):</strong> Parent ragas containing all 7 notes in both ascent and descent in strict linear order.
                  <br />
                  • <strong>Janya Ragas:</strong> Thousands of derivative child ragas created by omitting notes (Varja), zigzagging pathways (Vakra), or incorporating subtle aesthetic phrases.
                </p>
              </div>
            </div>

            {/* Context & RagaWellness Philosophy */}
            <div className="mt-8 pt-8 border-t border-gray-100 grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h4 className="text-base font-semibold text-[var(--color-rw-dark)] mb-2 flex items-center space-x-2">
                  <Clock className="w-4 h-4 text-emerald-700" />
                  <span>Traditional Role in Carnatic Music</span>
                </h4>
                <p className="text-sm text-[var(--color-rw-text-sec)] leading-relaxed font-light">
                  Traditionally, Carnatic ragas are performed in concerts (Kutcheris), temple celebrations, and personal meditation through structured compositions called <em>Kritis</em> (composed by celebrated masters like the Carnatic Trinity: Tyagaraja, Muthuswami Dikshitar, and Syama Sastri) and spontaneous improvisations such as <em>Alapana</em>.
                </p>
              </div>

              <div>
                <h4 className="text-base font-semibold text-[var(--color-rw-dark)] mb-2 flex items-center space-x-2">
                  <HeartHandshake className="w-4 h-4 text-emerald-700" />
                  <span>How RagaWellness Uses Music for Well-Being</span>
                </h4>
                <p className="text-sm text-[var(--color-rw-text-sec)] leading-relaxed font-light">
                  RagaWellness extracts the calming, centering properties of these classical frameworks and aligns them with modern emotional wellness routines. By coupling acoustic qualities (tempo, pitch contours, consonant resonance) with guided breathing and intention, we provide peaceful, non-pharmaceutical support for your daily mental well-being.
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* SECTION 2: THE SIX WELLNESS GOALS */}
      {activeTab === 'goals' && (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          className="space-y-8"
        >
          <div className="bg-white rounded-3xl p-8 md:p-12 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-[var(--color-rw-mint)]">
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-purple-100 flex items-center justify-center text-purple-800">
                <Target className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs font-semibold text-purple-700 uppercase tracking-wider">Section 2</span>
                <h2 className="text-2xl md:text-3xl font-['Playfair_Display'] text-[var(--color-rw-dark)]">
                  The Six Wellness Goals
                </h2>
              </div>
            </div>

            <p className="text-base md:text-lg text-[var(--color-rw-text-sec)] leading-relaxed font-light mb-8">
              RagaWellness maps classical raga frameworks to six distinct emotional and psychological intentions. Our raga recommendations, emotional mappings, and original music recordings are guided, reviewed, and validated by a single qualified professional who is both an experienced <strong>psychologist</strong> and a certified <strong>music therapist</strong> with over <strong>17 years of experience</strong>. This professional creates original music recordings specifically for RagaWellness. Importantly, the professional does not access individual users&apos; personal information, assessment answers, mood ratings, or history.
            </p>

            {/* The 6 Goals Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {WELLNESS_GOALS.map((goal) => {
                const IconComponent = goal.icon;
                return (
                  <div
                    key={goal.name}
                    className="p-6 rounded-2xl bg-white border border-gray-100 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between"
                  >
                    <div>
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${goal.color}`}>
                        <IconComponent className="w-6 h-6" />
                      </div>
                      <h3 className="text-xl font-['Playfair_Display'] text-[var(--color-rw-dark)] mb-1">
                        {goal.name}
                      </h3>
                      <p className="text-xs font-semibold text-[var(--color-rw-primary)] uppercase tracking-wider mb-3">
                        {goal.tagline}
                      </p>
                      <p className="text-sm text-[var(--color-rw-text-sec)] font-light leading-relaxed mb-4">
                        {goal.description}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-gray-100 text-xs text-gray-500 font-light">
                      <strong className="text-[var(--color-rw-dark)] font-medium">Acoustic Mechanism: </strong>
                      {goal.clinicalMechanism}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Mandatory Professional & Medical Disclaimer */}
            <div className="mt-10 p-6 rounded-2xl bg-amber-50/80 border border-amber-200">
              <div className="flex items-start space-x-3">
                <AlertCircle className="w-6 h-6 text-amber-700 shrink-0 mt-0.5" />
                <div className="space-y-2">
                  <h4 className="text-sm font-semibold text-amber-900 uppercase tracking-wide">
                    Professional Review and Wellness Disclaimer
                  </h4>
                  <p className="text-xs md:text-sm text-amber-900 leading-relaxed font-light">
                    RagaWellness provides music-based wellness experiences using raga recommendations that have been reviewed and validated by a psychologist and a music therapist. These recommendations are designed to support relaxation, emotional awareness, focus, and general well-being.
                  </p>
                  <p className="text-xs md:text-sm text-amber-900 leading-relaxed font-light">
                    Professional review does not guarantee a particular result or establish that every recommendation is clinically proven to diagnose, treat, cure, or prevent a medical or mental health condition. Individual experiences and emotional responses may vary.
                  </p>
                  <p className="text-xs md:text-sm text-amber-900 leading-relaxed font-light font-medium">
                    RagaWellness is a wellness-support platform, not a substitute for individualized medical advice, psychological assessment, psychotherapy, or treatment from a qualified healthcare professional.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* SECTION 3: RAGA INFORMATION CARDS */}
      {activeTab === 'catalog' && (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          className="space-y-8"
        >
          {/* Section Header */}
          <div className="bg-white rounded-3xl p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-[var(--color-rw-mint)]">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-6">
              <div>
                <span className="text-xs font-semibold text-emerald-700 uppercase tracking-wider">Section 3</span>
                <h2 className="text-2xl md:text-3xl font-['Playfair_Display'] text-[var(--color-rw-dark)]">
                  Raga Information Cards
                </h2>
                <p className="text-sm text-[var(--color-rw-text-sec)] font-light mt-1">
                  Explore all 12 ragas configured in RagaWellness, verified against Carnatic classical musicology. Some raga recordings are currently available, and remaining recordings may be added in the future.
                </p>
              </div>

              {/* Search Bar */}
              <div className="relative w-full md:w-80">
                <Search className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by raga name, notes, or counterpart..."
                  className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[var(--color-rw-primary)] text-sm bg-gray-50 focus:bg-white transition-all"
                />
              </div>
            </div>

            {/* Filter Chips by Wellness Goal */}
            <div className="flex flex-wrap items-center gap-2 pt-4 border-t border-gray-100">
              <span className="text-xs font-medium text-gray-500 mr-2">Filter by Goal:</span>
              {['All', 'Focus', 'Energy', 'Happiness', 'Emotional Balance', 'Relaxation', 'Motivation'].map((goal) => (
                <button
                  key={goal}
                  onClick={() => setSelectedGoal(goal)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    selectedGoal === goal
                      ? 'bg-[var(--color-rw-primary)] text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {goal}
                </button>
              ))}
            </div>
          </div>

          {/* Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {displayedRagas.map(({ profile, audioUrl, duration, timeOfDay, ...ragaItem }: any) => {
              const isCurrentPlaying = currentRaga?.id === profile.id && isPlaying;
              const hasAudio = Boolean(audioUrl && audioUrl.trim().length > 0);

              return (
                <div
                  key={profile.id}
                  className="bg-white rounded-3xl p-6 md:p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-[var(--color-rw-mint)] flex flex-col justify-between hover:border-[var(--color-rw-primary)] transition-all group"
                >
                  <div>
                    {/* Top Row: Raga Name + Emotion Pill */}
                    <div className="flex items-start justify-between gap-3 mb-4">
                      <div>
                        <div className="flex items-center space-x-2">
                          <h3 className="text-2xl font-['Playfair_Display'] text-[var(--color-rw-dark)]">
                            {profile.name}
                          </h3>
                        </div>
                        {profile.carnaticCounterpart && (
                          <div className="text-xs font-medium text-[var(--color-rw-primary)] mt-0.5">
                            Carnatic Equivalent: <span className="font-semibold">{profile.carnaticCounterpart}</span>
                          </div>
                        )}
                      </div>

                      <span className="shrink-0 px-3 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-800 border border-emerald-200">
                        {profile.wellnessGoal}
                      </span>
                    </div>

                    {/* Classification & Parent Scale */}
                    <div className="bg-gray-50/80 rounded-2xl p-4 mb-5 space-y-2 border border-gray-100 text-xs">
                      <div className="flex justify-between items-center text-gray-600">
                        <span className="font-medium text-gray-800">Classification:</span>
                        <span className="text-right text-gray-700 font-mono">{profile.carnaticClassification}</span>
                      </div>
                      <div className="flex justify-between items-center text-gray-600">
                        <span className="font-medium text-gray-800">Melakarta Parent:</span>
                        <span className="text-right text-gray-700">{profile.melakartaParent}</span>
                      </div>
                      {timeOfDay && (
                        <div className="flex justify-between items-center text-gray-600">
                          <span className="font-medium text-gray-800">Recommended Time:</span>
                          <span className="text-right text-emerald-700 font-medium">{timeOfDay}</span>
                        </div>
                      )}
                    </div>

                    {/* Scale (Arohana / Avarohana) */}
                    <div className="mb-5 bg-[#F0FDFA] rounded-2xl p-4 border border-teal-100">
                      <div className="text-xs font-semibold text-teal-800 uppercase tracking-wider mb-2 flex items-center justify-between">
                        <span>Arohana & Avarohana (Scale)</span>
                        <CheckCircle2 className="w-3.5 h-3.5 text-teal-600" />
                      </div>
                      <div className="space-y-1.5 font-mono text-xs text-teal-900">
                        <div className="flex items-baseline">
                          <span className="w-12 text-teal-600 font-medium shrink-0">Aroh:</span>
                          <span className="font-semibold tracking-wide">{profile.arohana}</span>
                        </div>
                        <div className="flex items-baseline">
                          <span className="w-12 text-teal-600 font-medium shrink-0">Avar:</span>
                          <span className="font-semibold tracking-wide">{profile.avarohana}</span>
                        </div>
                      </div>
                      <p className="mt-2 text-[11px] text-teal-700/90 leading-tight">
                        {profile.swarasList}
                      </p>
                    </div>

                    {/* Description & Characteristics */}
                    <div className="space-y-3 mb-5 text-sm text-[var(--color-rw-text-sec)] font-light leading-relaxed">
                      <p>
                        <strong className="text-[var(--color-rw-dark)] font-medium">Musical Character: </strong>
                        {profile.musicalCharacteristics}
                      </p>
                      <p>
                        <strong className="text-[var(--color-rw-dark)] font-medium">Traditional Rasa: </strong>
                        {profile.traditionalAesthetics}
                      </p>
                      <p>
                        <strong className="text-[var(--color-rw-dark)] font-medium">Wellness Application: </strong>
                        {profile.wellnessUsage}
                      </p>
                    </div>

                    {/* Tradition / Review Note */}
                    <div className={`p-3.5 rounded-xl text-xs mb-5 ${
                      profile.isFlaggedForReview
                        ? 'bg-amber-50 text-amber-900 border border-amber-200'
                        : 'bg-emerald-50/60 text-emerald-900 border border-emerald-100'
                    }`}>
                      <div className="flex items-start space-x-2">
                        {profile.isFlaggedForReview ? (
                          <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                        ) : (
                          <Info className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        )}
                        <span className="leading-snug">{profile.traditionReviewNote}</span>
                      </div>
                    </div>
                  </div>

                  {/* Audio Listen Action */}
                  <div className="pt-4 border-t border-gray-100 flex items-center justify-between gap-3">
                    {hasAudio ? (
                      <button
                        onClick={() => handleAudioToggle({ id: profile.id, name: profile.name, emotion: profile.wellnessGoal, tagline: '', description: '', duration: duration || 1800, audioUrl })}
                        className={`flex-1 inline-flex items-center justify-center space-x-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                          isCurrentPlaying
                            ? 'bg-emerald-700 text-white shadow-sm'
                            : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200'
                        }`}
                      >
                        {isCurrentPlaying ? (
                          <>
                            <Pause className="w-4 h-4 fill-current" />
                            <span>Pause Preview</span>
                          </>
                        ) : (
                          <>
                            <Play className="w-4 h-4 fill-current text-emerald-600" />
                            <span>Listen Recording</span>
                          </>
                        )}
                      </button>
                    ) : (
                      <div className="flex-1 py-2 px-3 rounded-xl bg-gray-50 border border-gray-200 text-center text-xs text-gray-500 font-light flex items-center justify-center space-x-1.5">
                        <Volume2 className="w-3.5 h-3.5 text-gray-400" />
                        <span>Audio coming soon</span>
                      </div>
                    )}

                    <button
                      onClick={() => navigate('/assessment')}
                      className="px-3.5 py-2.5 rounded-xl text-xs font-medium text-[var(--color-rw-primary)] hover:bg-[var(--color-rw-mint-light)] transition-colors"
                      title="Experience in personalized wellness assessment"
                    >
                      Use in Assessment →
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {displayedRagas.length === 0 && (
            <div className="text-center py-16 bg-white rounded-3xl border border-dashed border-gray-200">
              <HelpCircle className="w-10 h-10 text-gray-300 mx-auto mb-3" />
              <h3 className="text-lg font-medium text-[var(--color-rw-dark)] mb-1">No matching ragas found</h3>
              <p className="text-sm text-gray-500 max-w-sm mx-auto">
                Try searching for another raga name, scale note (e.g. Mohanam, Kalyani, Hindolam), or change the wellness goal filter.
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => { setSearchQuery(''); setSelectedGoal('All'); }}
                className="mt-4"
              >
                Clear Filters
              </Button>
            </div>
          )}
        </motion.div>
      )}

      {/* Bottom Navigation CTA */}
      <div className="mt-16 text-center space-y-4">
        <div className="inline-flex flex-wrap gap-4 justify-center">
          <Button onClick={() => navigate('/assessment')} size="lg" className="rounded-full px-8">
            Experience Guided Raga Session →
          </Button>
          <Button onClick={() => navigate('/home')} variant="outline" size="lg" className="rounded-full px-8">
            Return to Home
          </Button>
        </div>
      </div>
    </PageTransition>
  );
}
