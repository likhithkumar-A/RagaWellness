import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  ArrowUp,
  BookOpenCheck,
  Compass,
  CheckCircle2,
  Sparkles,
  Target,
  Zap,
  Smile,
  Scale,
  Leaf,
  Flame,
  Music,
  Play,
  Pause,
  Clock,
  History,
  Star,
  Shield,
  FileText,
  User,
  LogIn,
  KeyRound,
  HelpCircle,
  ExternalLink,
  ChevronRight,
  List,
  AlertCircle,
  Heart,
  Volume2
} from 'lucide-react';
import PageTransition from '../components/layout/PageTransition';
import { Button } from '../components/ui/Button';

interface TOCItem {
  id: string;
  number: string;
  title: string;
}

const TOC_SECTIONS: TOCItem[] = [
  { id: 'about-ragawellness', number: '1', title: 'About RagaWellness' },
  { id: 'getting-started', number: '2', title: 'Getting Started (Welcome, Login & Guest Mode)' },
  { id: 'home-page', number: '3', title: 'Home Page & Emotion Tree' },
  { id: 'emotional-assessment', number: '4', title: 'Emotional Assessment' },
  { id: 'wellness-match', number: '5', title: 'Wellness Match & Dimension Analysis' },
  { id: 'raga-recommendation', number: '6', title: 'Preparation & Raga Recommendation' },
  { id: 'music-player', number: '7', title: 'Music Player & Listening Tracking' },
  { id: 'session-completion', number: '8', title: 'Session Completion (Full vs Early Finish)' },
  { id: 'feedback', number: '9', title: 'Feedback & Experience Ratings' },
  { id: 'results', number: '10', title: 'Session Results & Mood Tracking' },
  { id: 'history', number: '11', title: 'Session History' },
  { id: 'session-details', number: '12', title: 'Session Details Report' },
  { id: 'explore-carnatic-ragas', number: '13', title: 'Explore Carnatic Ragas Guide' },
  { id: 'about-us', number: '14', title: 'About Us Page' },
  { id: 'privacy-terms', number: '15', title: 'Privacy Policy & Terms and Conditions' },
  { id: 'login-guest-storage', number: '16', title: 'Account Types & Server Session Security' },
  { id: 'faq', number: '17', title: 'Frequently Asked Questions (FAQ)' },
];

export default function UserGuide() {
  const navigate = useNavigate();
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [activeSection, setActiveSection] = useState('about-ragawellness');

  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 400);

      // Determine active section based on scroll position
      const scrollPosition = window.scrollY + 200;
      for (const section of TOC_SECTIONS) {
        const el = document.getElementById(section.id);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPosition >= top && scrollPosition < top + height) {
            setActiveSection(section.id);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <PageTransition className="pt-24 pb-32 px-4 sm:px-6 max-w-5xl mx-auto text-[#091E16]">
      {/* Top Header & Breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <button
          onClick={() => navigate('/home')}
          className="inline-flex items-center space-x-2 text-sm font-medium text-[var(--color-rw-primary)] hover:text-[var(--color-rw-dark)] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </button>

        <div className="flex items-center space-x-2 text-xs text-[var(--color-rw-text-sec)]">
          <span>RagaWellness</span>
          <ChevronRight className="w-3 h-3" />
          <span className="text-[var(--color-rw-primary)] font-medium">Complete User Guide</span>
        </div>
      </div>

      {/* Hero Banner */}
      <div className="text-center mb-12">
        <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold uppercase tracking-wider mb-4 shadow-sm">
          <BookOpenCheck className="w-4 h-4 text-emerald-600" />
          <span>Step-by-Step Platform Manual</span>
        </div>
        <h1 className="text-4xl md:text-5xl font-['Playfair_Display'] text-[var(--color-rw-dark)] tracking-tight mb-4">
          Complete User Guide
        </h1>
        <p className="text-lg md:text-xl text-[var(--color-rw-text-sec)] max-w-3xl mx-auto font-light leading-relaxed">
          Welcome to RagaWellness. This guide explains every feature, screen, and button in simple English so you can comfortably navigate your musical wellness journey.
        </p>
      </div>

      {/* TABLE OF CONTENTS */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-[var(--color-rw-mint)] mb-14">
        <div className="flex items-center space-x-3 mb-6 pb-4 border-b border-gray-100">
          <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center text-emerald-800">
            <List className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-['Playfair_Display'] font-semibold text-[var(--color-rw-dark)]">
              Table of Contents
            </h2>
            <p className="text-xs text-gray-500 font-light">
              Click any section below to jump directly to its instructions
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
          {TOC_SECTIONS.map((sec) => (
            <button
              key={sec.id}
              onClick={() => scrollToSection(sec.id)}
              className={`flex items-center space-x-3 p-2.5 rounded-xl text-left transition-colors cursor-pointer ${
                activeSection === sec.id
                  ? 'bg-[var(--color-rw-mint-light)] text-[var(--color-rw-primary)] font-medium'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-[var(--color-rw-dark)]'
              }`}
            >
              <span className="w-6 h-6 rounded-full bg-emerald-50 text-emerald-800 text-xs font-bold flex items-center justify-center shrink-0 border border-emerald-200">
                {sec.number}
              </span>
              <span className="truncate">{sec.title}</span>
            </button>
          ))}
        </div>
      </div>

      {/* CONTENT SECTIONS */}
      <div className="space-y-12">
        {/* SECTION 1: ABOUT RAGAWELLNESS */}
        <section id="about-ragawellness" className="bg-white rounded-3xl p-8 md:p-10 shadow-sm border border-[var(--color-rw-mint)] scroll-mt-24">
          <div className="flex items-center space-x-3 mb-4">
            <span className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-800 text-sm font-bold flex items-center justify-center">
              1
            </span>
            <h2 className="text-2xl md:text-3xl font-['Playfair_Display'] text-[var(--color-rw-dark)]">
              About RagaWellness
            </h2>
          </div>

          <div className="space-y-4 text-[var(--color-rw-text-sec)] font-light leading-relaxed text-base">
            <p>
              <strong>RagaWellness</strong> is a music-based wellness platform that connects the ancient melodic traditions of Indian classical music—specifically <strong>Carnatic classical music</strong>—with modern emotional well-being practices.
            </p>
            <p>
              In classical music, a <em>Raga</em> is not just an ordinary tune; it is a structured melodic framework governed by specific musical notes (swaras), ascending and descending pathways (arohana and avarohana), and natural emotional resonances (rasas). Different ragas evoke different emotional states, from calming an overactive mind to sparking motivation.
            </p>
            <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-100 text-emerald-900 text-sm">
              <p className="font-medium mb-1 flex items-center space-x-2">
                <Sparkles className="w-4 h-4 text-emerald-700" />
                <span>Professional Review & Healthcare Disclaimer</span>
              </p>
              <p className="font-light text-xs leading-relaxed">
                RagaWellness recommendations, emotional mappings, and original music recordings are guided, reviewed, and validated by a single qualified professional who is both an experienced psychologist and a certified music therapist with over 17 years of experience. The professional creates original music recordings for RagaWellness (some recordings are currently available, and remaining recordings may be added in the future). Importantly, the professional does not access individual users&apos; personal information, assessment answers, mood ratings, or history. Professional review does not guarantee a particular result or establish that every recommendation is clinically proven to diagnose, treat, cure, or prevent any medical or mental health condition. RagaWellness is a wellness-support platform, not a substitute for professional mental health diagnosis, medical advice, psychotherapy, or psychiatric treatment.
              </p>
            </div>
          </div>
        </section>

        {/* SECTION 2: GETTING STARTED */}
        <section id="getting-started" className="bg-white rounded-3xl p-8 md:p-10 shadow-sm border border-[var(--color-rw-mint)] scroll-mt-24">
          <div className="flex items-center space-x-3 mb-4">
            <span className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-800 text-sm font-bold flex items-center justify-center">
              2
            </span>
            <h2 className="text-2xl md:text-3xl font-['Playfair_Display'] text-[var(--color-rw-dark)]">
              Getting Started
            </h2>
          </div>

          <div className="space-y-6 text-[var(--color-rw-text-sec)] font-light leading-relaxed text-base">
            <div>
              <h3 className="text-lg font-semibold text-[var(--color-rw-dark)] mb-2">Step 1: The Welcome Screen</h3>
              <p>
                When you first open RagaWellness (at <code>/welcome</code> or <code>/</code>), you will see the serene welcome screen displaying our motto: <em>“The right music can change your mood, calm your mind and heal your soul.”</em>
              </p>
              <ul className="mt-2 space-y-1 text-sm list-disc list-inside">
                <li><strong>Where to click:</strong> Click the large green <strong>“Get Started →”</strong> button in the center.</li>
                <li><strong>What happens next:</strong> You will be taken to the Authentication page (<code>/auth</code>).</li>
              </ul>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-[var(--color-rw-dark)] mb-2">Step 2: Choosing Your Account Option</h3>
              <p>On the Authentication screen, you have three distinct choices:</p>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-3">
                <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200 text-sm">
                  <div className="flex items-center space-x-2 font-semibold text-[var(--color-rw-dark)] mb-1">
                    <LogIn className="w-4 h-4 text-emerald-700" />
                    <span>Option A: Login</span>
                  </div>
                  <p className="text-xs text-gray-600 mb-2">
                    For returning users. Enter your registered email address and password, then click <strong>“Login”</strong>.
                  </p>
                  <p className="text-xs text-gray-500">
                    If you forget your password, click the <em>“Forgot password?”</em> link to receive a secure reset link.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200 text-sm">
                  <div className="flex items-center space-x-2 font-semibold text-[var(--color-rw-dark)] mb-1">
                    <User className="w-4 h-4 text-emerald-700" />
                    <span>Option B: Sign Up</span>
                  </div>
                  <p className="text-xs text-gray-600 mb-2">
                    Click <strong>“Sign up”</strong> to create a new profile. Fill in your Full Name, Date of Birth, Email, and create a secure password.
                  </p>
                  <p className="text-xs text-gray-500">
                    The real-time password meter requires a combination of uppercase, lowercase, numbers, and symbols.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200 text-sm">
                  <div className="flex items-center space-x-2 font-semibold text-[var(--color-rw-dark)] mb-1">
                    <Compass className="w-4 h-4 text-emerald-700" />
                    <span>Option C: Guest Mode</span>
                  </div>
                  <p className="text-xs text-gray-600 mb-2">
                    Want to try RagaWellness right away? Click <strong>“Continue as Guest”</strong>.
                  </p>
                  <p className="text-xs text-gray-500">
                    Guest mode lets you immediately take assessments, listen to ragas, and view results without creating an account. Note: Guest users cannot access the User Profile or permanently save or retrieve previous sessions after closing the session or browser window.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 3: HOME PAGE */}
        <section id="home-page" className="bg-white rounded-3xl p-8 md:p-10 shadow-sm border border-[var(--color-rw-mint)] scroll-mt-24">
          <div className="flex items-center space-x-3 mb-4">
            <span className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-800 text-sm font-bold flex items-center justify-center">
              3
            </span>
            <h2 className="text-2xl md:text-3xl font-['Playfair_Display'] text-[var(--color-rw-dark)]">
              Home Page & Emotion Tree
            </h2>
          </div>

          <div className="space-y-4 text-[var(--color-rw-text-sec)] font-light leading-relaxed text-base">
            <p>
              Once you enter the application, you arrive at the main <strong>Home Page</strong> (<code>/home</code>).
            </p>
            
            <div className="space-y-3">
              <h3 className="text-lg font-semibold text-[var(--color-rw-dark)]">Key Features on the Home Screen:</h3>
              <ul className="space-y-2 text-sm">
                <li className="flex items-start space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>The Emotion Ring:</strong> A soothing circular layout showcasing the 6 core wellness intentions: Focus, Energy, Happiness, Emotional Balance, Relaxation, and Motivation.</span>
                </li>
                <li className="flex items-start space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>Last Listened Badge:</strong> If you have completed a previous session, the center of the ring will remind you of the emotion you last listened to.</span>
                </li>
                <li className="flex items-start space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>Three-Dot Menu:</strong> In the upper-right corner, click the three vertical dots (<code>⋮</code>) at any time to open the global navigation dropdown.</span>
                </li>
                <li className="flex items-start space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>Begin Assessment Button:</strong> The large green button labeled <strong>“Begin Assessment →”</strong>.</span>
                </li>
              </ul>
            </div>

            <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 text-xs text-gray-700">
              <strong>Starting a Session:</strong> To start your first musical session, click <strong>“Begin Assessment →”</strong>. This opens the assessment screen where you can tell the system how you currently feel.
            </div>
          </div>
        </section>

        {/* SECTION 4: EMOTIONAL ASSESSMENT */}
        <section id="emotional-assessment" className="bg-white rounded-3xl p-8 md:p-10 shadow-sm border border-[var(--color-rw-mint)] scroll-mt-24">
          <div className="flex items-center space-x-3 mb-4">
            <span className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-800 text-sm font-bold flex items-center justify-center">
              4
            </span>
            <h2 className="text-2xl md:text-3xl font-['Playfair_Display'] text-[var(--color-rw-dark)]">
              Emotional Assessment
            </h2>
          </div>

          <div className="space-y-4 text-[var(--color-rw-text-sec)] font-light leading-relaxed text-base">
            <p>
              The <strong>Emotional Assessment</strong> (<code>/assessment</code>) helps the system match you with the ideal raga. It contains four questions plus one baseline mood rating question in an easy-to-use accordion layout:
            </p>

            <div className="space-y-3">
              <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100 text-sm">
                <span className="font-semibold text-[var(--color-rw-dark)] block mb-1">Question 1: Current Emotion</span>
                <p className="text-xs text-gray-600 mb-1">
                  <em>“How are you feeling right now?”</em>
                </p>
                <p className="text-xs text-gray-500">
                  Select the label that best matches your present state: Distracted, Unfocused, Tiredness, Laziness, Sad, Unhappy, Upset, Unstable, Stressed, Anxious, Bored, or Uninspired.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100 text-sm">
                <span className="font-semibold text-[var(--color-rw-dark)] block mb-1">Question 2: Energy Level</span>
                <p className="text-xs text-gray-600 mb-1">
                  <em>“What is your current energy level?”</em>
                </p>
                <p className="text-xs text-gray-500">
                  Select your physical and mental stamina: Very Low, Low, Moderate, High, or Very High.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100 text-sm">
                <span className="font-semibold text-[var(--color-rw-dark)] block mb-1">Question 3: Desired Feeling</span>
                <p className="text-xs text-gray-600 mb-1">
                  <em>“What feeling would you like to cultivate?”</em>
                </p>
                <p className="text-xs text-gray-500">
                  Select your wellness intention: Focus, Energy, Happiness, Emotional Balance, Relaxation, or Motivation.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100 text-sm">
                <span className="font-semibold text-[var(--color-rw-dark)] block mb-1">Question 4: Duration of Feeling</span>
                <p className="text-xs text-gray-600 mb-1">
                  <em>“How long have you been feeling this way?”</em>
                </p>
                <p className="text-xs text-gray-500">
                  Choose the timeframe: Just now, Since this morning, Today, Yesterday, A few days ago, or More than a week.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-100 text-sm">
                <span className="font-semibold text-emerald-900 block mb-1">Question 5: Mood-Before Rating (1 to 5 Stars)</span>
                <p className="text-xs text-emerald-800 mb-1">
                  <em>“Rate your mood before listening”</em>
                </p>
                <p className="text-xs text-emerald-700">
                  Click on 1 to 5 stars (1 = Very unpleasant, 2 = Unpleasant, 3 = Neutral, 4 = Pleasant, 5 = Very pleasant). This establishes your baseline so RagaWellness can accurately measure your mood improvement after listening!
                </p>
              </div>
            </div>

            <div className="pt-2">
              <p className="text-sm">
                <strong>Where to click:</strong> After completing all five questions, click the green <strong>“Discover Your Raga →”</strong> button.
              </p>
              <p className="text-sm">
                <strong>What happens next:</strong> Your responses are calculated and you advance to the <strong>Wellness Match</strong> screen.
              </p>
            </div>
          </div>
        </section>

        {/* SECTION 5: WELLNESS MATCH */}
        <section id="wellness-match" className="bg-white rounded-3xl p-8 md:p-10 shadow-sm border border-[var(--color-rw-mint)] scroll-mt-24">
          <div className="flex items-center space-x-3 mb-4">
            <span className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-800 text-sm font-bold flex items-center justify-center">
              5
            </span>
            <h2 className="text-2xl md:text-3xl font-['Playfair_Display'] text-[var(--color-rw-dark)]">
              Wellness Match & Dimension Analysis
            </h2>
          </div>

          <div className="space-y-4 text-[var(--color-rw-text-sec)] font-light leading-relaxed text-base">
            <p>
              On the <strong>Wellness Match</strong> screen (<code>/match/:sessionId</code>), the system presents your personalized recommendation:
            </p>

            <ul className="space-y-2 text-sm">
              <li className="flex items-start space-x-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span><strong>Match Percentage:</strong> A circular badge shows how closely your psychological state correlates with the recommended emotion (e.g., <em>85% Match</em>).</span>
              </li>
              <li className="flex items-start space-x-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span><strong>Matched Emotion:</strong> The primary target frequency recommended for your mind (such as <em>Relaxation</em>, <em>Focus</em>, or <em>Emotional Balance</em>).</span>
              </li>
              <li className="flex items-start space-x-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span><strong>Emotion Dimension Analysis:</strong> A complete breakdown across all 6 core dimensions (Focus, Energy, Happiness, Emotional Balance, Relaxation, Motivation scored from 0 to 100).</span>
              </li>
            </ul>

            <div className="pt-2 space-y-1 text-sm">
              <p><strong>Available Actions:</strong></p>
              <p>• Click <strong>“Continue →”</strong> to proceed to the mindful breathing preparation screen.</p>
              <p>• Click <strong>“Edit Responses”</strong> if you wish to adjust any of your assessment answers.</p>
            </div>
          </div>
        </section>

        {/* SECTION 6: RAGA RECOMMENDATION */}
        <section id="raga-recommendation" className="bg-white rounded-3xl p-8 md:p-10 shadow-sm border border-[var(--color-rw-mint)] scroll-mt-24">
          <div className="flex items-center space-x-3 mb-4">
            <span className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-800 text-sm font-bold flex items-center justify-center">
              6
            </span>
            <h2 className="text-2xl md:text-3xl font-['Playfair_Display'] text-[var(--color-rw-dark)]">
              Preparation & Raga Recommendation
            </h2>
          </div>

          <div className="space-y-4 text-[var(--color-rw-text-sec)] font-light leading-relaxed text-base">
            <p>
              Before starting the music, RagaWellness helps calm your breathing and presents the specific raga matched to your needs.
            </p>

            <div className="p-4 rounded-2xl bg-teal-50/60 border border-teal-100 text-sm">
              <h4 className="font-semibold text-teal-900 mb-1 flex items-center space-x-2">
                <Leaf className="w-4 h-4 text-teal-700" />
                <span>Preparation Screen (Finding Your Center)</span>
              </h4>
              <p className="text-xs text-teal-800 leading-relaxed font-light">
                A brief 5-second introduction guides you to sit comfortably and close your eyes, followed by a 30-second animated breathing circle. Synchronizing your breath with this circle settles your autonomic nervous system so your mind is receptive to the raga.
              </p>
            </div>

            <p>
              Following preparation, you arrive at the <strong>Recommendation Page</strong> (<code>/recommendation/:sessionId</code>), which displays cards for the ragas paired with your target emotion.
            </p>

            <ul className="space-y-1 text-sm">
              <li><strong>Raga Name & Tagline:</strong> Displays the raga name (such as <em>Raga Yaman</em> or <em>Raga Bageshree</em>) and aesthetic qualities.</li>
              <li><strong>Scientific Explanation:</strong> Explains how the specific melodic intervals stimulate positive neurotransmitters, reduce cortisol, or anchor concentration.</li>
              <li><strong>Where to click:</strong> Click the green <strong>“Play Raga”</strong> button on your chosen card to enter the music player.</li>
            </ul>
          </div>
        </section>

        {/* SECTION 7: MUSIC PLAYER */}
        <section id="music-player" className="bg-white rounded-3xl p-8 md:p-10 shadow-sm border border-[var(--color-rw-mint)] scroll-mt-24">
          <div className="flex items-center space-x-3 mb-4">
            <span className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-800 text-sm font-bold flex items-center justify-center">
              7
            </span>
            <h2 className="text-2xl md:text-3xl font-['Playfair_Display'] text-[var(--color-rw-dark)]">
              Music Player & Listening Tracking
            </h2>
          </div>

          <div className="space-y-4 text-[var(--color-rw-text-sec)] font-light leading-relaxed text-base">
            <p>
              The <strong>Music Player</strong> (<code>/player/:sessionId</code>) provides a peaceful listening space with intuitive audio controls:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100">
                <span className="font-semibold text-[var(--color-rw-dark)] block mb-1">Play / Pause</span>
                <p className="text-xs text-gray-600">
                  Click the prominent central button (with the Play or Pause icon) to start or pause the recording at any time.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100">
                <span className="font-semibold text-[var(--color-rw-dark)] block mb-1">Real Listening Tracking</span>
                <p className="text-xs text-gray-600">
                  RagaWellness measures <em>actual seconds heard</em> rather than just slider position. Scrubbing forward will not falsely inflate your listening duration.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100">
                <span className="font-semibold text-[var(--color-rw-dark)] block mb-1">Volume & Mute</span>
                <p className="text-xs text-gray-600">
                  Use the speaker icon and volume slider below the player to set a comfortable listening volume.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100">
                <span className="font-semibold text-[var(--color-rw-dark)] block mb-1">Finish Session Early</span>
                <p className="text-xs text-gray-600">
                  Need to leave before the track completes? Click <strong>“Finish Session”</strong> at the bottom. Your listening time will be accurately saved.
                </p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-100 text-xs text-emerald-900">
              <strong>Natural Track Ending:</strong> When the audio recording reaches the very end on its own, the player automatically saves your listening duration, marks the session as naturally completed, and smoothly transitions to the completion screen!
            </div>
          </div>
        </section>

        {/* SECTION 8: SESSION COMPLETION */}
        <section id="session-completion" className="bg-white rounded-3xl p-8 md:p-10 shadow-sm border border-[var(--color-rw-mint)] scroll-mt-24">
          <div className="flex items-center space-x-3 mb-4">
            <span className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-800 text-sm font-bold flex items-center justify-center">
              8
            </span>
            <h2 className="text-2xl md:text-3xl font-['Playfair_Display'] text-[var(--color-rw-dark)]">
              Session Completion (Full vs Early Finish)
            </h2>
          </div>

          <div className="space-y-4 text-[var(--color-rw-text-sec)] font-light leading-relaxed text-base">
            <p>
              On the <strong>Session Complete</strong> screen (<code>/complete/:sessionId</code>), RagaWellness distinguishes between two outcomes:
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200">
                <div className="flex items-center space-x-2 text-emerald-800 font-semibold mb-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  <span>Full Track Completed</span>
                </div>
                <p className="text-xs text-emerald-900 leading-relaxed font-light">
                  If the recording reached the end naturally, you will see a green checkmark icon with the message <em>“Take a deep breath and notice how you feel.”</em> The button below says <strong>“Finish Session”</strong>.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-amber-50 border border-amber-200">
                <div className="flex items-center space-x-2 text-amber-800 font-semibold mb-2">
                  <Clock className="w-5 h-5 text-amber-600" />
                  <span>Session Ended Early</span>
                </div>
                <p className="text-xs text-amber-900 leading-relaxed font-light">
                  If you exited early, you will see an amber clock icon indicating that your listening session ended before the audio finished. Your exact listening duration (e.g. <em>45 seconds</em>) is preserved. The button reads <strong>“Continue to Feedback”</strong>.
                </p>
              </div>
            </div>

            <p className="text-sm">
              You can also click <strong>“Replay Raga”</strong> or <strong>“Try Another Raga”</strong> if you want more music before submitting your feedback.
            </p>
          </div>
        </section>

        {/* SECTION 9: FEEDBACK */}
        <section id="feedback" className="bg-white rounded-3xl p-8 md:p-10 shadow-sm border border-[var(--color-rw-mint)] scroll-mt-24">
          <div className="flex items-center space-x-3 mb-4">
            <span className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-800 text-sm font-bold flex items-center justify-center">
              9
            </span>
            <h2 className="text-2xl md:text-3xl font-['Playfair_Display'] text-[var(--color-rw-dark)]">
              Feedback & Experience Ratings
            </h2>
          </div>

          <div className="space-y-4 text-[var(--color-rw-text-sec)] font-light leading-relaxed text-base">
            <p>
              The <strong>Feedback</strong> page (<code>/feedback/:sessionId</code>) invites you to reflect on your experience through four simple 5-star rating questions:
            </p>

            <ol className="space-y-3 text-sm list-decimal list-inside">
              <li>
                <strong>“How would you rate your current mood?” (1 to 5 stars):</strong>
                <span className="block ml-6 text-xs text-gray-500 font-light mt-0.5">
                  This records your post-listening mood (Mood After) to measure how your emotional state shifted compared to your baseline.
                </span>
              </li>
              <li>
                <strong>“How helpful was this music for your emotional state?” (1 to 5 stars):</strong>
                <span className="block ml-6 text-xs text-gray-500 font-light mt-0.5">
                  Rates the immediate therapeutic comfort provided by the classical instruments and tones.
                </span>
              </li>
              <li>
                <strong>“How helpful was [raga name] for your wellness goal?” (1 to 5 stars):</strong>
                <span className="block ml-6 text-xs text-gray-500 font-light mt-0.5">
                  Measures whether the specific raga succeeded in fulfilling your intended goal (such as Relaxation or Focus).
                </span>
              </li>
              <li>
                <strong>“Overall, how would you rate your experience?” (1 to 5 stars):</strong>
                <span className="block ml-6 text-xs text-gray-500 font-light mt-0.5">
                  Your general evaluation of the session.
                </span>
              </li>
            </ol>

            <div className="pt-2">
              <p className="text-sm">
                <strong>Where to click:</strong> Click <strong>“Submit Feedback →”</strong> at the bottom.
              </p>
              <p className="text-sm">
                <strong>What happens next:</strong> Your overall rating and mood improvement are calculated, and you are taken to the <strong>Results</strong> screen.
              </p>
            </div>
          </div>
        </section>

        {/* SECTION 10: RESULTS */}
        <section id="results" className="bg-white rounded-3xl p-8 md:p-10 shadow-sm border border-[var(--color-rw-mint)] scroll-mt-24">
          <div className="flex items-center space-x-3 mb-4">
            <span className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-800 text-sm font-bold flex items-center justify-center">
              10
            </span>
            <h2 className="text-2xl md:text-3xl font-['Playfair_Display'] text-[var(--color-rw-dark)]">
              Session Results & Mood Tracking
            </h2>
          </div>

          <div className="space-y-4 text-[var(--color-rw-text-sec)] font-light leading-relaxed text-base">
            <p>
              The <strong>Results</strong> screen (<code>/result/:sessionId</code>) provides a transparent visual summary of your session:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-100">
                <span className="text-xs uppercase text-emerald-800 font-semibold block mb-1">Mood After</span>
                <span className="text-2xl font-bold font-['Playfair_Display'] text-emerald-950">1 - 5 / 5</span>
              </div>
              <div className="p-4 rounded-2xl bg-teal-50 border border-teal-100">
                <span className="text-xs uppercase text-teal-800 font-semibold block mb-1">Helpfulness</span>
                <span className="text-2xl font-bold font-['Playfair_Display'] text-teal-950">1 - 5 / 5</span>
              </div>
              <div className="p-4 rounded-2xl bg-blue-50 border border-blue-100">
                <span className="text-xs uppercase text-blue-800 font-semibold block mb-1">Effectiveness</span>
                <span className="text-2xl font-bold font-['Playfair_Display'] text-blue-950">1 - 5 / 5</span>
              </div>
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-100">
                <span className="text-xs uppercase text-amber-800 font-semibold block mb-1">Overall Rating</span>
                <span className="text-2xl font-bold font-['Playfair_Display'] text-amber-950">Average / 5</span>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-gray-200 shadow-sm">
              <h4 className="font-semibold text-[var(--color-rw-dark)] text-sm mb-2">Mood Improvement Comparison</h4>
              <p className="text-xs text-gray-600 leading-relaxed font-light mb-3">
                Shows your progression from <strong>Mood Before</strong> to <strong>Mood After</strong> with a calculated difference:
              </p>
              <div className="flex items-center space-x-6 text-sm font-medium">
                <div>Before: <span className="text-gray-500 font-mono">e.g. 2</span></div>
                <div>→</div>
                <div>After: <span className="text-emerald-700 font-mono">e.g. 4</span></div>
                <div>= <span className="text-emerald-700 font-bold font-mono">+2 Improvement</span></div>
              </div>
            </div>

            <p className="text-sm">
              <strong>Where to click:</strong> Click <strong>“View Full Details →”</strong> to see the complete archival record of this session.
            </p>
          </div>
        </section>

        {/* SECTION 11: HISTORY */}
        <section id="history" className="bg-white rounded-3xl p-8 md:p-10 shadow-sm border border-[var(--color-rw-mint)] scroll-mt-24">
          <div className="flex items-center space-x-3 mb-4">
            <span className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-800 text-sm font-bold flex items-center justify-center">
              11
            </span>
            <h2 className="text-2xl md:text-3xl font-['Playfair_Display'] text-[var(--color-rw-dark)]">
              Session History
            </h2>
          </div>

          <div className="space-y-4 text-[var(--color-rw-text-sec)] font-light leading-relaxed text-base">
            <p>
              The <strong>History</strong> page (<code>/history</code>) tracks your ongoing wellness journey over time:
            </p>

            <ul className="space-y-2 text-sm">
              <li><strong>How to open:</strong> Click the three-dot menu (<code>⋮</code>) in the top-right and select <strong>“History”</strong>.</li>
              <li><strong>What is shown:</strong> Every completed session is listed as a card showing the date and time, the raga played, listening duration, audio status (Full Track vs Ended Early), and your overall rating.</li>
              <li><strong>Opening a Session:</strong> Click anywhere on a session card to open its comprehensive <strong>Session Details</strong> report.</li>
            </ul>

            <div className="p-3.5 rounded-xl bg-gray-50 border border-gray-200 text-xs text-gray-600">
              <em>Note for Guests:</em> In Guest Mode, sessions are stored only in your temporary browser session. To retain a permanent history across devices, create an account using <strong>Sign Up</strong>.
            </div>
          </div>
        </section>

        {/* SECTION 12: SESSION DETAILS */}
        <section id="session-details" className="bg-white rounded-3xl p-8 md:p-10 shadow-sm border border-[var(--color-rw-mint)] scroll-mt-24">
          <div className="flex items-center space-x-3 mb-4">
            <span className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-800 text-sm font-bold flex items-center justify-center">
              12
            </span>
            <h2 className="text-2xl md:text-3xl font-['Playfair_Display'] text-[var(--color-rw-dark)]">
              Session Details Report
            </h2>
          </div>

          <div className="space-y-4 text-[var(--color-rw-text-sec)] font-light leading-relaxed text-base">
            <p>
              The <strong>Session Details</strong> page (<code>/session/:sessionId</code>) is an in-depth audit report containing three main sections:
            </p>

            <div className="space-y-3 text-sm">
              <div className="p-4 rounded-xl bg-gray-50 border border-gray-100">
                <span className="font-semibold text-[var(--color-rw-dark)] block mb-1">1. Context & Assessment Answers</span>
                <p className="text-xs text-gray-600">
                  Exact timestamp, Current State (Q1), Energy Level (Q2), Desired Feeling (Q3), and Duration of Feeling (Q4).
                </p>
              </div>

              <div className="p-4 rounded-xl bg-gray-50 border border-gray-100">
                <span className="font-semibold text-[var(--color-rw-dark)] block mb-1">2. Match & Recommendation</span>
                <p className="text-xs text-gray-600">
                  Scoring Record ID, Recommended Emotion, Highest Final Score %, Raga Played, Actual Listening Duration, and Audio Completion Status (Full Track vs Ended Early).
                </p>
              </div>

              <div className="p-4 rounded-xl bg-gray-50 border border-gray-100">
                <span className="font-semibold text-[var(--color-rw-dark)] block mb-1">3. Outcomes & Feedback</span>
                <p className="text-xs text-gray-600">
                  Mood Before, Mood After, Mood Improvement, Music Helpfulness, Raga Effectiveness, Overall Experience, and Average Overall Rating.
                </p>
              </div>
            </div>

            <p className="text-sm">
              Click the button at the bottom labeled <strong>“Continue to History →”</strong> to return to your session list.
            </p>
          </div>
        </section>

        {/* SECTION 13: EXPLORE CARNATIC RAGAS */}
        <section id="explore-carnatic-ragas" className="bg-white rounded-3xl p-8 md:p-10 shadow-sm border border-[var(--color-rw-mint)] scroll-mt-24">
          <div className="flex items-center space-x-3 mb-4">
            <span className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-800 text-sm font-bold flex items-center justify-center">
              13
            </span>
            <h2 className="text-2xl md:text-3xl font-['Playfair_Display'] text-[var(--color-rw-dark)]">
              Explore Carnatic Ragas Guide
            </h2>
          </div>

          <div className="space-y-4 text-[var(--color-rw-text-sec)] font-light leading-relaxed text-base">
            <p>
              Want to learn more about the music behind RagaWellness? The dedicated <strong>Explore Carnatic Ragas</strong> guide (<code>/raga-guide</code>) teaches you everything about South Indian classical musicology:
            </p>

            <ul className="space-y-2 text-sm">
              <li><strong>How to access:</strong> Open the three-dot menu (<code>⋮</code>) and select <strong>“Explore Carnatic Ragas”</strong>.</li>
              <li><strong>Section 1: Carnatic Fundamentals:</strong> Explains what a raga is, the 7 Sapta Swaras, Arohana & Avarohana, and the 72 Melakarta parent system.</li>
              <li><strong>Section 2: The Six Wellness Goals:</strong> Explains the acoustic science behind how music affects emotional states.</li>
              <li><strong>Section 3: Raga Information Cards:</strong> Interactive cards for all 12 ragas configured in the application, complete with verified Arohana/Avarohana scales, Carnatic equivalents (such as Mohanam for Bhopali, Hindolam for Malkauns, Mechakalyani for Yaman, and Sankarabharanam for Bilawal), and audio listen previews.</li>
            </ul>
          </div>
        </section>

        {/* SECTION 14: ABOUT US */}
        <section id="about-ragawellness-page" className="bg-white rounded-3xl p-8 md:p-10 shadow-sm border border-[var(--color-rw-mint)] scroll-mt-24">
          <div className="flex items-center space-x-3 mb-4">
            <span className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-800 text-sm font-bold flex items-center justify-center">
              14
            </span>
            <h2 className="text-2xl md:text-3xl font-['Playfair_Display'] text-[var(--color-rw-dark)]">
              About Us Page
            </h2>
          </div>

          <div className="space-y-4 text-[var(--color-rw-text-sec)] font-light leading-relaxed text-base">
            <p>
              The <strong>About Us</strong> page (<code>/about</code>) introduces the vision and philosophy behind RagaWellness.
            </p>
            <ul className="space-y-2 text-sm">
              <li><strong>How to open:</strong> Click the three-dot menu (<code>⋮</code>) and select <strong>“About Us”</strong>.</li>
              <li><strong>What it covers:</strong> Professional guidance by a single qualified professional who is both a psychologist and a music therapist with 17 years of experience, original music recordings created for the platform (some currently available and remaining recordings to be added in the future), strict user privacy boundaries (the professional does not access individual users&apos; personal information or history), our 6 emotional wellness pillars, and our wellness disclaimer.</li>
              <li><strong>Quick Navigation:</strong> Offers direct buttons to jump to the <em>Explore Carnatic Ragas</em> guide or return to Home.</li>
            </ul>
          </div>
        </section>

        {/* SECTION 15: PRIVACY POLICY & TERMS */}
        <section id="privacy-terms" className="bg-white rounded-3xl p-8 md:p-10 shadow-sm border border-[var(--color-rw-mint)] scroll-mt-24">
          <div className="flex items-center space-x-3 mb-4">
            <span className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-800 text-sm font-bold flex items-center justify-center">
              15
            </span>
            <h2 className="text-2xl md:text-3xl font-['Playfair_Display'] text-[var(--color-rw-dark)]">
              Privacy Policy & Terms and Conditions
            </h2>
          </div>

          <div className="space-y-4 text-[var(--color-rw-text-sec)] font-light leading-relaxed text-base">
            <p>
              Your personal data and trust are paramount. You can review our policies at any time:
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100">
                <span className="font-semibold text-[var(--color-rw-dark)] flex items-center space-x-2 mb-1">
                  <Shield className="w-4 h-4 text-emerald-700" />
                  <span>Privacy Policy (/privacy-policy)</span>
                </span>
                <p className="text-xs text-gray-600 font-light leading-relaxed">
                  Explains what information is collected (registered account details and session assessment answers), server-managed session cookies, strict professional data independence (the psychologist and music therapist does not access individual users&apos; personal information or history), and guest session isolation.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100">
                <span className="font-semibold text-[var(--color-rw-dark)] flex items-center space-x-2 mb-1">
                  <FileText className="w-4 h-4 text-emerald-700" />
                  <span>Terms & Conditions (/terms)</span>
                </span>
                <p className="text-xs text-gray-600 font-light leading-relaxed">
                  Contains terms of service and our verified <em>Professional Review and Wellness Disclaimer</em>: clarifying that review by our psychologist and music therapist (17 years experience) supports general well-being without guaranteeing clinical medical outcomes or substituting for individualized psychiatric or psychological diagnosis.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 16: LOGIN, GUEST MODE & STORAGE */}
        <section id="login-guest-storage" className="bg-white rounded-3xl p-8 md:p-10 shadow-sm border border-[var(--color-rw-mint)] scroll-mt-24">
          <div className="flex items-center space-x-3 mb-4">
            <span className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-800 text-sm font-bold flex items-center justify-center">
              16
            </span>
            <h2 className="text-2xl md:text-3xl font-['Playfair_Display'] text-[var(--color-rw-dark)]">
              Account Types & Server Session Security
            </h2>
          </div>

          <div className="space-y-4 text-[var(--color-rw-text-sec)] font-light leading-relaxed text-base">
            <p>
              RagaWellness employs an enterprise-grade authentication and session management architecture:
            </p>

            <ul className="space-y-2 text-sm">
              <li><strong>User Profile & Profile Details:</strong> Registered users can access the User Profile page to view their Full Name, Email, Date of Birth, and Account Type. The User Profile provides a secure <strong>Logout</strong> option. Please note that there is no in-app &quot;Delete Account&quot; button in the profile.</li>
              <li><strong>Secure Server-Managed Sessions:</strong> When you log in, the server generates an unpredictable session token stored in an <code>HttpOnly</code>, <code>SameSite=Lax</code> cookie. Plaintext passwords are never saved; only strong bcrypt password hashes are stored in the persistent database.</li>
              <li><strong>Guest Mode Operation:</strong> When using “Continue as Guest”, your session data is maintained locally in temporary browser memory. Guest users cannot access the User Profile or permanently save or retrieve previous sessions after closing the session or browser window.</li>
            </ul>
          </div>
        </section>

        {/* SECTION 17: FAQ */}
        <section id="faq" className="bg-white rounded-3xl p-8 md:p-10 shadow-sm border border-[var(--color-rw-mint)] scroll-mt-24">
          <div className="flex items-center space-x-3 mb-4">
            <span className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-800 text-sm font-bold flex items-center justify-center">
              17
            </span>
            <h2 className="text-2xl md:text-3xl font-['Playfair_Display'] text-[var(--color-rw-dark)]">
              Frequently Asked Questions (FAQ)
            </h2>
          </div>

          <div className="space-y-4 text-[var(--color-rw-text-sec)] font-light leading-relaxed text-sm">
            <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100">
              <h3 className="font-semibold text-[var(--color-rw-dark)] text-base mb-1">
                Q1: What should I do if I forget my password?
              </h3>
              <p className="text-xs text-gray-600 leading-relaxed font-light">
                On the Login screen, click the <em>“Forgot password?”</em> link below the password field. Enter your registered email address and click <strong>“Send Reset Link”</strong>. You will receive a time-limited, single-use reset link to securely create a new password.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100">
              <h3 className="font-semibold text-[var(--color-rw-dark)] text-base mb-1">
                Q2: Why do some ragas indicate “Audio coming soon”?
              </h3>
              <p className="text-xs text-gray-600 leading-relaxed font-light">
                All 12 ragas are fully mapped and calibrated in the recommendation engine. RagaWellness exclusively plays authentic original raga recordings created for the platform. Some raga recordings are currently available, and remaining recordings may be added in the future as they are produced and reviewed. When a recording is still being prepared, the player displays &quot;Audio coming soon&quot; and the Play button is disabled.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100">
              <h3 className="font-semibold text-[var(--color-rw-dark)] text-base mb-1">
                Q3: What happens if I end a session early?
              </h3>
              <p className="text-xs text-gray-600 leading-relaxed font-light">
                No problem at all! Even brief moments of listening offer mindfulness. Clicking <strong>“Finish Session”</strong> saves your exact listened seconds and allows you to rate your mood and review results.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100">
              <h3 className="font-semibold text-[var(--color-rw-dark)] text-base mb-1">
                Q4: Why does the results screen show “Mood change unavailable”?
              </h3>
              <p className="text-xs text-gray-600 leading-relaxed font-light">
                Mood improvement requires both a <strong>Mood Before</strong> rating (Question 5 during the assessment) and a <strong>Mood After</strong> rating (Question 1 in feedback). If either was skipped, the system displays this note rather than computing an inaccurate score.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100">
              <h3 className="font-semibold text-[var(--color-rw-dark)] text-base mb-1">
                Q5: Can I use RagaWellness without creating an account?
              </h3>
              <p className="text-xs text-gray-600 leading-relaxed font-light">
                Yes! Select <strong>“Continue as Guest”</strong> on the login screen. You can experience the complete assessment, listening session, and feedback without entering an email. However, guest users cannot access the User Profile or permanently save or retrieve previous sessions after closing the session or browser window.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100">
              <h3 className="font-semibold text-[var(--color-rw-dark)] text-base mb-1">
                Q6: Is RagaWellness a clinical therapy service?
              </h3>
              <p className="text-xs text-gray-600 leading-relaxed font-light">
                No. RagaWellness is a wellness-support platform using recommendations and original music guided, reviewed, and validated by a single qualified professional who is both a psychologist and a music therapist with 17 years of experience. The professional does not access personal user data or history. The platform is intended to support relaxation, emotional awareness, focus, and general well-being, not as medical diagnosis or clinical psychotherapy.
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* Floating Back to Top Button */}
      <AnimatePresence>
        {showBackToTop && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            onClick={scrollToTop}
            className="fixed bottom-8 right-8 z-40 p-3.5 rounded-full bg-[var(--color-rw-primary)] text-white shadow-lg hover:bg-[var(--color-rw-dark)] transition-all cursor-pointer flex items-center space-x-1.5 text-xs font-medium"
            title="Back to Top"
            aria-label="Back to top"
          >
            <ArrowUp className="w-4 h-4" />
            <span className="hidden sm:inline">Top</span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Bottom Navigation CTA */}
      <div className="mt-16 text-center space-y-4">
        <div className="inline-flex flex-wrap gap-4 justify-center">
          <Button onClick={() => navigate('/assessment')} size="lg" className="rounded-full px-8">
            Begin Assessment →
          </Button>
          <Button onClick={() => navigate('/home')} variant="outline" size="lg" className="rounded-full px-8">
            Return to Home
          </Button>
        </div>
      </div>
    </PageTransition>
  );
}
