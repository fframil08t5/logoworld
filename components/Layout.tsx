
import React from 'react';
import { AppView, UserProfile } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  activeView: AppView;
  onViewChange: (view: AppView) => void;
}

const Layout: React.FC<LayoutProps> = ({ children, activeView, onViewChange }) => {
  // We can't access user directly here without passing it or using context,
  // but we can look it up from localStorage for a quick fix or assume it's there.
  const user: UserProfile | null = JSON.parse(localStorage.getItem('logoWorld_user') || 'null');

  return (
    <div className="min-h-screen flex flex-col bg-sky-50">
      <header className="bg-white shadow-sm px-6 py-4 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center space-x-2 cursor-pointer" onClick={() => onViewChange(AppView.HOME)}>
          <div className="w-10 h-10 bg-indigo-500 rounded-xl flex items-center justify-center text-white font-bold text-2xl">L</div>
          <h1 className="text-2xl font-extrabold text-indigo-900 tracking-tight">LogoWorld</h1>
        </div>
        
        <nav className="hidden md:flex space-x-6">
          <NavItem active={activeView === AppView.ARTICULATION} onClick={() => onViewChange(AppView.ARTICULATION)}>Гимнастика</NavItem>
          <NavItem active={activeView === AppView.SOUND_PRACTICE} onClick={() => onViewChange(AppView.SOUND_PRACTICE)}>Звуки</NavItem>
          <NavItem active={activeView === AppView.LIVE_SESSION} onClick={() => onViewChange(AppView.LIVE_SESSION)}>ИИ-Друг</NavItem>
          <NavItem active={activeView === AppView.PROGRESS} onClick={() => onViewChange(AppView.PROGRESS)}>Успехи</NavItem>
        </nav>

        <div className="flex items-center space-x-3">
          {user && (
            <div 
              onClick={() => onViewChange(AppView.PROGRESS)}
              className="flex items-center space-x-2 bg-indigo-50 px-4 py-2 rounded-full cursor-pointer hover:bg-indigo-100 transition-colors border border-indigo-100 shadow-sm"
            >
              <span className="text-xl">{user.avatar}</span>
              <span className="font-bold text-indigo-900 hidden sm:inline">{user.name}</span>
            </div>
          )}
        </div>
      </header>
      
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>

      <footer className="md:hidden bg-white border-t py-2 flex justify-around sticky bottom-0 z-50 shadow-[0_-4px_10px_rgba(0,0,0,0.03)]">
        <MobileNavItem active={activeView === AppView.ARTICULATION} onClick={() => onViewChange(AppView.ARTICULATION)} icon="👄" label="Гимнастика" />
        <MobileNavItem active={activeView === AppView.SOUND_PRACTICE} onClick={() => onViewChange(AppView.SOUND_PRACTICE)} icon="🗣️" label="Звуки" />
        <MobileNavItem active={activeView === AppView.LIVE_SESSION} onClick={() => onViewChange(AppView.LIVE_SESSION)} icon="🤖" label="ИИ-Друг" />
        <MobileNavItem active={activeView === AppView.PROGRESS} onClick={() => onViewChange(AppView.PROGRESS)} icon="🏆" label="Успехи" />
      </footer>
    </div>
  );
};

const NavItem: React.FC<{ active: boolean; children: React.ReactNode; onClick: () => void }> = ({ active, children, onClick }) => (
  <button 
    onClick={onClick}
    className={`font-bold transition-colors ${active ? 'text-indigo-600' : 'text-gray-500 hover:text-indigo-400'}`}
  >
    {children}
  </button>
);

const MobileNavItem: React.FC<{ active: boolean; icon: string; label: string; onClick: () => void }> = ({ active, icon, label, onClick }) => (
  <button onClick={onClick} className="flex flex-col items-center flex-1 py-1">
    <span className={`text-2xl transition-transform ${active ? 'scale-110' : 'scale-100 opacity-60'}`}>{icon}</span>
    <span className={`text-[10px] font-bold ${active ? 'text-indigo-600' : 'text-gray-400'}`}>{label}</span>
  </button>
);

export default Layout;
