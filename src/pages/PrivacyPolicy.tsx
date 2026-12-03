import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Shield,
  Database,
  Lock,
  UserCheck,
  EyeOff,
  Clock,
  Sparkles,
  AlertCircle,
  FileText,
  Mail,
  HelpCircle,
  Brain,
  Headphones,
} from 'lucide-react';
import PageTransition from '../components/layout/PageTransition';
import { Button } from '../components/ui/Button';
import { storage } from '../utils/storage';

export default function PrivacyPolicy() {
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
  }: {
    icon: any;
    title: string;
    children: React.ReactNode;
  }) => (
    <div className="bg-white/90 backdrop-blur-md rounded-3xl p-6 md:p-8 shadow-[0_8px_30px_rgb(0,0,0,0.03)] border border-[var(--color-rw-mint)] hover:border-[var(--color-rw-primary)]/30 transition-all duration-300">
      <div className="flex items-center space-x-3 mb-4">
        <div className="w-10 h-10 rounded-2xl bg-[var(--color-rw-mint)]/60 text-[var(--color-rw-primary)] flex items-center justify-center shrink-0">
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
          Legal & Privacy
        </span>
      </div>

      {/* Header */}
      <div className="text-center mb-12">
        <div className="w-16 h-16 rounded-3xl bg-[var(--color-rw-primary)] text-white flex items-center justify-center mx-auto mb-5 shadow-lg shadow-[var(--color-rw-primary)]/20">
          <Shield className="w-8 h-8" />
        </div>
        <h1 className="text-3xl md:text-5xl text-[var(--color-rw-dark)] font-['Playfair_Display'] mb-3">
          Privacy Policy
        </h1>
        <p className="text-[var(--color-rw-text-sec)] text-base md:text-lg max-w-2xl mx-auto font-light leading-relaxed">
          We respect your privacy and believe in total transparency regarding how your data is handled across our services.
        </p>
        <div className="mt-4 inline-block text-xs font-medium text-gray-500 bg-white/70 px-4 py-1.5 rounded-full border border-gray-200 shadow-xs">
          Last Updated: October 2026
        </div>
      </div>

      {/* Policy Sections */}
      <div className="space-y-6">
        {/* 1. Introduction */}
        <SectionCard icon={Shield} title="1. Introduction">
          <p>
            Welcome to <strong>RagaWellness</strong>. We provide an interactive music-wellness platform designed to help you discover Indian classical ragas—specifically from the Carnatic classical tradition—tailored to support your emotional state and mindfulness.
          </p>
          <p>
            This Privacy Policy explains what information is collected, how it is processed and stored, and how your privacy is protected when you use our web application. We encourage you to read this policy carefully.
          </p>
        </SectionCard>

        {/* 2. Professional Involvement & Strict Data Independence */}
        <SectionCard icon={Brain} title="2. Professional Guidance & Strict Data Independence">
          <p>
            RagaWellness raga recommendations, emotional mappings, and wellness features are guided, reviewed, and validated by a single qualified professional who is both an experienced <strong>psychologist</strong> and a certified <strong>music therapist</strong> with over <strong>17 years of experience</strong>. This professional also creates original music recordings composed specifically for the platform.
          </p>
          <div className="p-4 rounded-2xl bg-emerald-50/80 border border-emerald-200 text-emerald-950 text-sm">
            <strong className="block font-medium mb-1">Strict Personal Data Separation:</strong>
            <p className="font-light text-xs leading-relaxed">
              While the psychologist and music therapist provides macro-level emotional guidance, raga studies, and music production for the platform, <strong>the professional does NOT access individual users&apos; personal information, assessment answers, mood ratings, or listening history</strong>.
            </p>
          </div>
          <p className="text-xs text-gray-600 font-light">
            Your self-reported emotions, mood ratings, and listening durations are processed strictly by the platform software and remain private to your account.
          </p>
        </SectionCard>

        {/* 3. Information We Collect */}
        <SectionCard icon={Database} title="3. Information We Collect">
          <p className="font-medium text-[var(--color-rw-dark)]">
            A. Account Information (Registered Users)
          </p>
          <p>
            When you choose to register an account, we collect the following details directly from you:
          </p>
          <ul className="list-disc pl-6 space-y-1 text-sm">
            <li><strong>Full Name:</strong> To personalize your account and profile view.</li>
            <li><strong>Email Address:</strong> Used as your unique account username and for password recovery communications.</li>
            <li><strong>Date of Birth:</strong> Used for account profile context.</li>
            <li><strong>Password:</strong> Stored strictly in cryptographic hash form (using bcrypt) on our secure server database. We never store or log plaintext passwords.</li>
          </ul>

          <p className="mt-4 font-medium text-[var(--color-rw-dark)]">
            B. Wellness & Assessment Data
          </p>
          <p>
            To match you with appropriate ragas and calculate your mood progress, the platform collects:
          </p>
          <ul className="list-disc pl-6 space-y-1 text-sm">
            <li><strong>Assessment Selections:</strong> Current emotion, energy level, desired wellness goal (Focus, Energy, Happiness, Emotional Balance, Relaxation, Motivation), and duration of your feelings.</li>
            <li><strong>Mood Ratings:</strong> Your baseline &quot;Mood Before&quot; rating (1 to 5 stars) and your post-session &quot;Mood After&quot; rating (1 to 5 stars).</li>
            <li><strong>Listening Duration:</strong> Exact seconds actively spent listening to the raga recording, and whether the audio concluded naturally or ended early.</li>
            <li><strong>Session Feedback:</strong> Ratings on music helpfulness, raga effectiveness, and overall session experience.</li>
          </ul>

          <div className="mt-4 p-4 rounded-2xl bg-amber-50/80 border border-amber-200 text-amber-950 text-xs leading-relaxed font-light">
            <strong>Guest Mode Notice:</strong> If you use RagaWellness as a Guest, no personal name, email address, or date of birth is collected. Guest users cannot access the User Profile or permanently save or retrieve previous sessions after closing the session or browser window.
          </div>
        </SectionCard>

        {/* 4. How We Use Information */}
        <SectionCard icon={Sparkles} title="4. How We Use Information">
          <p>
            We use your data solely for providing you with a personalized, mindful music experience:
          </p>
          <ul className="list-disc pl-6 space-y-1.5 text-sm">
            <li>To calculate wellness match scores across our six emotional dimensions.</li>
            <li>To track your listening sessions and record actual duration spent listening.</li>
            <li>To compute your before-and-after mood improvement score.</li>
            <li>To display your historical sessions and emotional trends in your History and Session Details pages (for registered users).</li>
            <li>To maintain active, authenticated server sessions securely.</li>
          </ul>
        </SectionCard>

        {/* 5. Data Storage Architecture & Session Security */}
        <SectionCard icon={Lock} title="5. Data Storage Architecture & Session Security">
          <p>
            RagaWellness employs a robust architecture to protect user credentials and privacy:
          </p>
          <ul className="list-disc pl-6 space-y-2 text-sm">
            <li>
              <strong>Server-Side Authentication:</strong> User accounts are persisted in a secure server database. Passwords are saved only as secure bcrypt hashes. User authentication uses cryptographically unpredictable session IDs managed via secure <code className="text-xs bg-gray-100 px-1.5 py-0.5 rounded font-mono">HttpOnly</code>, <code className="text-xs bg-gray-100 px-1.5 py-0.5 rounded font-mono">SameSite=Lax</code> cookies.
            </li>
            <li>
              <strong>Secure Password Reset:</strong> Password reset requests issue single-use, time-limited cryptographic tokens. The server stores only a secure SHA-256 hash of the reset token, ensuring tokens cannot be intercepted from database records.
            </li>
            <li>
              <strong>Local Session History:</strong> For registered users, completed session logs, assessment answers, and feedback ratings are maintained locally on your device in browser <code className="text-xs bg-gray-100 px-1.5 py-0.5 rounded font-mono">localStorage</code>.
            </li>
            <li>
              <strong>Guest Isolation:</strong> In Guest Mode, transient session progress is kept only in temporary <code className="text-xs bg-gray-100 px-1.5 py-0.5 rounded font-mono">sessionStorage</code> and is discarded when the browser session ends.
            </li>
          </ul>
        </SectionCard>

        {/* 6. Account Management & Deletion */}
        <SectionCard icon={UserCheck} title="6. Account Management & Deletion">
          <p>
            We believe in clear, truthful disclosures regarding account controls:
          </p>
          <ul className="list-disc pl-6 space-y-2 text-sm">
            <li>
              <strong>User Profile & Logout:</strong> Registered users can access the <strong>User Profile</strong> page from the three-dot menu to view their registered account details (Name, Email, Date of Birth, and Account Type). The User Profile page provides a secure <strong>Logout</strong> action.
            </li>
            <li>
              <strong>No Automated Account Deletion Feature:</strong> Please note that there is no automated &quot;Delete Account&quot; button within the user interface.
            </li>
            <li>
              <strong>Managing Device Data:</strong> You have full control over locally stored session history on your device. You can clear all local wellness sessions and stored preferences at any time by clearing your browser&apos;s site data and cookies under your browser&apos;s privacy settings.
            </li>
          </ul>
        </SectionCard>

        {/* 7. Audio Recordings & Content Delivery */}
        <SectionCard icon={Headphones} title="7. Audio Recordings & Content Delivery">
          <p>
            RagaWellness streams authentic classical music recordings created specifically for the platform.
          </p>
          <ul className="list-disc pl-6 space-y-1.5 text-sm">
            <li>Some raga recordings are currently available in the application, and remaining recordings may be added in the future as they are recorded, mastered, and reviewed.</li>
            <li>For ragas currently in production, the music player displays &quot;Audio coming soon&quot; and the Play button is disabled.</li>
            <li>Streaming media requests do not transmit your personal identification, emotional assessment answers, or mood ratings.</li>
          </ul>
        </SectionCard>

        {/* 8. Data Sharing & Third Parties */}
        <SectionCard icon={EyeOff} title="8. Data Sharing & Third Parties">
          <ul className="list-disc pl-6 space-y-2 text-sm">
            <li>
              <strong>No Advertising Networks:</strong> We do not sell, rent, or monetize your personal information or assessment answers to third-party advertisers, data brokers, or commercial marketing platforms.
            </li>
            <li>
              <strong>No Cross-Site Trackers:</strong> We do not utilize third-party tracking pixels or invasive behavioral profiling scripts.
            </li>
          </ul>
        </SectionCard>

        {/* 9. Professional Review and Wellness Disclaimer */}
        <SectionCard icon={AlertCircle} title="9. Professional Review and Wellness Disclaimer">
          <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200 text-amber-950 text-xs md:text-sm leading-relaxed font-light">
            <p className="font-medium text-amber-950 mb-1">
              Important Health and Medical Notice:
            </p>
            <p className="mb-2">
              RagaWellness provides music-based wellness experiences using raga recommendations that have been reviewed and validated by a psychologist and a music therapist. These recommendations are designed to support relaxation, emotional awareness, focus, and general well-being.
            </p>
            <p className="mb-2">
              Professional review does not guarantee a particular result or establish that every recommendation is clinically proven to diagnose, treat, cure, or prevent a medical or mental health condition. Individual experiences and emotional responses may vary.
            </p>
            <p className="font-medium">
              RagaWellness is a wellness-support platform, not a substitute for individualized medical advice, psychological assessment, psychotherapy, or treatment from a qualified healthcare professional.
            </p>
          </div>
        </SectionCard>

        {/* 10. Children's Privacy */}
        <SectionCard icon={HelpCircle} title="10. Children's Privacy">
          <p>
            RagaWellness is designed for general mindfulness and wellness. We do not knowingly solicit or collect personal identification from children under the age of 13. If you believe a child has provided registration information without parental consent, please clear the device browser data or reach out to platform administrators.
          </p>
        </SectionCard>

        {/* 11. Contact Information & Policy Updates */}
        <SectionCard icon={Mail} title="11. Contact Information & Policy Updates">
          <p>
            If you have questions, feedback, or inquiries regarding this Privacy Policy or your data, please contact the RagaWellness administration team through our official platform communication channels.
          </p>
          <p className="text-xs text-gray-500 font-light mt-2">
            We may update this Privacy Policy from time to time to reflect improvements in application functionality or regulatory requirements. Any modifications will be posted directly on this page with an updated revision date. Continued use of the application after changes are posted represents your acknowledgment of the updated policy.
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
          onClick={() => navigate('/terms')}
          className="w-full sm:w-auto px-8 bg-white hover:bg-[var(--color-rw-mint-light)] border-[var(--color-rw-primary)]/30 text-[var(--color-rw-primary)]"
        >
          View Terms & Conditions →
        </Button>
      </div>
    </PageTransition>
  );
}
