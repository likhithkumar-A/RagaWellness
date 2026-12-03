import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronDown, ChevronUp, Target, Zap, Smile, Scale, Leaf, Flame, Battery, BatteryLow, BatteryMedium, BatteryFull, Clock, AlertCircle, CloudRain, Frown, XCircle, Ban, HeartCrack, Activity, CloudLightning, Coffee, MinusCircle, Star } from 'lucide-react';
import PageTransition from '../components/layout/PageTransition';
import { Button } from '../components/ui/Button';
import { storage } from '../utils/storage';
import { AssessmentState, WellnessSession } from '../types';
import { getAssessmentRecommendation } from '../services/recommendationService';

const Q1_OPTIONS = [
  { label: 'Distracted', emotion: 'Focus', icon: AlertCircle, color: 'text-purple-600 bg-purple-50 border-purple-200' },
  { label: 'Unfocused', emotion: 'Focus', icon: Ban, color: 'text-purple-600 bg-purple-50 border-purple-200' },
  { label: 'Tiredness', emotion: 'Energy', icon: BatteryLow, color: 'text-yellow-600 bg-yellow-50 border-yellow-200' },
  { label: 'Laziness', emotion: 'Energy', icon: Coffee, color: 'text-yellow-600 bg-yellow-50 border-yellow-200' },
  { label: 'Sad', emotion: 'Happiness', icon: CloudRain, color: 'text-blue-500 bg-blue-50 border-blue-200' },
  { label: 'Unhappy', emotion: 'Happiness', icon: Frown, color: 'text-blue-500 bg-blue-50 border-blue-200' },
  { label: 'Upset', emotion: 'Emotional Balance', icon: HeartCrack, color: 'text-red-500 bg-red-50 border-red-200' },
  { label: 'Unstable', emotion: 'Emotional Balance', icon: Activity, color: 'text-red-500 bg-red-50 border-red-200' },
  { label: 'Stressed', emotion: 'Relaxation', icon: CloudLightning, color: 'text-orange-500 bg-orange-50 border-orange-200' },
  { label: 'Anxious', emotion: 'Relaxation', icon: Zap, color: 'text-orange-500 bg-orange-50 border-orange-200' },
  { label: 'Bored', emotion: 'Motivation', icon: MinusCircle, color: 'text-gray-500 bg-gray-50 border-gray-200' },
  { label: 'Uninspired', emotion: 'Motivation', icon: XCircle, color: 'text-gray-500 bg-gray-50 border-gray-200' },
];

const Q2_OPTIONS = [
  { label: 'Very Low', icon: BatteryLow },
  { label: 'Low', icon: BatteryLow },
  { label: 'Moderate', icon: BatteryMedium },
  { label: 'High', icon: BatteryFull },
  { label: 'Very High', icon: BatteryFull },
];

const Q3_OPTIONS = [
  { label: 'Focus', icon: Target, color: 'text-purple-600 bg-purple-50 border-purple-200' },
  { label: 'Energy', icon: Zap, color: 'text-yellow-600 bg-yellow-50 border-yellow-200' },
  { label: 'Happiness', icon: Smile, color: 'text-orange-500 bg-orange-50 border-orange-200' },
  { label: 'Emotional Balance', icon: Scale, color: 'text-blue-600 bg-blue-50 border-blue-200' },
  { label: 'Relaxation', icon: Leaf, color: 'text-teal-600 bg-teal-50 border-teal-200' },
  { label: 'Motivation', icon: Flame, color: 'text-red-600 bg-red-50 border-red-200' },
];

const Q4_OPTIONS = [
  { label: 'Just now', icon: Clock },
  { label: 'Since this morning', icon: Clock },
  { label: 'Today', icon: Clock },
  { label: 'Yesterday', icon: Clock },
  { label: 'A few days ago', icon: Clock },
  { label: 'More than a week', icon: Clock },
];

export default function Assessment() {
  const navigate = useNavigate();
  const [openQ, setOpenQ] = useState<number>(1);
  const [error, setError] = useState('');
  
  const shuffledQ1 = useMemo(() => {
    const arr = [...Q1_OPTIONS];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }, []);

const MOOD_DESCRIPTIONS: Record<number, string> = {
  1: 'Very unpleasant',
  2: 'Unpleasant',
  3: 'Neutral',
  4: 'Pleasant',
  5: 'Very pleasant',
};

  const [answers, setAnswers] = useState<AssessmentState>({
    currentEmotion: null,
    energyLevel: null,
    desiredFeeling: null,
    durationFeeling: null,
    moodBefore: null,
  });

  const handleSelect = (q: keyof AssessmentState, val: string, nextQ: number) => {
    setAnswers(prev => ({ ...prev, [q]: val }));
    if (nextQ <= 5) setOpenQ(nextQ);
    setError('');
  };

  const handleMoodSelect = (rating: number) => {
    setAnswers(prev => ({ ...prev, moodBefore: rating }));
    setError('');
  };

  const calculateMatch = () => {
    if (!answers.currentEmotion || !answers.energyLevel || !answers.desiredFeeling || !answers.durationFeeling || !answers.moodBefore) {
      setError('Please complete all five questions to discover your wellness match.');
      return;
    }

    const recResult = getAssessmentRecommendation(
      answers.currentEmotion,
      answers.energyLevel,
      answers.desiredFeeling,
      answers.durationFeeling
    );

    if (!recResult) {
      setError('No matching assessment record found in the recommendation database for the selected answers. Please verify your selections.');
      return;
    }

    const currentUser = storage.getCurrentUser();
    
    const session: WellnessSession = {
      id: `session_${Date.now()}`,
      userId: currentUser?.id || 'guest',
      date: new Date().toISOString(),
      currentEmotion: answers.currentEmotion,
      energyLevel: answers.energyLevel,
      desiredFeeling: answers.desiredFeeling,
      durationFeeling: answers.durationFeeling,
      matchedEmotion: recResult.recommendedEmotion,
      matchPercentage: recResult.highestScore,
      scores: recResult.scores,
      combinationId: recResult.combinationId,
      raga: '',
      listeningDuration: 0,
      moodBefore: answers.moodBefore,
      moodAfter: 0,
      musicHelpfulness: 0,
      ragaEffectiveness: 0,
      overallExperience: 0,
      completed: false,
      audioCompletionStatus: 'pending',
      sessionStatus: 'in_progress'
    };

    storage.saveSession(session);
    navigate(`/match/${session.id}`);
  };

  const Accordion = ({ 
    num, title, children, isCompleted, selectedValue 
  }: { 
    num: number, title: string, children: React.ReactNode, isCompleted: boolean, selectedValue: string | null 
  }) => {
    const isOpen = openQ === num;
    
    return (
      <div className={`mb-4 rounded-2xl border transition-all duration-300 overflow-hidden ${isOpen ? 'border-[var(--color-rw-primary)] shadow-[0_8px_30px_rgb(0,0,0,0.06)]' : 'border-gray-200 bg-white/80 hover:border-[var(--color-rw-secondary)] hover:bg-white'}`}>
        <button 
          onClick={() => setOpenQ(isOpen ? 0 : num)}
          className="w-full flex items-center justify-between p-6 bg-transparent outline-none transition-colors"
        >
          <div className="flex items-center space-x-4">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors ${isOpen || isCompleted ? 'bg-[var(--color-rw-primary)] text-white shadow-md' : 'bg-gray-100 text-gray-500'}`}>
              {num}
            </div>
            <div className="text-left">
              <h3 className={`font-medium transition-colors ${isOpen ? 'text-[var(--color-rw-primary)] font-semibold' : 'text-[var(--color-rw-dark)]'}`}>{title}</h3>
              {!isOpen && selectedValue && <p className="text-sm text-[var(--color-rw-primary)] mt-1 font-medium">{selectedValue}</p>}
            </div>
          </div>
          {isOpen ? <ChevronUp className="text-[var(--color-rw-primary)]" /> : <ChevronDown className="text-gray-400" />}
        </button>
        
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden bg-white"
            >
              <div className="p-6 pt-0 border-t border-gray-100/50 mt-2">
                {children}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  };

  return (
    <PageTransition className="pt-24 pb-32 px-6 relative min-h-screen bg-gradient-to-br from-[#E0F2F1] via-[#F1F8E9] to-[#FFF3E0]">
      {/* Decorative background elements */}
      <motion.div 
        animate={{ scale: [1, 1.1, 1], opacity: [0.3, 0.5, 0.3] }}
        transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-20 left-[-10%] w-[600px] h-[600px] bg-gradient-to-tr from-[#B2DFDB]/50 to-[#C8E6C9]/40 rounded-full blur-[100px] mix-blend-multiply -z-10" 
      />
      <motion.div 
        animate={{ scale: [1, 1.15, 1], opacity: [0.2, 0.4, 0.2] }}
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut", delay: 2 }}
        className="absolute top-10 right-[-5%] w-[500px] h-[500px] bg-gradient-to-bl from-[#FFF9C4]/40 to-[#B2DFDB]/30 rounded-full blur-[120px] mix-blend-multiply -z-10" 
      />
      <motion.div 
        animate={{ scale: [1.1, 1, 1.1], opacity: [0.2, 0.3, 0.2] }}
        transition={{ duration: 20, repeat: Infinity, ease: "easeInOut", delay: 4 }}
        className="absolute bottom-10 left-[20%] w-[700px] h-[700px] bg-gradient-to-t from-[#E0F2F1]/60 to-transparent rounded-full blur-[150px] mix-blend-multiply -z-10" 
      />
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/noise-lines.png')] opacity-[0.03] pointer-events-none -z-10"></div>
      
      <div className="max-w-3xl mx-auto relative z-10">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl text-[var(--color-rw-dark)] mb-4 font-['Playfair_Display']">Emotional Assessment</h1>
          <p className="text-[var(--color-rw-text-sec)] text-lg">Help us understand your current state to recommend the perfect Raga.</p>
        </div>

        <div className="space-y-4">
          <Accordion num={1} title="How are you feeling right now?" isCompleted={!!answers.currentEmotion} selectedValue={answers.currentEmotion}>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
              {shuffledQ1.map(opt => {
                const Icon = opt.icon;
                const isSelected = answers.currentEmotion === opt.label;
                return (
                  <button
                    key={opt.label}
                    onClick={() => handleSelect('currentEmotion', opt.label, 2)}
                    className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all ${isSelected ? `border-[var(--color-rw-primary)] shadow-md bg-[var(--color-rw-mint-light)]` : `border-gray-100 bg-gray-50 hover:border-gray-300 hover:bg-white`}`}
                  >
                    <div className={`p-3 rounded-full mb-3 ${opt.color}`}>
                      <Icon className="w-6 h-6" strokeWidth={1.5} />
                    </div>
                    <span className={`text-sm font-medium text-center ${isSelected ? 'text-[var(--color-rw-primary)]' : 'text-[var(--color-rw-dark)]'}`}>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </Accordion>

          <Accordion num={2} title="How would you describe your energy level today?" isCompleted={!!answers.energyLevel} selectedValue={answers.energyLevel}>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mt-4">
              {Q2_OPTIONS.map(opt => {
                const Icon = opt.icon;
                const isSelected = answers.energyLevel === opt.label;
                return (
                  <button
                    key={opt.label}
                    onClick={() => handleSelect('energyLevel', opt.label, 3)}
                    className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all ${isSelected ? 'border-[var(--color-rw-primary)] text-[var(--color-rw-primary)] shadow-md bg-[var(--color-rw-mint-light)]' : 'border-gray-100 bg-gray-50 text-gray-500 hover:border-gray-300 hover:text-gray-700 hover:bg-white'}`}
                  >
                    <Icon className="w-6 h-6 mb-2" strokeWidth={1.5} />
                    <span className="text-xs font-medium text-center">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </Accordion>

          <Accordion num={3} title="What do you want to feel after listening?" isCompleted={!!answers.desiredFeeling} selectedValue={answers.desiredFeeling}>
             <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-4">
              {Q3_OPTIONS.map(opt => {
                const Icon = opt.icon;
                const isSelected = answers.desiredFeeling === opt.label;
                return (
                  <button
                    key={opt.label}
                    onClick={() => handleSelect('desiredFeeling', opt.label, 4)}
                    className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all ${isSelected ? `border-[var(--color-rw-primary)] shadow-md bg-[var(--color-rw-mint-light)]` : `border-gray-100 bg-gray-50 hover:border-gray-300 hover:bg-white`}`}
                  >
                    <div className={`p-3 rounded-full mb-3 ${opt.color}`}>
                      <Icon className="w-6 h-6" strokeWidth={1.5} />
                    </div>
                    <span className={`text-sm font-medium text-center ${isSelected ? 'text-[var(--color-rw-primary)]' : 'text-[var(--color-rw-dark)]'}`}>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </Accordion>

          <Accordion num={4} title="How long have you been feeling this way?" isCompleted={!!answers.durationFeeling} selectedValue={answers.durationFeeling}>
             <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-4">
              {Q4_OPTIONS.map(opt => {
                const Icon = opt.icon;
                const isSelected = answers.durationFeeling === opt.label;
                return (
                  <button
                    key={opt.label}
                    onClick={() => handleSelect('durationFeeling', opt.label, 5)}
                    className={`flex items-center space-x-3 p-4 rounded-xl border-2 transition-all text-left ${isSelected ? 'border-[var(--color-rw-primary)] text-[var(--color-rw-primary)] shadow-md bg-[var(--color-rw-mint-light)]' : 'border-gray-100 bg-gray-50 text-[var(--color-rw-dark)] hover:border-gray-300 hover:bg-white'}`}
                  >
                    <Icon className="w-5 h-5 flex-shrink-0" strokeWidth={1.5} />
                    <span className="text-sm font-medium">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </Accordion>

          <Accordion 
            num={5} 
            title="How would you rate your mood right now?" 
            isCompleted={!!answers.moodBefore} 
            selectedValue={answers.moodBefore ? `${answers.moodBefore} ★ (${MOOD_DESCRIPTIONS[answers.moodBefore]})` : null}
          >
            <div className="py-4 flex flex-col items-center">
              <p className="text-sm text-[var(--color-rw-text-sec)] mb-6 text-center">
                Select a star rating that best reflects how you are feeling in this moment.
              </p>

              <div className="flex items-center justify-center space-x-3 sm:space-x-5 mb-5">
                {[1, 2, 3, 4, 5].map((star) => {
                  const isFilled = answers.moodBefore !== null && star <= answers.moodBefore;
                  return (
                    <button
                      key={star}
                      type="button"
                      onClick={() => handleMoodSelect(star)}
                      className={`p-2 transition-all hover:scale-125 focus:outline-none ${
                        isFilled ? 'scale-110' : 'scale-100'
                      }`}
                      title={`${star} - ${MOOD_DESCRIPTIONS[star]}`}
                      aria-label={`${star} Star: ${MOOD_DESCRIPTIONS[star]}`}
                    >
                      <Star
                        className={`w-10 h-10 sm:w-12 sm:h-12 transition-colors duration-200 ${
                          isFilled
                            ? 'fill-[var(--color-rw-gold)] text-[var(--color-rw-gold)] drop-shadow-[0_2px_8px_rgba(201,154,46,0.4)]'
                            : 'text-gray-300 hover:text-gray-400'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>

              {answers.moodBefore ? (
                <motion.div
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-center px-5 py-2 bg-[var(--color-rw-mint-light)] rounded-full border border-[var(--color-rw-primary)]/20 shadow-sm"
                >
                  <span className="font-semibold text-[var(--color-rw-primary)] text-base">
                    {answers.moodBefore} Star{answers.moodBefore > 1 ? 's' : ''}: {MOOD_DESCRIPTIONS[answers.moodBefore]}
                  </span>
                </motion.div>
              ) : (
                <p className="text-xs text-gray-400 italic">Tap a star to rate your current mood</p>
              )}

              {/* Star rating meanings legend */}
              <div className="grid grid-cols-5 gap-2 w-full mt-6 pt-5 border-t border-gray-100">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => handleMoodSelect(star)}
                    className={`text-center p-2 rounded-xl transition-all border ${
                      answers.moodBefore === star
                        ? 'bg-[var(--color-rw-mint)] border-[var(--color-rw-primary)]/40 text-[var(--color-rw-dark)] font-semibold shadow-sm'
                        : 'border-transparent hover:bg-gray-50 text-gray-500'
                    }`}
                  >
                    <div className="text-xs font-bold mb-0.5">{star} ★</div>
                    <div className="text-[11px] leading-snug">{MOOD_DESCRIPTIONS[star]}</div>
                  </button>
                ))}
              </div>
            </div>
          </Accordion>
        </div>

        <AnimatePresence>
          {error && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-6 p-4 bg-red-50 text-red-600 rounded-xl text-center border border-red-100 shadow-sm">
              {error}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-12 flex justify-center">
          <Button size="lg" onClick={calculateMatch} className="px-12 py-4 text-lg shadow-xl shadow-[var(--color-rw-primary)]/20 bg-[var(--color-rw-primary)] hover:bg-[var(--color-rw-dark)] text-white hover:scale-105 transition-transform">
            Calculate My Match →
          </Button>
        </div>
      </div>
    </PageTransition>
  );
}
