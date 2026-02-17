
import React, { useState, useEffect, useRef } from 'react';
import { ARTICULATION_EXERCISES } from '../constants';
import { Exercise, DifficultyLevel } from '../types';
import { GoogleGenAI, Modality } from '@google/genai';
import { decode, decodeAudioData } from '../services/audioUtils';

const ArticulationGym: React.FC = () => {
  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(null);
  const [timer, setTimer] = useState<number | null>(null);
  const [initialTimer, setInitialTimer] = useState<number>(10);
  const [difficulty, setDifficulty] = useState<DifficultyLevel>(DifficultyLevel.MEDIUM);
  const [isPlayingAudio, setIsPlayingAudio] = useState<string | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);

  const getDifficultySettings = (lvl: DifficultyLevel) => {
    switch (lvl) {
      case DifficultyLevel.EASY:
        return { duration: 5, note: 'Делай медленно и аккуратно.' };
      case DifficultyLevel.HARD:
        return { duration: 15, note: 'Делай максимально четко и быстро!' };
      case DifficultyLevel.MEDIUM:
      default:
        return { duration: 10, note: 'Старайся держать ритм.' };
    }
  };

  const startTraining = () => {
    const settings = getDifficultySettings(difficulty);
    setInitialTimer(settings.duration);
    setTimer(settings.duration);
  };

  const handleListen = async (ex: Exercise, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (isPlayingAudio) return;

    setIsPlayingAudio(ex.id);
    const settings = getDifficultySettings(difficulty);
    
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ 
          parts: [{ 
            text: `Прочитай четко инструкцию к упражнению "${ex.title}". Уровень сложности: ${difficulty === DifficultyLevel.EASY ? 'легкий' : difficulty === DifficultyLevel.HARD ? 'сложный' : 'средний'}. 
            Инструкция: ${ex.description} 
            Дополнительный совет: ${settings.note}` 
          }] 
        }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Kore' },
            },
          },
        },
      });

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (base64Audio) {
        if (!audioContextRef.current) {
          audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
        }
        const ctx = audioContextRef.current;
        const audioBuffer = await decodeAudioData(decode(base64Audio), ctx, 24000, 1);
        const source = ctx.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(ctx.destination);
        source.onended = () => setIsPlayingAudio(null);
        source.start();
      } else {
        setIsPlayingAudio(null);
      }
    } catch (err) {
      console.error("Audio playback error:", err);
      setIsPlayingAudio(null);
    }
  };

  useEffect(() => {
    if (timer !== null && timer > 0) {
      timerRef.current = setTimeout(() => {
        setTimer(timer - 1);
      }, 1000);
    }
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [timer]);

  const closeModal = () => {
    setSelectedExercise(null);
    setTimer(null);
    if (timerRef.current) clearTimeout(timerRef.current);
  };

  const resetExercise = () => {
    setTimer(null);
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="mb-8">
        <h2 className="text-3xl font-black text-indigo-900 mb-2">Артикуляционная гимнастика</h2>
        <p className="text-indigo-600">Разогрей свой язычок и губы перед занятиями!</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {ARTICULATION_EXERCISES.map((ex) => (
          <div 
            key={ex.id}
            onClick={() => setSelectedExercise(ex)}
            className="bg-white rounded-3xl p-6 shadow-sm border-2 border-transparent hover:border-indigo-200 transition-all cursor-pointer group flex flex-col"
          >
            <div className="relative aspect-video rounded-2xl overflow-hidden mb-4">
              <img src={ex.imageUrl} alt={ex.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
              <div className="absolute inset-0 bg-indigo-900/10 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="bg-white p-3 rounded-full shadow-lg text-indigo-600 font-bold">
                   Выбрать
                </div>
              </div>
            </div>
            <div className="flex justify-between items-start mb-2">
              <h3 className="text-xl font-bold text-indigo-900">{ex.title}</h3>
              <button 
                onClick={(e) => handleListen(ex, e)}
                disabled={isPlayingAudio === ex.id}
                className={`p-2 rounded-xl transition-all ${isPlayingAudio === ex.id ? 'bg-indigo-100 text-indigo-400' : 'bg-indigo-50 text-indigo-600 hover:bg-indigo-100'}`}
                title="Прослушать инструкцию"
              >
                {isPlayingAudio === ex.id ? (
                  <div className="w-5 h-5 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin" />
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217zM14.657 2.929a1 1 0 011.414 0A9.972 9.972 0 0119 10a9.972 9.972 0 01-2.929 7.071 1 1 0 01-1.414-1.414A7.971 7.971 0 0017 10c0-2.21-.894-4.208-2.343-5.657a1 1 0 010-1.414zm-2.829 2.828a1 1 0 011.415 0A5.982 5.982 0 0115 10a5.982 5.982 0 01-1.757 4.243 1 1 0 01-1.415-1.415A3.982 3.982 0 0013 10a3.982 3.982 0 00-1.172-2.828a1 1 0 010-1.415z" clipRule="evenodd" />
                  </svg>
                )}
              </button>
            </div>
            <p className="text-gray-600 text-sm leading-relaxed flex-grow">{ex.description}</p>
          </div>
        ))}
      </div>

      {selectedExercise && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-indigo-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-[2.5rem] p-8 max-w-lg w-full relative overflow-hidden">
            <button 
              onClick={closeModal}
              className="absolute top-6 right-6 text-gray-400 hover:text-indigo-600 transition-colors z-10"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            
            <h2 className="text-3xl font-black text-indigo-900 mb-4">{selectedExercise.title}</h2>
            
            {/* Difficulty Selector */}
            {timer === null && (
              <div className="flex justify-center space-x-2 mb-6 bg-indigo-50 p-1.5 rounded-2xl">
                <button
                  onClick={() => setDifficulty(DifficultyLevel.EASY)}
                  className={`flex-1 py-2 px-4 rounded-xl font-bold text-sm transition-all ${difficulty === DifficultyLevel.EASY ? 'bg-green-500 text-white shadow-md' : 'text-indigo-400 hover:bg-indigo-100'}`}
                >
                  Легко
                </button>
                <button
                  onClick={() => setDifficulty(DifficultyLevel.MEDIUM)}
                  className={`flex-1 py-2 px-4 rounded-xl font-bold text-sm transition-all ${difficulty === DifficultyLevel.MEDIUM ? 'bg-indigo-600 text-white shadow-md' : 'text-indigo-400 hover:bg-indigo-100'}`}
                >
                  Средне
                </button>
                <button
                  onClick={() => setDifficulty(DifficultyLevel.HARD)}
                  className={`flex-1 py-2 px-4 rounded-xl font-bold text-sm transition-all ${difficulty === DifficultyLevel.HARD ? 'bg-red-500 text-white shadow-md' : 'text-indigo-400 hover:bg-indigo-100'}`}
                >
                  Сложно
                </button>
              </div>
            )}

            <div className="relative rounded-3xl overflow-hidden bg-gray-100 aspect-square mb-6">
               <img src={selectedExercise.imageUrl} alt={selectedExercise.title} className="w-full h-full object-cover" />
               
               {timer !== null && (
                 <div className="absolute inset-0 bg-indigo-600/40 backdrop-blur-[2px] flex flex-col items-center justify-center text-white animate-in fade-in duration-300">
                    {timer > 0 ? (
                      <>
                        <span className="text-8xl font-black mb-2">{timer}</span>
                        <span className="text-xl font-bold uppercase tracking-widest">Держи!</span>
                      </>
                    ) : (
                      <div className="text-center animate-bounce">
                        <span className="text-8xl mb-4 block">⭐</span>
                        <span className="text-3xl font-black">МОЛОДЕЦ!</span>
                      </div>
                    )}
                 </div>
               )}
            </div>

            <div className="mb-8">
              <p className="text-lg text-gray-700 leading-relaxed font-medium italic mb-2">
                {difficulty === DifficultyLevel.EASY && "👶 " + getDifficultySettings(DifficultyLevel.EASY).note}
                {difficulty === DifficultyLevel.MEDIUM && "👧 " + getDifficultySettings(DifficultyLevel.MEDIUM).note}
                {difficulty === DifficultyLevel.HARD && "🦁 " + getDifficultySettings(DifficultyLevel.HARD).note}
              </p>
              <p className="text-gray-600 leading-relaxed">
                {selectedExercise.description}
              </p>
            </div>

            <div className="flex gap-4">
              {timer === 0 ? (
                <>
                  <button 
                    onClick={startTraining}
                    className="flex-1 py-4 rounded-2xl font-bold text-lg shadow-lg bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-200 transition-all flex items-center justify-center space-x-2"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    <span>Повторить</span>
                  </button>
                  <button 
                    onClick={resetExercise}
                    className="flex-1 py-4 rounded-2xl font-bold text-lg shadow-lg bg-white text-indigo-600 border-2 border-indigo-600 hover:bg-indigo-50 transition-all flex items-center justify-center"
                  >
                    <span>Готово</span>
                  </button>
                </>
              ) : (
                <>
                  <button 
                    onClick={startTraining}
                    disabled={timer !== null && timer > 0}
                    className={`flex-[2] py-4 rounded-2xl font-bold text-lg shadow-lg transition-all flex items-center justify-center space-x-2 ${
                      timer !== null && timer > 0
                      ? 'bg-gray-100 text-gray-400 shadow-none cursor-not-allowed' 
                      : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-200'
                    }`}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                    </svg>
                    <span>{timer !== null && timer > 0 ? 'Тренируемся...' : `Начать (${getDifficultySettings(difficulty).duration} сек)`}</span>
                  </button>
                  <button 
                    onClick={() => handleListen(selectedExercise)}
                    disabled={isPlayingAudio === selectedExercise.id || (timer !== null && timer > 0)}
                    className={`flex-1 py-4 rounded-2xl font-bold text-lg shadow-lg transition-all flex items-center justify-center space-x-2 border-2 ${
                      isPlayingAudio === selectedExercise.id || (timer !== null && timer > 0)
                      ? 'bg-gray-50 text-gray-300 border-gray-100 shadow-none'
                      : 'bg-white text-indigo-600 border-indigo-600 hover:bg-indigo-50 shadow-indigo-100'
                    }`}
                  >
                     {isPlayingAudio === selectedExercise.id ? (
                      <div className="w-6 h-6 border-4 border-indigo-400 border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                      </svg>
                    )}
                  </button>
                </>
              )}
            </div>
            
            {/* Progress bar at the bottom during training */}
            {timer !== null && timer > 0 && (
              <div className="absolute bottom-0 left-0 h-2 bg-indigo-200 w-full">
                <div 
                  className="h-full bg-indigo-600 transition-all duration-1000 ease-linear"
                  style={{ width: `${(timer / initialTimer) * 100}%` }}
                />
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ArticulationGym;
