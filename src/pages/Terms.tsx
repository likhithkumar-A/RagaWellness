import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  FileText,
  AlertTriangle,
  Scale,
  Music,
  UserCheck,
  ShieldCheck,
  Database,
  Globe,
  HelpCircle,
  Mail,
  HeartHandshake,
  Brain,
  Headphones,
} from 'lucide-react';
import PageTransition from '../components/layout/PageTransition';
import { Button } from '../components/ui/Button';
import { storage } from '../utils/storage';

export default function Terms() {
  const navigate = useNavigate();
  const currentUser = storage.getCurrentUser();

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate(currentUser ? '/home' : '/welcome');
    }
  };

  const SectionCard = ({
    icon: Icon,
    title,
    children,
    highlight,
  }: {
    icon: any;
    title: string;
    children: React.ReactNode;
    highlight?: boolean;
  }) => (
    <div
      className={`rounded-3xl p-6 md:p-8 backdrop-blur-md shadow-[0_8px_30px_rgb(0,0,0,0.03)] border transition-all duration-300 ${
        highlight
          ? 'bg-amber-50/90 border-amber-300/80 ring-1 ring-amber-300/40'
          : 'bg-white/85 border-[var(--color-rw-mint)] hover:border-[var(--color-rw-primary)]/30'
      }`}
    >
      <div className="flex items-center space-x-3 mb-4">
        <div
          className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
            highlight
              ? 'bg-amber-100 text-amber-800'
              : 'bg-[var(--color-rw-mint)]/60 text-[var(--color-rw-primary)]'
          }`}
        >
          <Icon className="w-5 h-5" />
        </div>
        <h2 className="text-xl md:text-2xl font-semibold text-[var(--color-rw-dark)] font-['Playfair_Display']">
          {title}
        </h2>
      </div>
      <div className="text-[var(--color-rw-text-sec)] text-sm md:text-base leading-relaxed space-y-3 font-light">
        {children}
      </div>
    </div>
  );

  return (
    <PageTransition className="pt-24 pb-32 px-4 sm:px-6 max-w-4xl mx-auto relative min-h-screen text-[#091E16]">
      {/* Decorative background glow */}
      <div className="absolute top-10 right-[-10%] w-[500px] h-[500px] bg-gradient-to-bl from-[#B2DFDB]/40 to-transparent rounded-full blur-[120px] pointer-events-none -z-10" />
      <div className="absolute bottom-10 left-[-10%] w-[500px] h-[500px] bg-gradient-to-tr from-[#FFF9C4]/30 to-[#C8E6C9]/30 rounded-full blur-[130px] pointer-events-none -z-10" />

      {/* Top Navigation & Back Action */}
      <div className="flex items-center justify-between mb-8">
        <button
          onClick={handleBack}
          className="inline-flex items-center space-x-2 text-sm font-medium text-[var(--color-rw-primary)] bg-white/80 hover:bg-white px-4 py-2 rounded-full border border-[var(--color-rw-mint)] shadow-sm hover:shadow transition-all cursor-pointer backdrop-blur-sm"
          aria-label="Go back"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>

        <span className="text-xs font-medium text-[var(--color-rw-primary)] bg-[var(--color-rw-mint)] px-3.5 py-1 rounded-full border border-[var(--color-rw-primary)]/20">
          Terms of Service
        </span>
      </div>

      {/* Header */}
      <div className="text-center mb-12">
        <div className="w-16 h-16 rounded-3xl bg-[var(--color-rw-primary)] text-white flex items-center justify-center mx-auto mb-5 shadow-lg shadow-[var(--color-rw-primary)]/20">
          <FileText className="w-8 h-8" />
        </div>
        <h1 className="text-3xl md:text-5xl text-[var(--color-rw-dark)] font-['Playfair_Display'] mb-3">
          Terms & Conditions
        </h1>
        <p className="text-[var(--color-rw-text-sec)] text-base md:text-lg max-w-2xl mx-auto font-light leading-relaxed">
          Please review the terms, usage guidelines, and important professional wellness disclaimers governing your use of RagaWellness.
        </p>
        <div className="mt-4 inline-block text-xs font-medium text-gray-500 bg-white/70 px-4 py-1.5 rounded-full border border-gray-200 shadow-xs">
          Last Updated: October 2026
        </div>
      </div>

      {/* Terms Sections */}
      <div className="space-y-6">
        {/* 1. Acceptance of Terms */}
        <SectionCard icon={FileText} title="1. Introduction and Acceptance of Terms">
          <p>
            Welcome to <strong>RagaWellness</strong>. By accessing, browsing, or utilizing this web application, you acknowledge that you have read, understood, and agreed to be bound by these Terms & Conditions (&quot;Terms&quot;) and our accompanying Privacy Policy.
          </p>
          <p>
            If you do not agree with any part of these Terms, you must discontinue your use of the application.
          </p>
        </SectionCard>

        {/* 2. Description of RagaWellness */}
        <SectionCard icon={Music} title="2. Description of RagaWellness">
          <p>
            RagaWellness is an interactive digital music-wellness platform that connects listeners with the therapeutic aesthetics of Indian classical music, specifically focusing on the <strong>Carnatic classical tradition</strong>.
          </p>
          <p>
            Through a brief self-reflection assessment and a baseline mood rating, the platform recommends curated classical ragas and offers an initial breathing exercise to encourage mindfulness, relaxation, emotional balance, focus, happiness, and motivation.
          </p>
        </SectionCard>

        {/* 3. Eligibility and Account Types */}
        <SectionCard icon={UserCheck} title="3. Eligibility and Account Types">
          <p>
            You may use RagaWellness either as a <strong>Registered User</strong> or via <strong>Guest Mode</strong>:
          </p>
          <ul className="list-disc pl-6 space-y-2 text-sm">
            <li>
              <strong>Registered Accounts:</strong> When creating an account, you agree to provide truthful and accurate information (name, date of birth, and email). Registered users can view their User Profile and preserve their session history across visits.
            </li>
            <li>
              <strong>Profile Capabilities & Logout:</strong> The User Profile page displays your account information and provides a secure <strong>Logout</strong> option. Please note that there is no automated &quot;Delete Account&quot; button in the profile interface.
            </li>
            <li>
              <strong>Guest Access Limitations:</strong> Guest Mode allows immediate access to the assessment and music playback without registration. However, <strong>guest users cannot access the User Profile or permanently save or retrieve previous sessions after closing the session or browser</strong>.
            </li>
          </ul>
        </SectionCard>

        {/* 4. Professional Guidance & Original Music */}
        <SectionCard icon={Brain} title="4. Professional Guidance & Original Music Creation">
          <p>
            RagaWellness raga recommendations, emotional mappings, and music are guided, reviewed, and validated by a single dedicated professional who is both an experienced <strong>psychologist</strong> and a certified <strong>music therapist</strong> with over <strong>17 years of experience</strong>.
          </p>
          <div className="p-4 rounded-2xl bg-emerald-50/80 border border-emerald-200 text-emerald-950 text-sm space-y-2">
            <p className="font-medium text-emerald-950">
              Professional Scope & User Data Separation:
            </p>
            <ul className="list-disc pl-5 space-y-1 text-xs text-emerald-900 font-light leading-relaxed">
              <li>The professional provides general emotional guidance, studies and recommends ragas, and creates original music recordings specifically for RagaWellness.</li>
              <li><strong>The professional does NOT access individual users&apos; personal information, assessment answers, mood ratings, or session history.</strong></li>
              <li>Your personal responses remain private to your application session.</li>
            </ul>
          </div>
        </SectionCard>

        {/* 5. Music Playback and Audio Availability */}
        <SectionCard icon={Headphones} title="5. Music Playback and Audio Availability">
          <p>
            All audio recordings available through RagaWellness are original music recordings created specifically for this platform:
          </p>
          <ul className="list-disc pl-6 space-y-1.5 text-sm">
            <li><strong>Audio Availability:</strong> Some raga recordings are currently available in the application, and remaining recordings may be added in the future as they are recorded, mastered, and reviewed.</li>
            <li><strong>Audio Coming Soon:</strong> For ragas whose recordings are still in production, the music player displays &quot;Audio coming soon&quot; and the Play button is disabled.</li>
            <li><strong>Listening Rights:</strong> Audio tracks are provided solely for real-time, personal, non-commercial streaming within the RagaWellness player. You may not copy, record, capture, rip, redistribute, or commercially exploit any audio content.</li>
          </ul>
        </SectionCard>

        {/* 6. Professional Review and Wellness Disclaimer - HIGHLIGHTED */}
        <SectionCard icon={AlertTriangle} title="6. Professional Review and Wellness Disclaimer" highlight={true}>
          <div className="p-4 bg-amber-100/90 rounded-2xl border border-amber-300 text-amber-950 font-medium text-sm md:text-base leading-relaxed">
            RagaWellness provides music-based wellness experiences using raga recommendations that have been reviewed and validated by a psychologist and a music therapist. These recommendations are designed to support relaxation, emotional awareness, focus, and general well-being.
          </div>
          <p className="mt-2 text-gray-800 font-normal">
            Professional review does not guarantee a particular result or establish that every recommendation is clinically proven to diagnose, treat, cure, or prevent a medical or mental health condition. Individual experiences may vary.
          </p>
          <p className="text-gray-800 font-normal">
            RagaWellness is a wellness-support platform, not a substitute for individualized medical advice, psychological assessment, psychotherapy, or treatment from a qualified healthcare professional.
          </p>
          <ul className="list-disc pl-6 space-y-1.5 text-gray-800 text-sm">
            <li><strong>Do NOT constitute medical advice, medical diagnosis, psychiatric evaluation, or clinical therapy.</strong></li>
            <li><strong>Are NOT intended to treat, cure, mitigate, prevent, or diagnose any medical disease, clinical depression, anxiety disorder, or mental health condition.</strong></li>
            <li><strong>Must NEVER replace the individualized evaluation, advice, or care of a licensed physician, clinical psychologist, psychiatrist, or qualified healthcare professional.</strong></li>
          </ul>
          <p className="text-gray-800 text-sm">
            Always seek the advice of your physician or qualified mental health provider regarding any medical or psychiatric condition. Never disregard professional medical advice or delay seeking treatment because of information received through this application.
          </p>
         
        </SectionCard>

        {/* 7. Acceptable Use */}
        <SectionCard icon={ShieldCheck} title="7. Acceptable Use">
          <p>
            You agree to use RagaWellness only for lawful, personal, non-commercial purposes. You agree not to:
          </p>
          <ul className="list-disc pl-6 space-y-1 text-sm">
            <li>Interfere with, disrupt, or compromise the technical integrity or security of the application.</li>
            <li>Attempt to harvest, decompile, or reverse-engineer audio streams or recommendation scoring datasets.</li>
            <li>Introduce malicious software, automated scrapers, or abusive traffic.</li>
          </ul>
        </SectionCard>

        {/* 8. Intellectual Property */}
        <SectionCard icon={Scale} title="8. Intellectual Property">
          <p>
            The RagaWellness name, design elements, visual styling, original music recordings, text content, and assessment algorithms are protected under intellectual property and copyright laws. All rights not expressly granted are reserved.
          </p>
        </SectionCard>

        {/* 9. Privacy and Local Storage */}
        <SectionCard icon={Database} title="9. Privacy and Local Storage">
          <p>
            Your privacy is governed by our <strong>Privacy Policy</strong>. You acknowledge that user accounts are authenticated on the server, while session logs and assessment history reside in browser storage on your device. You are responsible for safeguarding your device access and managing your browser data.
          </p>
        </SectionCard>

        {/* 10. Limitation of Liability */}
        <SectionCard icon={Scale} title="10. Limitation of Liability">
          <p>
            To the maximum extent permitted by applicable law, RagaWellness and its creators, contributors, and affiliates shall not be liable for any indirect, incidental, special, consequential, or punitive damages arising from your access to or use of the application.
          </p>
        </SectionCard>

        {/* 11. Changes to Terms & Inquiries */}
        <SectionCard icon={Mail} title="11. Changes to Terms & Inquiries">
          <p>
            We reserve the right to revise these Terms periodically. Updates will appear on this page with an updated revision date. Continued use of RagaWellness after changes are posted represents your acceptance of the revised Terms.
          </p>
          <p className="text-xs text-gray-500 font-light mt-2">
            For questions or feedback regarding these Terms, please contact the RagaWellness team through our official platform communication channels.
          </p>
        </SectionCard>
      </div>

      {/* Bottom Navigation */}
      <div className="mt-12 flex flex-col sm:flex-row items-center justify-center gap-4 text-center">
        <Button
          size="lg"
          onClick={handleBack}
          className="w-full sm:w-auto px-8 bg-[var(--color-rw-primary)] hover:bg-[var(--color-rw-dark)] text-white"
        >
          Return to Application
        </Button>
        <Button
          size="lg"
          variant="outline"
          onClick={() => navigate('/privacy-policy')}
          className="w-full sm:w-auto px-8 bg-white hover:bg-[var(--color-rw-mint-light)] border-[var(--color-rw-primary)]/30 text-[var(--color-rw-primary)]"
        >
          View Privacy Policy →
        </Button>
      </div>
    </PageTransition>
  );
}
