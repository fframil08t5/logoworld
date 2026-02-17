
import React from 'react';
import { AppView } from '../types';

interface HomeProps {
  onStart: (view: AppView) => void;
}

const Home: React.FC<HomeProps> = ({ onStart }) => {
  // Mock daily goals data
  const goals = [
    { id: 'gym', label: 'Гимнастика', current: 2, total: 2, icon: '👅', color: 'bg-pink-500' },
    { id: 'sounds', label: 'Звуки', current: 1, total: 3, icon: '📢', color: 'bg-sky-500' },
    { id: 'chat', label: 'Общение', current: 0, total: 1, icon: '🤖', color: 'bg-green-500' },
  ];

  const totalProgress = Math.round((goals.reduce((acc, g) => acc + g.current, 0) / goals.reduce((acc, g) => acc + g.total, 0)) * 100);

  return (
    <div className="px-6 py-12 max-w-6xl mx-auto">
      {/* Hero Section */}
      <div className="flex flex-col md:flex-row items-center gap-12 mb-16">
        <div className="flex-1 text-center md:text-left">
          <h1 className="text-5xl md:text-7xl font-black text-indigo-900 leading-tight mb-6">
            Твой путь к <span className="text-indigo-600 italic">красивой речи</span> начинается здесь!
          </h1>
          <p className="text-xl text-indigo-800/70 mb-10 max-w-lg">
            LogoWorld — это игровое приложение с искусственным интеллектом, которое помогает детям развивать речь весело и эффективно.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start">
            <button 
              onClick={() => onStart(AppView.ARTICULATION)}
              className="bg-indigo-600 text-white px-8 py-4 rounded-2xl text-xl font-bold hover:bg-indigo-700 shadow-xl shadow-indigo-200 transition-all transform hover:-translate-y-1"
            >
              Начать обучение
            </button>
            <button 
              onClick={() => onStart(AppView.LIVE_SESSION)}
              className="bg-white text-indigo-600 border-2 border-indigo-600 px-8 py-4 rounded-2xl text-xl font-bold hover:bg-indigo-50 transition-all transform hover:-translate-y-1"
            >
              Поговорить с роботом
            </button>
          </div>
        </div>
        <div className="flex-1 relative">
           <div className="w-full aspect-square rounded-[3rem] overflow-hidden bg-indigo-100 shadow-2xl rotate-3">
             <img src="https://picsum.photos/seed/kidspeech/800/800" alt="Kids playing" className="w-full h-full object-cover" />
           </div>
           <div className="absolute -bottom-6 -left-6 bg-white p-6 rounded-3xl shadow-xl border border-indigo-50 animate-bounce">
              <p className="text-3xl">🗣️</p>
           </div>
           <div className="absolute -top-6 -right-6 bg-yellow-400 p-6 rounded-3xl shadow-xl animate-pulse">
              <p className="text-3xl">✨</p>
           </div>
        </div>
      </div>

      {/* Daily Goals Section */}
      <div className="mb-16 bg-white rounded-[3rem] p-8 md:p-12 shadow-sm border-2 border-indigo-50">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div className="flex-1">
            <div className="flex items-center space-x-3 mb-2">
              <h2 className="text-3xl font-black text-indigo-900">Цели на сегодня</h2>
              <span className="bg-yellow-100 text-yellow-700 px-3 py-1 rounded-full text-sm font-black">+{totalProgress} XP</span>
            </div>
            <p className="text-indigo-600 font-bold mb-6">Выполни задания, чтобы получить супер-силу!</p>
            
            <div className="space-y-4">
              {goals.map(goal => (
                <div key={goal.id} className="group cursor-pointer">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-3">
                      <span className="text-2xl">{goal.icon}</span>
                      <span className="font-bold text-indigo-900">{goal.label}</span>
                    </div>
                    <span className="text-sm font-black text-indigo-400">{goal.current} / {goal.total}</span>
                  </div>
                  <div className="h-3 bg-indigo-50 rounded-full overflow-hidden">
                    <div 
                      className={`h-full ${goal.color} transition-all duration-1000 ease-out`}
                      style={{ width: `${(goal.current / goal.total) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col items-center justify-center bg-indigo-50 rounded-[2.5rem] p-10 md:w-64">
            <div className="relative w-32 h-32 flex items-center justify-center mb-4">
              <svg className="w-full h-full transform -rotate-90">
                <circle
                  cx="64"
                  cy="64"
                  r="58"
                  stroke="currentColor"
                  strokeWidth="12"
                  fill="transparent"
                  className="text-white"
                />
                <circle
                  cx="64"
                  cy="64"
                  r="58"
                  stroke="currentColor"
                  strokeWidth="12"
                  fill="transparent"
                  strokeDasharray={364.4}
                  strokeDashoffset={364.4 - (364.4 * totalProgress) / 100}
                  strokeLinecap="round"
                  className="text-indigo-600 transition-all duration-1000 ease-in-out"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-black text-indigo-900">{totalProgress}%</span>
              </div>
            </div>
            <p className="text-indigo-900 font-black text-center">Общий прогресс</p>
          </div>
        </div>
      </div>

      {/* Features Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <FeatureCard 
          icon="👅" 
          title="Гимнастика" 
          desc="Веселые упражнения для языка и губ." 
          color="bg-pink-100"
          onClick={() => onStart(AppView.ARTICULATION)}
        />
        <FeatureCard 
          icon="📢" 
          title="Звуки" 
          desc="Ставим произношение сложных звуков с ИИ." 
          color="bg-sky-100"
          onClick={() => onStart(AppView.SOUND_PRACTICE)}
        />
         <FeatureCard 
          icon="🤖" 
          title="Общение" 
          desc="Живой диалог с понимающим роботом-другом." 
          color="bg-green-100"
          onClick={() => onStart(AppView.LIVE_SESSION)}
        />
      </div>
    </div>
  );
};

const FeatureCard: React.FC<{ icon: string; title: string; desc: string; color: string; onClick: () => void }> = ({ icon, title, desc, color, onClick }) => (
  <div 
    onClick={onClick}
    className={`${color} p-8 rounded-[2.5rem] cursor-pointer hover:shadow-lg transition-all transform hover:-translate-y-2 group`}
  >
    <div className="text-5xl mb-6 group-hover:scale-110 transition-transform">{icon}</div>
    <h3 className="text-2xl font-black text-indigo-900 mb-3">{title}</h3>
    <p className="text-indigo-800/60 font-bold">{desc}</p>
  </div>
);

export default Home;
