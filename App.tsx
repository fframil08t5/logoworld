
import React, { useState, useEffect } from 'react';
import { AppView, UserProfile } from './types';
import Layout from './components/Layout';
import Home from './components/Home';
import ArticulationGym from './components/ArticulationGym';
import SoundPractice from './components/SoundPractice';
import LiveSession from './components/LiveSession';
import ProgressDashboard from './components/ProgressDashboard';
import Auth from './components/Auth';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<AppView>(AppView.HOME);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const savedUser = localStorage.getItem('logoWorld_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setIsLoading(false);
  }, []);

  const handleLogin = (profile: UserProfile) => {
    setUser(profile);
    localStorage.setItem('logoWorld_user', JSON.stringify(profile));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('logoWorld_user');
    setCurrentView(AppView.HOME);
  };

  if (isLoading) return null;

  if (!user) {
    return <Auth onLogin={handleLogin} />;
  }

  const renderView = () => {
    switch (currentView) {
      case AppView.HOME:
        return <Home onStart={setCurrentView} />;
      case AppView.ARTICULATION:
        return <ArticulationGym />;
      case AppView.SOUND_PRACTICE:
        return <SoundPractice />;
      case AppView.LIVE_SESSION:
        return <LiveSession />;
      case AppView.PROGRESS:
        return <ProgressDashboard />;
      default:
        return <Home onStart={setCurrentView} />;
    }
  };

  return (
    <Layout activeView={currentView} onViewChange={setCurrentView}>
      <div className="relative">
        {/* Removed redundant profile/logout block that lacked consistency */}
        {renderView()}
      </div>
    </Layout>
  );
};

export default App;
