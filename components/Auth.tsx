
import React, { useState } from 'react';
import { UserProfile } from '../types';

interface AuthProps {
  onLogin: (profile: UserProfile) => void;
}

const AVATARS = ['🦁', '🦊', '🐨', '🐷', '🤖', '🦄', '🦖', '🐼'];

const Auth: React.FC<AuthProps> = ({ onLogin }) => {
  const [name, setName] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState(AVATARS[0]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const newProfile: UserProfile = {
      name: name.trim(),
      avatar: selectedAvatar,
      level: 1,
      xp: 0
    };
    onLogin(newProfile);
  };

  return (
    <div className="min-h-screen bg-sky-50 flex items-center justify-center p-6">
      <div className="bg-white rounded-[3rem] shadow-2xl p-8 md:p-12 max-w-lg w-full transform transition-all border-b-8 border-indigo-200">
        <div className="text-center mb-10">
          <div className="w-24 h-24 bg-indigo-500 rounded-3xl mx-auto flex items-center justify-center text-white text-5xl font-black mb-6 shadow-lg rotate-3">
            L
          </div>
          <h1 className="text-4xl font-black text-indigo-900 mb-2">Добро пожаловать!</h1>
          <p className="text-indigo-600 font-bold">Давай создадим твой профиль лого-героя</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          <div>
            <label className="block text-indigo-900 font-black mb-3 text-lg">Как тебя зовут?</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Введи свое имя"
              className="w-full px-6 py-4 rounded-2xl bg-indigo-50 border-2 border-transparent focus:border-indigo-500 focus:outline-none text-xl font-bold text-indigo-900 placeholder-indigo-300 transition-all"
              required
            />
          </div>

          <div>
            <label className="block text-indigo-900 font-black mb-3 text-lg">Выбери аватар</label>
            <div className="grid grid-cols-4 gap-3">
              {AVATARS.map((avatar) => (
                <button
                  key={avatar}
                  type="button"
                  onClick={() => setSelectedAvatar(avatar)}
                  className={`text-3xl p-3 rounded-2xl transition-all ${
                    selectedAvatar === avatar
                      ? 'bg-indigo-500 scale-110 shadow-md'
                      : 'bg-indigo-50 hover:bg-indigo-100'
                  }`}
                >
                  {avatar}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={!name.trim()}
            className={`w-full py-5 rounded-2xl text-2xl font-black text-white shadow-xl transition-all transform hover:-translate-y-1 active:translate-y-0 ${
              !name.trim() 
                ? 'bg-gray-300 cursor-not-allowed shadow-none' 
                : 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-200'
            }`}
          >
            Поехали! 🚀
          </button>
        </form>
      </div>
    </div>
  );
};

export default Auth;
