import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  ChevronDown,
  ChevronUp,
  HelpCircle,
  BookOpenCheck,
  ArrowLeft,
  Brain,
  ShieldCheck,
  Music,
  UserCheck,
  Clock,
  Sparkles,
  AlertCircle
} from 'lucide-react';
import PageTransition from '../components/layout/PageTransition';

export default function Help() {
  const navigate = useNavigate();
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs = [
    {
      q: "How does RagaWellness work?",
      a: "RagaWellness connects Indian classical Carnatic music with emotional well-being. You complete a brief 4-question assessment along with a baseline mood rating (1 to 5 stars). Our system evaluates your answers across six emotional wellness dimensions (Focus, Energy, Happiness, Emotional Balance, Relaxation, Motivation) and recommends a classical raga tailored to your current state, complete with a calming breathing exercise."
    },
    {
      q: "Who validates the raga recommendations and creates the music?",
      a: "RagaWellness recommendations, emotional mappings, and music are guided, reviewed, and validated by a single dedicated professional who is both a qualified psychologist and a certified music therapist with over 17 years of experience. This professional provides emotional and psychological guidance, studies and recommends ragas aligned with emotional intentions, and creates original music recordings specifically for RagaWellness. Importantly, the professional does NOT access individual users' personal information, assessment answers, mood ratings, or history."
    },
    {
      q: "Are audio recordings available for every raga?",
      a: "Some raga recordings are currently available in the application, and remaining recordings may be added in the future as original tracks are recorded and reviewed. When a raga does not yet have an individual recording assigned, the player clearly displays 'Audio coming soon' and the Play button remains disabled until its recording is published."
    },
    {
      q: "Is RagaWellness a substitute for medical or psychological therapy?",
      a: "No. RagaWellness provides music-based wellness experiences using raga recommendations that have been reviewed and validated by a psychologist and a music therapist to support relaxation, emotional awareness, focus, and general well-being. Professional review does not guarantee a particular result or establish that every recommendation is clinically proven to diagnose, treat, cure, or prevent any medical or mental health condition. Individual experiences vary. It must never substitute for individualized medical advice, clinical psychotherapy, psychiatric care, or physician diagnosis."
    },
    {
      q: "What is the difference between an Account and Guest Mode?",
      a: "Registered accounts allow you to log in, view your User Profile, and permanently retain your session history and mood improvement trends across visits. In Guest Mode, you can freely take assessments and listen to ragas, but you cannot access the User Profile or permanently save or retrieve previous sessions once you close your session or browser tab."
    },
    {
      q: "Can I delete my account from the application?",
      a: "The User Profile page provides a secure Logout function. There is no automated in-app 'Delete Account' button in the user profile. If you wish to remove stored session data from your device, you can log out and clear your browser cookies and site data."
    },
    {
      q: "What should I do if I forget my password?",
      a: "On the Login screen, click the 'Forgot password?' link underneath the password input field. Enter your registered email address and submit the request. If the email is registered, a secure, time-limited, single-use password reset link will be sent to your inbox to allow you to set a new password."
    },
    {
      q: "How does mood tracking and the rating system work?",
      a: "During the assessment, Question 5 asks you to rate your baseline mood (Mood Before) on a scale of 1 to 5 stars. After listening to your raga, the feedback screen asks you to rate your post-listening mood (Mood After) from 1 to 5 stars, along with music helpfulness and raga effectiveness. The results page compares your before-and-after ratings to calculate your personal mood improvement score."
    },
    {
      q: "What happens if I stop or finish a session early?",
      a: "RagaWellness accurately measures the actual duration (in seconds) that you spent actively listening. If you need to stop early, simply click 'Finish Session'. Your session will record as 'Session Ended Early' while preserving your exact listened seconds and allowing you to record your mood feedback."
    },
    {
      q: "How do I access the Complete User Guide?",
      a: "You can click 'Complete User Guide' in the three-dot navigation menu (⋮) located in the upper-right corner of any screen, or click the link at the bottom of this page. The guide explains every screen, button, and calculation step-by-step."
    }
  ];

  return (
    <PageTransition className="pt-24 pb-32 px-4 sm:px-6 max-w-4xl mx-auto text-[#091E16]">
      {/* Top Header & Breadcrumb */}
      <div className="flex items-center justify-between mb-8">
        <button
          onClick={() => navigate('/home')}
          className="inline-flex items-center space-x-2 text-sm font-medium text-[var(--color-rw-primary)] hover:text-[var(--color-rw-dark)] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </button>

        <span className="text-xs font-medium text-[var(--color-rw-primary)] bg-[var(--color-rw-mint)] px-3.5 py-1 rounded-full border border-[var(--color-rw-primary)]/20">
          Support & FAQ
        </span>
      </div>

      {/* Hero */}
      <div className="text-center mb-12">
        <div className="w-16 h-16 rounded-3xl bg-[var(--color-rw-primary)] text-white flex items-center justify-center mx-auto mb-4 shadow-lg shadow-[var(--color-rw-primary)]/20">
          <HelpCircle className="w-8 h-8" />
        </div>
        <h1 className="text-3xl md:text-5xl text-[var(--color-rw-dark)] font-['Playfair_Display'] mb-3">
          Help & Frequently Asked Questions
        </h1>
        <p className="text-[var(--color-rw-text-sec)] text-base md:text-lg max-w-2xl mx-auto font-light leading-relaxed">
          Find clear answers to common questions about raga recommendations, listening sessions, professional validation, and account features.
        </p>
      </div>

      {/* Accordion List */}
      <div className="space-y-4 mb-12">
        {faqs.map((faq, i) => {
          const isOpen = openIndex === i;
          return (
            <div 
              key={i} 
              className={`bg-white rounded-2xl border transition-all duration-200 overflow-hidden ${
                isOpen 
                  ? 'border-[var(--color-rw-primary)] shadow-sm ring-1 ring-[var(--color-rw-primary)]/20' 
                  : 'border-gray-200 hover:border-[var(--color-rw-mint)]'
              }`}
            >
              <button
                onClick={() => setOpenIndex(isOpen ? null : i)}
                className="w-full flex items-center justify-between p-6 text-left outline-none cursor-pointer"
                aria-expanded={isOpen}
              >
                <span className={`font-medium text-base pr-4 ${isOpen ? 'text-[var(--color-rw-primary)]' : 'text-[var(--color-rw-dark)]'}`}>
                  {faq.q}
                </span>
                <div className={`p-1 rounded-full shrink-0 ${isOpen ? 'bg-[var(--color-rw-mint)] text-[var(--color-rw-primary)]' : 'text-gray-400'}`}>
                  {isOpen ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                </div>
              </button>
              
              <AnimatePresence>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden"
                  >
                    <div className="p-6 pt-0 text-[var(--color-rw-text-sec)] font-light leading-relaxed text-sm md:text-base border-t border-gray-50 mt-1">
                      {faq.a}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>

      {/* Wellness & Professional Notice Box */}
      <div className="p-6 rounded-3xl bg-amber-50/80 border border-amber-200 mb-10 text-sm">
        <div className="flex items-start space-x-3">
          <AlertCircle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
          <div className="space-y-1.5 text-amber-900 font-light leading-relaxed">
            <h4 className="font-semibold text-amber-950 text-sm">Professional Review and Wellness Disclaimer</h4>
            <p className="text-xs">
              RagaWellness provides music-based wellness experiences using raga recommendations that have been reviewed and validated by a psychologist and a music therapist. These recommendations are designed to support relaxation, emotional awareness, focus, and general well-being.
            </p>
            <p className="text-xs">
              Professional review does not guarantee a particular result or establish that every recommendation is clinically proven to diagnose, treat, cure, or prevent a medical or mental health condition. Individual experiences may vary. Not a substitute for professional mental health diagnosis, clinical psychotherapy, or psychiatric treatment.
            </p>
          </div>
        </div>
      </div>

      {/* Link to Full User Guide */}
      <div className="p-8 bg-white rounded-3xl border border-[var(--color-rw-mint)] shadow-sm text-center">
        <h3 className="text-lg font-semibold text-[var(--color-rw-dark)] mb-2 flex items-center justify-center space-x-2">
          <BookOpenCheck className="w-5 h-5 text-[var(--color-rw-primary)]" />
          <span>Need a step-by-step walkthrough of every screen?</span>
        </h3>
        <p className="text-sm text-[var(--color-rw-text-sec)] font-light mb-6 max-w-xl mx-auto">
          Explore our Complete User Guide for a detailed walkthrough of each screen, assessment question, and music player control.
        </p>
        <div className="flex flex-wrap gap-4 justify-center">
          <button
            onClick={() => navigate('/user-guide')}
            className="inline-flex items-center space-x-2 px-6 py-3 rounded-full bg-[var(--color-rw-primary)] text-white text-sm font-medium hover:bg-[var(--color-rw-dark)] transition-colors cursor-pointer shadow-sm"
          >
            <BookOpenCheck className="w-4 h-4" />
            <span>Open Complete User Guide →</span>
          </button>
          <button
            onClick={() => navigate('/raga-guide')}
            className="inline-flex items-center space-x-2 px-6 py-3 rounded-full bg-white text-[var(--color-rw-primary)] border border-[var(--color-rw-primary)]/30 text-sm font-medium hover:bg-[var(--color-rw-mint-light)] transition-colors cursor-pointer"
          >
            <span>Explore Carnatic Ragas</span>
          </button>
        </div>
      </div>
    </PageTransition>
  );
}
