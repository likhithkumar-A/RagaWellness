import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, Calendar, ArrowRight, Activity, Star } from 'lucide-react';
import PageTransition from '../components/layout/PageTransition';
import { Button } from '../components/ui/Button';
import { storage } from '../utils/storage';
import { WellnessSession } from '../types';

export default function History() {
  const navigate = useNavigate();
  const [sessions, setSessions] = useState<WellnessSession[]>([]);
  const currentUser = storage.getCurrentUser();
  const currentUserId = currentUser?.id;

  useEffect(() => {
    if (currentUserId) {
      if (currentUserId === 'guest') {
        // Just show guest's sessions (which is temporary for that session only)
        setSessions(storage.getSessions('guest').filter(s => s.completed));
      } else {
        setSessions(storage.getSessions(currentUserId).filter(s => s.completed));
      }
    } else {
      navigate('/auth');
    }
  }, [currentUserId, navigate]);

  if (!currentUser) return null;

  if (currentUser.id === 'guest' && sessions.length === 0) {
    return (
      <PageTransition className="pt-24 pb-32 px-6 flex flex-col items-center justify-center min-h-screen text-center bg-gradient-to-br from-[#F5F9FA] via-[#E2F0EB] to-[#FAFAF5]">
        <Activity className="w-20 h-20 text-gray-300 mb-6 drop-shadow-md" />
        <h2 className="text-2xl text-[var(--color-rw-dark)] mb-6 font-medium">Please log in to view your complete history.</h2>
        <Button size="lg" onClick={() => navigate('/auth')}>Login / Sign Up</Button>
      </PageTransition>
    );
  }

  return (
    <PageTransition className="pt-24 pb-32 px-6 max-w-6xl mx-auto relative min-h-screen">
      
      {/* Decorative background elements */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#E0F2F1] via-[#F1F8E9] to-[#FFF3E0] -z-20" />
      <div className="absolute top-[-10%] right-[-10%] w-[600px] h-[600px] bg-gradient-to-br from-[#B2DFDB]/60 to-transparent rounded-full blur-[100px] mix-blend-multiply -z-10" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-gradient-to-tr from-[#FFF9C4]/50 to-[#C8E6C9]/40 rounded-full blur-[120px] mix-blend-multiply -z-10" />
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/noise-lines.png')] opacity-[0.03] pointer-events-none -z-10"></div>

      <div className="flex flex-col md:flex-row md:items-center justify-between mb-12 relative z-10">
        <div>
          <h1 className="text-4xl md:text-5xl text-[#091E16] font-['Playfair_Display'] mb-3">Your Wellness Journey</h1>
          <p className="text-gray-600 text-lg">Review your past sessions and emotional growth.</p>
        </div>
      </div>

      {sessions.length === 0 ? (
        <div className="bg-white/80 backdrop-blur-xl p-16 rounded-[2.5rem] text-center border border-white/80 shadow-[0_20px_60px_rgba(0,105,92,0.08)] relative z-10">
          <Clock className="w-20 h-20 text-[#00695C]/40 mx-auto mb-6" />
          <h2 className="text-3xl text-[#091E16] mb-3 font-['Playfair_Display']">No sessions yet</h2>
          <p className="text-gray-600 mb-10 text-lg">Your wellness journey will appear here after your first completed session.</p>
          <Button size="lg" onClick={() => navigate('/assessment')} className="bg-[#00695C] text-white hover:bg-[#004D40]">Start Your First Session →</Button>
        </div>
      ) : (
        <div className="bg-white/90 backdrop-blur-xl rounded-[2rem] overflow-hidden shadow-[0_20px_60px_rgba(0,105,92,0.08)] border border-white/80 relative z-10">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[800px]">
              <thead>
                <tr className="bg-gradient-to-r from-[#E0F2F1] to-[#F1F8E9] border-b border-[#00695C]/10">
                  <th className="p-6 font-semibold text-[#00695C] text-sm uppercase tracking-widest text-center w-20">S.No.</th>
                  <th className="p-6 font-semibold text-[#00695C] text-sm uppercase tracking-widest">Date</th>
                  <th className="p-6 font-semibold text-[#00695C] text-sm uppercase tracking-widest">Emotion</th>
                  <th className="p-6 font-semibold text-[#00695C] text-sm uppercase tracking-widest">Raga</th>
                  <th className="p-6 font-semibold text-[#00695C] text-sm uppercase tracking-widest">Listening Time</th>
                  <th className="p-6 font-semibold text-[#00695C] text-sm uppercase tracking-widest">Mood Change</th>
                  <th className="p-6 font-semibold text-[#00695C] text-sm uppercase tracking-widest">Overall Rating</th>
                  <th className="p-6 font-semibold text-[#00695C] text-sm uppercase tracking-widest text-center">Action</th>
                </tr>
              </thead>
              <tbody>
                {sessions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map((session, index) => {
                  const rating = session.overallRating !== undefined
                    ? session.overallRating.toFixed(1)
                    : (session.moodAfter && session.musicHelpfulness && session.ragaEffectiveness && session.overallExperience)
                    ? ((session.moodAfter + session.musicHelpfulness + session.ragaEffectiveness + session.overallExperience) / 4).toFixed(1)
                    : session.overallExperience !== undefined && session.overallExperience !== null
                    ? `${session.overallExperience}.0`
                    : null;

                  const hasMoodData = Boolean(session.moodBefore && session.moodAfter);
                  const moodDiff = hasMoodData
                    ? (session.moodImprovement !== undefined ? session.moodImprovement : (session.moodAfter! - session.moodBefore!))
                    : null;

                  const formatListeningDuration = (seconds?: number | null) => {
                    if (seconds === undefined || seconds === null || seconds <= 0) return '0s';
                    const m = Math.floor(seconds / 60);
                    const s = Math.round(seconds % 60);
                    if (m === 0) return `${s}s`;
                    return `${m}m ${s.toString().padStart(2, '0')}s`;
                  };

                  return (
                    <tr 
                      key={session.id} 
                      onClick={() => navigate(`/session/${session.id}`)}
                      className="border-b border-gray-100/50 hover:bg-[#F9FCFB] transition-colors cursor-pointer group"
                    >
                      <td className="p-6 text-center text-gray-400 font-medium">
                        {String(index + 1).padStart(2, '0')}
                      </td>
                      <td className="p-6">
                        <div className="flex items-center space-x-3">
                          <Calendar className="w-5 h-5 text-[#00695C]/70" />
                          <span className="text-[#091E16] font-medium">
                            {new Date(session.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                          </span>
                        </div>
                      </td>
                      <td className="p-6">
                        <span className="inline-block px-4 py-1.5 bg-[#00695C]/5 text-[#00695C] rounded-full text-sm font-medium border border-[#00695C]/10">
                          {session.matchedEmotion || session.currentEmotion}
                        </span>
                      </td>
                      <td className="p-6 text-[#00695C] font-medium tracking-wide">
                        {session.raga}
                      </td>
                      <td className="p-6">
                        <div className="flex items-center space-x-1.5 text-gray-700 font-medium text-sm">
                          <Clock className="w-4 h-4 text-[#00695C]/70" />
                          <span>{formatListeningDuration(session.listeningDuration)}</span>
                        </div>
                      </td>
                      <td className="p-6">
                        {moodDiff !== null ? (
                          <span className={`inline-flex items-center px-3 py-1 font-semibold text-sm rounded-full border ${
                            moodDiff > 0
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : moodDiff < 0
                              ? 'bg-rose-50 text-rose-700 border-rose-200'
                              : 'bg-gray-100 text-gray-700 border-gray-200'
                          }`}>
                            {moodDiff > 0 ? `+${moodDiff}` : moodDiff}
                          </span>
                        ) : (
                          <span className="text-gray-400 text-xs italic">
                            Mood change unavailable
                          </span>
                        )}
                      </td>
                      <td className="p-6">
                        {rating !== null ? (
                          <div className="flex items-center space-x-1.5 bg-[#FFF9C4]/50 text-[#F57F17] px-3 py-1.5 rounded-full w-max border border-[#FFF59D]">
                            <span className="font-semibold">{rating}/5</span>
                            <Star className="w-4 h-4 fill-[#FBC02D] text-[#FBC02D]" />
                          </div>
                        ) : (
                          <span className="text-gray-400 text-sm">-</span>
                        )}
                      </td>
                      <td className="p-6 text-center">
                        <button 
                          onClick={(e) => { e.stopPropagation(); navigate(`/session/${session.id}`); }}
                          className="text-gray-400 group-hover:text-white transition-colors p-2.5 rounded-full group-hover:bg-[#00695C] shadow-sm group-hover:shadow-md mx-auto block"
                          aria-label="View Session Details"
                        >
                          <ArrowRight className="w-5 h-5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Back to Home Button at the bottom */}
      <div className="flex justify-center mt-12 relative z-10">
        <Button size="lg" onClick={() => navigate('/home')} className="px-10 shadow-lg bg-white text-[#00695C] border border-[#00695C]/20 hover:bg-[#F1F8E9]">
          Back to Home
        </Button>
      </div>

    </PageTransition>
  );
}
