/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Splash from './pages/Splash';
import Landing from './pages/Landing';
import Auth from './pages/Auth';
import Home from './pages/Home';
import Assessment from './pages/Assessment';
import WellnessMatch from './pages/WellnessMatch';
import Preparation from './pages/Preparation';
import Recommendation from './pages/Recommendation';
import Player from './pages/Player';
import SessionComplete from './pages/SessionComplete';
import Feedback from './pages/Feedback';
import Result from './pages/Result';
import SessionDetails from './pages/SessionDetails';
import History from './pages/History';
import Profile from './pages/Profile';
import About from './pages/About';
import RagaGuide from './pages/RagaGuide';
import UserGuide from './pages/UserGuide';
import Help from './pages/Help';
import PrivacyPolicy from './pages/PrivacyPolicy';
import Terms from './pages/Terms';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Header from './components/layout/Header';
import { AudioPlayerProvider } from './context/AudioContext';
import MiniPlayer from './components/player/MiniPlayer';
import { verifyAuthSession } from './utils/auth';

export default function App() {
  useEffect(() => {
    // Verify server session on application startup and restore state
    verifyAuthSession();
  }, []);
  return (
    <BrowserRouter>
      <AudioPlayerProvider>
        <div className="min-h-screen bg-[var(--color-rw-mint-light)] font-['Inter'] text-[var(--color-rw-text)] selection:bg-[var(--color-rw-mint)] selection:text-[var(--color-rw-primary)] relative">
          <Header />
          <Routes>
          <Route path="/" element={<Splash />} />
          <Route path="/welcome" element={<Landing />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/home" element={<Home />} />
          <Route path="/assessment" element={<Assessment />} />
          <Route path="/match/:sessionId" element={<WellnessMatch />} />
          <Route path="/prepare/:sessionId" element={<Preparation />} />
          <Route path="/recommendation/:sessionId" element={<Recommendation />} />
          <Route path="/player/:sessionId" element={<Player />} />
          <Route path="/complete/:sessionId" element={<SessionComplete />} />
          <Route path="/feedback/:sessionId" element={<Feedback />} />
          <Route path="/result/:sessionId" element={<Result />} />
          <Route path="/session/:sessionId" element={<SessionDetails />} />
          <Route path="/history" element={<History />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/about" element={<About />} />
          <Route path="/user-guide" element={<UserGuide />} />
          <Route path="/guide" element={<Navigate to="/user-guide" replace />} />
          <Route path="/raga-guide" element={<RagaGuide />} />
          <Route path="/explore" element={<Navigate to="/raga-guide" replace />} />
          <Route path="/help" element={<Help />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="/privacy" element={<Navigate to="/privacy-policy" replace />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/terms-and-conditions" element={<Navigate to="/terms" replace />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          <MiniPlayer />
        </div>
      </AudioPlayerProvider>
    </BrowserRouter>
  );
}
