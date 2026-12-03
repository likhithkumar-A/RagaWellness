import PageTransition from '../components/layout/PageTransition';
import { Button } from '../components/ui/Button';
import { useNavigate } from 'react-router-dom';
import {
  Music,
  Brain,
  Heart,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  BookOpen,
  HeartHandshake,
  Headphones,
  Compass,
} from 'lucide-react';

export default function About() {
  const navigate = useNavigate();

  return (
    <PageTransition className="pt-24 pb-32 px-4 sm:px-6 max-w-5xl mx-auto text-[#091E16]">
      {/* Top Navigation */}
      <div className="flex items-center justify-between mb-8">
        <button
          onClick={() => navigate('/home')}
          className="inline-flex items-center space-x-2 text-sm font-medium text-[var(--color-rw-primary)] hover:text-[var(--color-rw-dark)] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </button>

        <span className="text-xs font-medium text-[var(--color-rw-primary)] bg-[var(--color-rw-mint)] px-3.5 py-1 rounded-full border border-[var(--color-rw-primary)]/20">
          About Us
        </span>
      </div>

      {/* Hero Header */}
      <div className="text-center mb-12">
        <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold uppercase tracking-wider mb-4 shadow-sm">
          <Sparkles className="w-4 h-4 text-emerald-600" />
          <span>Bridging Heritage & Modern Well-Being</span>
        </div>
        <h1 className="text-4xl md:text-5xl text-[var(--color-rw-dark)] font-['Playfair_Display'] tracking-tight mb-4">
          About RagaWellness
        </h1>
        <p className="text-lg md:text-xl text-[var(--color-rw-text-sec)] max-w-3xl mx-auto font-light leading-relaxed">
          Connecting the melodic architecture of Carnatic classical music with evidence-informed mindfulness to nurture mental clarity, emotional balance, and inner peace.
        </p>
      </div>

      <div className="space-y-8">
        {/* Section 1: Our Story & Purpose */}
        <section className="bg-white rounded-3xl p-8 md:p-10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-[var(--color-rw-mint)]">
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-10 h-10 rounded-2xl bg-emerald-100 flex items-center justify-center text-emerald-800">
              <Compass className="w-5 h-5" />
            </div>
            <h2 className="text-2xl md:text-3xl font-['Playfair_Display'] text-[var(--color-rw-dark)]">
              Our Vision and Purpose
            </h2>
          </div>

          <div className="space-y-4 text-[var(--color-rw-text-sec)] font-light leading-relaxed text-base">
            <p>
              RagaWellness was born out of a profound appreciation for India’s rich classical music traditions and their natural capacity to influence human emotion. Indian classical music—specifically <strong>Carnatic classical music</strong>—is built upon centuries of acoustic exploration into how combinations of swaras (notes), melodic curves (gamakas), and tempos interact with the human mind.
            </p>
            <p>
              In our fast-paced modern world, stress, mental fatigue, and emotional fragmentation are common challenges. RagaWellness provides an accessible digital sanctuary where listeners can reflect on their feelings, complete a brief emotional assessment, and experience ragas curated specifically to support their present state.
            </p>
          </div>
        </section>

        {/* Section 2: Professional Leadership & Validation */}
        <section className="bg-white rounded-3xl p-8 md:p-10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-[var(--color-rw-mint)]">
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-10 h-10 rounded-2xl bg-purple-100 flex items-center justify-center text-purple-800">
              <Brain className="w-5 h-5" />
            </div>
            <h2 className="text-2xl md:text-3xl font-['Playfair_Display'] text-[var(--color-rw-dark)]">
              Professional Guidance & Original Music Creation
            </h2>
          </div>

          <div className="space-y-6 text-[var(--color-rw-text-sec)] font-light leading-relaxed text-base">
            <div className="p-6 rounded-2xl bg-purple-50/60 border border-purple-100 text-purple-950">
              <h3 className="text-lg font-semibold mb-2 flex items-center space-x-2">
                <HeartHandshake className="w-5 h-5 text-purple-700" />
                <span>Dual Expertise: Psychologist & Music Therapist</span>
              </h3>
              <p className="text-sm leading-relaxed text-purple-900 font-light">
                RagaWellness recommendations and wellness experiences are developed, reviewed, and validated by a qualified professional who is both an experienced <strong>psychologist</strong> and a <strong>music therapist</strong> with over <strong>17 years of experience</strong> in emotional well-being and therapeutic sound.
              </p>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-[var(--color-rw-dark)] mb-3">
                Key Professional Contributions:
              </h3>
              <ul className="space-y-3 text-sm">
                <li className="flex items-start space-x-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  <span>
                    <strong>Emotional and Psychological Guidance:</strong> Structuring the application’s emotional assessment, mood rating criteria, and reflective questions according to sound psychological principles.
                  </span>
                </li>
                <li className="flex items-start space-x-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  <span>
                    <strong>Raga Selection and Study:</strong> Researching traditional Carnatic and classical melodic frameworks, their aesthetic rasas, and how specific swaras and intervals align with our six core wellness goals.
                  </span>
                </li>
                <li className="flex items-start space-x-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  <span>
                    <strong>Original Music Recordings:</strong> Creating and performing original music recordings produced specifically for RagaWellness, crafted to ensure gentle, contemplative listening without harsh transitions.
                  </span>
                </li>
              </ul>
            </div>

            <div className="p-5 rounded-2xl bg-teal-50/70 border border-teal-100 text-teal-950 text-sm">
              <h4 className="font-semibold mb-1 flex items-center space-x-2">
                <Headphones className="w-4 h-4 text-teal-700" />
                <span>Recording Availability Note</span>
              </h4>
              <p className="text-xs text-teal-900 leading-relaxed font-light">
                Some raga recordings are currently available in the application, and remaining recordings may be added in the future as original tracks are recorded and reviewed. For ragas whose recordings are being prepared, the music player displays an &quot;Audio coming soon&quot; notice and keeps the Play button disabled.
              </p>
            </div>
          </div>
        </section>

        {/* Section 3: Privacy & Professional Boundaries */}
        <section className="bg-white rounded-3xl p-8 md:p-10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-[var(--color-rw-mint)]">
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-10 h-10 rounded-2xl bg-emerald-100 flex items-center justify-center text-emerald-800">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h2 className="text-2xl md:text-3xl font-['Playfair_Display'] text-[var(--color-rw-dark)]">
              Complete Privacy & Professional Boundaries
            </h2>
          </div>

          <div className="space-y-4 text-[var(--color-rw-text-sec)] font-light leading-relaxed text-base">
            <p>
              Your personal wellness journey is private and confidential:
            </p>
            <div className="p-5 rounded-2xl bg-gray-50 border border-gray-200 text-sm space-y-2">
              <p className="font-medium text-[var(--color-rw-dark)]">
                Strict Separation of User Data:
              </p>
              <p className="text-xs text-gray-600 leading-relaxed font-light">
                The psychologist and music therapist provides general melodic and psychological validation for the platform as a whole, but <strong>does not access individual users&apos; personal information, assessment answers, mood ratings, or listening history</strong>.
              </p>
              <p className="text-xs text-gray-600 leading-relaxed font-light">
                All assessment scores, mood comparisons, and listening history remain strictly between you and your application session.
              </p>
            </div>
          </div>
        </section>

        {/* Section 4: The Six Emotional Wellness Goals */}
        <section className="bg-white rounded-3xl p-8 md:p-10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-[var(--color-rw-mint)]">
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-10 h-10 rounded-2xl bg-orange-100 flex items-center justify-center text-orange-800">
              <Heart className="w-5 h-5" />
            </div>
            <h2 className="text-2xl md:text-3xl font-['Playfair_Display'] text-[var(--color-rw-dark)]">
              The Six Emotional Wellness Goals
            </h2>
          </div>

          <p className="text-[var(--color-rw-text-sec)] font-light leading-relaxed text-base mb-6">
            RagaWellness organizes musical experiences around six core emotional states to provide targeted mental support:
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-sm">
            <div className="p-4 rounded-2xl bg-purple-50/70 border border-purple-100">
              <span className="font-semibold text-purple-900 block mb-1">1. Focus</span>
              <p className="text-xs text-purple-800 font-light leading-relaxed">
                Anchors wandering attention, settles mental clutter, and supports clear cognitive flow.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-100">
              <span className="font-semibold text-amber-900 block mb-1">2. Energy</span>
              <p className="text-xs text-amber-800 font-light leading-relaxed">
                Revitalizes sluggish biorhythms and combats midday fatigue through bright, buoyant scales.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-100">
              <span className="font-semibold text-emerald-900 block mb-1">3. Happiness</span>
              <p className="text-xs text-emerald-800 font-light leading-relaxed">
                Evokes warmth, optimism, and inner delight through uplifting melodic intervals.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-100">
              <span className="font-semibold text-blue-900 block mb-1">4. Emotional Balance</span>
              <p className="text-xs text-blue-800 font-light leading-relaxed">
                Stabilizes turbulent emotions and grounds anxious thoughts into peaceful equilibrium.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-teal-50/70 border border-teal-100">
              <span className="font-semibold text-teal-900 block mb-1">5. Relaxation</span>
              <p className="text-xs text-teal-800 font-light leading-relaxed">
                Slows the heart rate, eases muscle tension, and invites deep restfulness.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-orange-50/70 border border-orange-100">
              <span className="font-semibold text-orange-900 block mb-1">6. Motivation</span>
              <p className="text-xs text-orange-800 font-light leading-relaxed">
                Kindles purposeful ambition, dissolves self-doubt, and stimulates constructive momentum.
              </p>
            </div>
          </div>
        </section>

        {/* Section 5: Professional Review and Wellness Disclaimer */}
        <section className="bg-amber-50/90 rounded-3xl p-8 md:p-10 border border-amber-300 shadow-sm">
          <div className="flex items-start space-x-3">
            <AlertCircle className="w-6 h-6 text-amber-700 shrink-0 mt-1" />
            <div className="space-y-3">
              <h3 className="text-xl font-['Playfair_Display'] text-amber-950 font-semibold">
                Professional Review and Wellness Disclaimer
              </h3>
              <p className="text-sm text-amber-900 leading-relaxed font-light">
                RagaWellness provides music-based wellness experiences using raga recommendations that have been reviewed and validated by a psychologist and a music therapist. These recommendations are designed to support relaxation, emotional awareness, focus, and general well-being.
              </p>
              <p className="text-sm text-amber-900 leading-relaxed font-light">
                Professional review does not guarantee a particular result or establish that every recommendation is clinically proven to diagnose, treat, cure, or prevent a medical or mental health condition. Individual experiences and emotional responses may vary.
              </p>
              <p className="text-sm text-amber-900 leading-relaxed font-medium">
                RagaWellness is a wellness-support platform, not a substitute for individualized medical advice, psychological assessment, psychotherapy, or treatment from a qualified healthcare professional.
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* Bottom Navigation CTAs */}
      <div className="mt-12 flex flex-wrap gap-4 justify-center">
        <Button onClick={() => navigate('/raga-guide')} className="px-6">
          <BookOpen className="w-4 h-4 mr-2" />
          <span>Explore Carnatic Ragas</span>
        </Button>
        <Button variant="outline" onClick={() => navigate('/user-guide')} className="px-6">
          <span>Complete User Guide</span>
        </Button>
        <Button variant="outline" onClick={() => navigate('/home')} className="px-6">
          <span>Back to Home</span>
        </Button>
      </div>
    </PageTransition>
  );
}
