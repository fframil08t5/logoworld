
import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from 'recharts';
import { LiveSessionHistory } from '../types';

const mockData = [
  { name: 'Пн', score: 65 },
  { name: 'Вт', score: 70 },
  { name: 'Ср', score: 68 },
  { name: 'Чт', score: 85 },
  { name: 'Пт', score: 90 },
  { name: 'Сб', score: 88 },
  { name: 'Вс', score: 95 },
];

const soundStats = [
  { sound: 'Р', progress: 45, color: '#f87171' },
  { sound: 'Л', progress: 80, color: '#fbbf24' },
  { sound: 'Ш', progress: 60, color: '#60a5fa' },
  { sound: 'С', progress: 95, color: '#4ade80' },
];

const ProgressDashboard: React.FC = () => {
  const [history, setHistory] = useState<LiveSessionHistory[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem('logoWorld_history');
    if (saved) {
      setHistory(JSON.parse(saved));
    }
  }, []);

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-12">
      <div>
        <h2 className="text-3xl font-black text-indigo-900 mb-2">Наши Успехи 🏆</h2>
        <p className="text-indigo-600">Ты делаешь огромные успехи! Посмотри на свои достижения.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border-2 border-indigo-50">
          <h3 className="text-xl font-bold text-indigo-900 mb-6 text-center">Динамика обучения</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={mockData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                <YAxis hide />
                <Tooltip 
                  contentStyle={{ borderRadius: '1rem', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Line 
                  type="monotone" 
                  dataKey="score" 
                  stroke="#4f46e5" 
                  strokeWidth={4} 
                  dot={{ r: 6, fill: '#4f46e5' }}
                  activeDot={{ r: 8 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border-2 border-indigo-50">
          <h3 className="text-xl font-bold text-indigo-900 mb-6 text-center">Прогресс по звукам</h3>
          <div className="h-64 w-full">
             <ResponsiveContainer width="100%" height="100%">
              <BarChart data={soundStats}>
                <XAxis dataKey="sound" axisLine={false} tickLine={false} />
                <Bar dataKey="progress" radius={[10, 10, 0, 0]}>
                  {soundStats.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard label="Выполнено упражнений" value="24" icon="⭐" />
        <StatCard label="Минут занятий" value="150" icon="⏱️" />
        <StatCard label="Новых слов выучено" value="42" icon="📚" />
      </div>

      {/* Conversation History Section */}
      <div className="space-y-6">
        <h3 className="text-2xl font-black text-indigo-900">История разговоров 💬</h3>
        {history.length === 0 ? (
          <div className="bg-white p-12 rounded-[2.5rem] text-center border-2 border-dashed border-indigo-100">
            <p className="text-indigo-300 font-bold">Здесь появятся записи ваших бесед с ЛогоБотом</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {history.map((session) => (
              <div 
                key={session.id} 
                className="bg-white rounded-3xl p-6 shadow-sm border-2 border-indigo-50 hover:border-indigo-200 transition-colors"
              >
                <div 
                  className="flex items-center justify-between cursor-pointer"
                  onClick={() => setExpandedId(expandedId === session.id ? null : session.id)}
                >
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-indigo-100 rounded-2xl flex items-center justify-center text-2xl">🤖</div>
                    <div>
                      <p className="font-black text-indigo-900">Занятие с ЛогоБотом</p>
                      <p className="text-sm text-indigo-400 font-bold">{session.date}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <span className="bg-sky-50 text-indigo-600 px-3 py-1 rounded-full text-xs font-black">
                      {session.messages.length} сообщений
                    </span>
                    <svg 
                      xmlns="http://www.w3.org/2000/svg" 
                      className={`h-6 w-6 text-indigo-300 transition-transform ${expandedId === session.id ? 'rotate-180' : ''}`} 
                      fill="none" 
                      viewBox="0 0 24 24" 
                      stroke="currentColor"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>

                {expandedId === session.id && (
                  <div className="mt-6 pt-6 border-t border-indigo-50 space-y-4 animate-in fade-in duration-300">
                    {session.messages.map((line, idx) => (
                      <div key={idx} className={`flex ${line.startsWith('🤖') ? 'justify-start' : 'justify-end'}`}>
                        <div className={`max-w-[90%] px-4 py-2 rounded-2xl font-bold text-sm ${
                          line.startsWith('🤖') 
                            ? 'bg-indigo-50 text-indigo-900 rounded-bl-none' 
                            : 'bg-sky-50 text-gray-800 rounded-br-none'
                        }`}>
                          {line.substring(3)}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const StatCard: React.FC<{ label: string; value: string; icon: string }> = ({ label, value, icon }) => (
  <div className="bg-white p-6 rounded-3xl shadow-sm border border-indigo-50 flex items-center space-x-4">
    <div className="text-4xl">{icon}</div>
    <div>
      <p className="text-3xl font-black text-indigo-900">{value}</p>
      <p className="text-sm text-gray-500 font-bold">{label}</p>
    </div>
  </div>
);

export default ProgressDashboard;
