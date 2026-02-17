
import React, { useState } from 'react';
import { SOUND_CARDS } from '../constants';
import { SoundCard } from '../types';
import { GoogleGenAI } from '@google/genai';

const SoundPractice: React.FC = () => {
  const [selectedSound, setSelectedSound] = useState<SoundCard | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleRecord = async (word: string) => {
    setIsRecording(true);
    setFeedback(null);
    setLoading(true);

    try {
      // Simulate speech analysis with Gemini (mocking the audio part for this example)
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Представь, что ты логопед. Ребенок тренирует звук "${selectedSound?.sound}" и произнес слово "${word}". 
                   Дай очень короткий, подбадривающий и полезный отзыв для ребенка (макс 2 предложения). 
                   Если звук правильный - похвали. Если нет - дай совет по положению языка.`,
      });
      
      setFeedback(response.text || "Молодец! Отличное произношение.");
    } catch (err) {
      setFeedback("Попробуй еще раз, у тебя обязательно получится!");
    } finally {
      setIsRecording(false);
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="mb-8">
        <h2 className="text-3xl font-black text-indigo-900 mb-2">Лаборатория звуков</h2>
        <p className="text-indigo-600">Выбирай звук и тренируйся вместе с ИИ-логопедом!</p>
      </div>

      {!selectedSound ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {SOUND_CARDS.map((card) => (
            <button
              key={card.sound}
              onClick={() => setSelectedSound(card)}
              className={`${card.color} p-8 rounded-[2rem] shadow-lg hover:scale-105 transition-transform flex flex-col items-center justify-center aspect-square`}
            >
              <span className="text-6xl font-black text-white mb-2">{card.sound}</span>
              <span className="text-white/80 font-bold uppercase text-xs tracking-widest">Тренировать</span>
            </button>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-[2.5rem] p-8 shadow-sm border-2 border-indigo-100">
          <div className="flex items-center justify-between mb-8">
            <button 
              onClick={() => setSelectedSound(null)}
              className="text-indigo-400 hover:text-indigo-600 flex items-center font-bold"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Назад
            </button>
            <div className={`${selectedSound.color} px-6 py-2 rounded-full text-white font-black text-2xl`}>
              Звук {selectedSound.sound}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {selectedSound.words.map((word) => (
              <div key={word} className="bg-sky-50 p-6 rounded-3xl flex items-center justify-between group">
                <span className="text-2xl font-bold text-indigo-900">{word}</span>
                <button 
                  disabled={loading}
                  onClick={() => handleRecord(word)}
                  className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${isRecording ? 'bg-red-500 animate-pulse' : 'bg-indigo-500 hover:bg-indigo-600'}`}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                  </svg>
                </button>
              </div>
            ))}
          </div>

          {feedback && (
            <div className="mt-8 bg-indigo-50 p-6 rounded-3xl border-l-4 border-indigo-500 animate-in fade-in slide-in-from-bottom-4 duration-300">
              <p className="text-indigo-900 font-bold text-lg">🤖 Совет от Логопеда:</p>
              <p className="text-indigo-700 text-lg">{feedback}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SoundPractice;
