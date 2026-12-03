import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Clock, Calendar, Brain, Music, Smile, Star, CheckCircle } from 'lucide-react';
import PageTransition from '../components/layout/PageTransition';
import { Button } from '../components/ui/Button';
import { storage } from '../utils/storage';
import { WellnessSession } from '../types';

export default function SessionDetails() {
  const navigate = useNavigate();
  const { sessionId } = useParams();
  const [session, setSession] = useState<WellnessSession | null>(null);

  useEffect(() => {
    if (sessionId) {
      const s = storage.getSession(sessionId);
      if (s) setSession(s);
      else navigate('/home');
    }
  }, [sessionId, navigate]);

  if (!session) return null;

  const hasValidMoodComparison = Boolean(session.moodBefore && session.moodAfter);
  const moodImprovement = hasValidMoodComparison ? session.moodAfter - session.moodBefore : null;
  const moodImprovementDisplay = moodImprovement !== null
    ? (moodImprovement > 0 ? `+${moodImprovement}` : `${moodImprovement}`)
    : 'Mood change unavailable';

  const calculatedRating = session.overallRating !== undefined
    ? session.overallRating.toFixed(1)
    : (session.moodAfter && session.musicHelpfulness && session.ragaEffectiveness && session.overallExperience)
    ? ((session.moodAfter + session.musicHelpfulness + session.ragaEffectiveness + session.overallExperience) / 4).toFixed(1)
    : `${session.overallExperience || 0}.0`;

  const formatDuration = (seconds?: number | null) => {
    if (seconds === undefined || seconds === null || seconds <= 0) return '0s';
    const m = Math.floor(seconds / 60);
    const s = Math.round(seconds % 60);
    if (m === 0) return `${s}s`;
    return `${m}m ${s.toString().padStart(2, '0')}s (${m}:${s.toString().padStart(2, '0')})`;
  };

  const DetailRow = ({ label, value, icon: Icon }: any) => (
    <div className="flex items-center justify-between py-4 border-b border-gray-100/50 last:border-0">
      <div className="flex items-center space-x-3 text-gray-600">
        <Icon className="w-5 h-5 text-[#00695C]/60" />
        <span className="font-medium">{label}</span>
      </div>
      <div className="text-[#091E16] font-medium text-right bg-gray-50/50 px-3 py-1 rounded-md">{value}</div>
    </div>
  );

  return (
    <PageTransition className="pt-24 pb-32 px-6 flex items-center justify-center min-h-screen relative overflow-hidden bg-gradient-to-br from-[#E0F2F1] via-[#F1F8E9] to-[#FFF3E0]">
      
      {/* Decorative background elements */}
      <div className="absolute top-[-10%] right-[-10%] w-[600px] h-[600px] bg-gradient-to-br from-[#B2DFDB]/60 to-transparent rounded-full blur-[100px] mix-blend-multiply -z-10" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-gradient-to-tr from-[#FFF9C4]/50 to-[#C8E6C9]/40 rounded-full blur-[120px] mix-blend-multiply -z-10" />
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/noise-lines.png')] opacity-[0.03] pointer-events-none -z-10"></div>

      <div className="max-w-2xl w-full relative z-10">
        
        <div className="text-center mb-10">
          <h1 className="text-sm font-semibold tracking-widest text-[#00695C] uppercase mb-2 bg-[#00695C]/10 inline-block px-4 py-1.5 rounded-full">Detailed Report</h1>
          <h2 className="text-4xl text-[#091E16] font-['Playfair_Display'] mt-4">Session Details</h2>
        </div>

        <div className="bg-white/80 backdrop-blur-xl rounded-[2rem] p-8 md:p-10 shadow-[0_20px_60px_rgba(0,105,92,0.08)] border border-white/80 mb-10">
          
          <div className="mb-8 pb-8 border-b border-gray-200">
            <h3 className="text-xl font-['Playfair_Display'] text-[#00695C] mb-6 flex items-center"><Brain className="w-5 h-5 mr-2 opacity-70"/> Context & Assessment Answers</h3>
            <DetailRow label="Date & Time" value={new Date(session.date).toLocaleString()} icon={Calendar} />
            <DetailRow label="Current State (Q1)" value={session.currentEmotion} icon={Brain} />
            {session.energyLevel && <DetailRow label="Energy Level (Q2)" value={session.energyLevel} icon={Clock} />}
            <DetailRow label="Desired Feeling (Q3)" value={session.desiredFeeling} icon={Smile} />
            {session.durationFeeling && <DetailRow label="Feeling Duration (Q4)" value={session.durationFeeling} icon={Clock} />}
          </div>
          <div className="mb-8 pb-8 border-b border-gray-200">
            <h3 className="text-xl font-['Playfair_Display'] text-[#00695C] mb-6 flex items-center"><Music className="w-5 h-5 mr-2 opacity-70"/> Match & Recommendation</h3>
            {session.combinationId && <DetailRow label="Scoring Record ID" value={`#${session.combinationId}`} icon={CheckCircle} />}
            <DetailRow label="Recommended Emotion" value={session.matchedEmotion} icon={CheckCircle} />
            <DetailRow label="Highest Final Score" value={`${session.matchPercentage}%`} icon={Star} />
            <DetailRow label="Raga Played" value={session.raga || 'In Progress'} icon={Music} />
            <DetailRow label="Listening Duration" value={formatDuration(session.listeningDuration)} icon={Clock} />
            {session.audioCompletionStatus && (
              <DetailRow
                label="Audio Status"
                value={session.audioCompletionStatus === 'natural' ? 'Completed Full Track' : 'Ended Early'}
                icon={CheckCircle}
              />
            )}
          </div>
          {session.scores && (
            <div className="mb-8 pb-8 border-b border-gray-200">
              <h3 className="text-xl font-['Playfair_Display'] text-[#00695C] mb-6 flex items-center"><Star className="w-5 h-5 mr-2 opacity-70"/> Assessment Dimension Scores</h3>
              <DetailRow label="Focus" value={`${session.scores.Focus} / 100`} icon={Star} />
              <DetailRow label="Energy" value={`${session.scores.Energy} / 100`} icon={Star} />
              <DetailRow label="Happiness" value={`${session.scores.Happiness} / 100`} icon={Star} />
              <DetailRow label="Emotional Balance" value={`${session.scores['Emotional Balance']} / 100`} icon={Star} />
              <DetailRow label="Relaxation" value={`${session.scores.Relaxation} / 100`} icon={Star} />
              <DetailRow label="Motivation" value={`${session.scores.Motivation} / 100`} icon={Star} />
            </div>
          )}
          <div>
            <h3 className="text-xl font-['Playfair_Display'] text-[#00695C] mb-6 flex items-center"><Star className="w-5 h-5 mr-2 opacity-70"/> Outcomes</h3>
            <DetailRow label="Mood Before" value={session.moodBefore ? `${session.moodBefore}/5` : 'Unavailable'} icon={Smile} />
            <DetailRow label="Mood After" value={session.moodAfter ? `${session.moodAfter}/5` : 'Unavailable'} icon={Smile} />
            <DetailRow label="Mood Improvement" value={moodImprovementDisplay} icon={Smile} />
            <DetailRow label="Music Helpfulness" value={`${session.musicHelpfulness}/5`} icon={Star} />
            <DetailRow label="Raga Effectiveness" value={`${session.ragaEffectiveness}/5`} icon={Star} />
            <DetailRow label="Overall Experience" value={`${session.overallExperience}/5`} icon={Star} />
            <DetailRow label="Overall Rating" value={`${calculatedRating}/5`} icon={Star} />
          </div>
        </div>

        <div className="flex justify-center">
          <Button size="lg" onClick={() => navigate('/history')} className="px-12 shadow-lg bg-[#00695C] hover:bg-[#004D40] text-white">
            Continue to History →
          </Button>
        </div>

      </div>
    </PageTransition>
  );
}
