
import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI, Modality, Blob, LiveServerMessage } from '@google/genai';
import { encode, decode, decodeAudioData } from '../services/audioUtils';
import { LiveSessionHistory } from '../types';

const LiveSession: React.FC = () => {
  const [isActive, setIsActive] = useState(false);
  const [transcription, setTranscription] = useState<string[]>([]);
  const [isConnecting, setIsConnecting] = useState(false);
  const [cameraEnabled, setCameraEnabled] = useState(false);
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const sessionRef = useRef<any>(null);
  const nextStartTimeRef = useRef<number>(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const frameIntervalRef = useRef<number | null>(null);

  const startSession = async () => {
    setIsConnecting(true);
    setCameraEnabled(false);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      outputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: true,
        video: { width: 640, height: 480 } 
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setCameraEnabled(true);
      }
      
      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-12-2025',
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } },
          },
          systemInstruction: 'Ты дружелюбный робот-логопед для детей по имени ЛогоБот. Твоя задача — общаться с ребенком, предлагать короткие игровые задания на повторение слов и звуков. ТЫ МОЖЕШЬ ВИДЕТЬ РЕБЕНКА через камеру, поэтому можешь комментировать его действия, игрушки или мимику. Будь веселым, хвали за старания. Говори короткими предложениями, понятными 5-летнему ребенку.',
          outputAudioTranscription: {},
          inputAudioTranscription: {},
        },
        callbacks: {
          onopen: () => {
            console.debug('Session opened');
            const source = audioContextRef.current!.createMediaStreamSource(stream);
            const scriptProcessor = audioContextRef.current!.createScriptProcessor(4096, 1, 1);
            
            scriptProcessor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              const l = inputData.length;
              const int16 = new Int16Array(l);
              for (let i = 0; i < l; i++) {
                int16[i] = inputData[i] * 32768;
              }
              const pcmBlob: Blob = {
                data: encode(new Uint8Array(int16.buffer)),
                mimeType: 'audio/pcm;rate=16000',
              };
              
              sessionPromise.then(session => {
                session.sendRealtimeInput({ media: pcmBlob });
              });
            };
            
            source.connect(scriptProcessor);
            scriptProcessor.connect(audioContextRef.current!.destination);

            frameIntervalRef.current = window.setInterval(() => {
              if (videoRef.current && canvasRef.current) {
                const video = videoRef.current;
                const canvas = canvasRef.current;
                const context = canvas.getContext('2d');
                
                if (context && video.videoWidth > 0) {
                  canvas.width = 320; 
                  canvas.height = (video.videoHeight / video.videoWidth) * 320;
                  context.drawImage(video, 0, 0, canvas.width, canvas.height);
                  
                  canvas.toBlob((blob) => {
                    if (blob) {
                      const reader = new FileReader();
                      reader.onloadend = () => {
                        const base64Data = (reader.result as string).split(',')[1];
                        sessionPromise.then(session => {
                          session.sendRealtimeInput({
                            media: { data: base64Data, mimeType: 'image/jpeg' }
                          });
                        });
                      };
                      reader.readAsDataURL(blob);
                    }
                  }, 'image/jpeg', 0.5);
                }
              }
            }, 1000);

            setIsActive(true);
            setIsConnecting(false);
          },
          onmessage: async (message: LiveServerMessage) => {
            if (message.serverContent?.outputTranscription) {
               setTranscription(prev => [...prev, `🤖: ${message.serverContent?.outputTranscription?.text}`]);
            }
            if (message.serverContent?.inputTranscription) {
               setTranscription(prev => [...prev, `👤: ${message.serverContent?.inputTranscription?.text}`]);
            }

            const audioData = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
            if (audioData && outputAudioContextRef.current) {
              const ctx = outputAudioContextRef.current;
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
              
              const buffer = await decodeAudioData(decode(audioData), ctx, 24000, 1);
              const source = ctx.createBufferSource();
              source.buffer = buffer;
              source.connect(ctx.destination);
              source.onended = () => sourcesRef.current.delete(source);
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += buffer.duration;
              sourcesRef.current.add(source);
            }

            if (message.serverContent?.interrupted) {
              sourcesRef.current.forEach(s => s.stop());
              sourcesRef.current.clear();
              nextStartTimeRef.current = 0;
            }
          },
          onerror: (e) => console.error('Live API Error', e),
          onclose: () => {
            setIsActive(false);
            if (frameIntervalRef.current) clearInterval(frameIntervalRef.current);
          },
        },
      });

      sessionRef.current = await sessionPromise;
    } catch (err) {
      console.error(err);
      setIsConnecting(false);
    }
  };

  const saveHistory = (msgs: string[]) => {
    if (msgs.length === 0) return;
    
    const savedHistoryStr = localStorage.getItem('logoWorld_history') || '[]';
    const history: LiveSessionHistory[] = JSON.parse(savedHistoryStr);
    
    const newEntry: LiveSessionHistory = {
      id: Date.now().toString(),
      date: new Date().toLocaleString('ru-RU'),
      timestamp: Date.now(),
      messages: msgs
    };
    
    localStorage.setItem('logoWorld_history', JSON.stringify([newEntry, ...history]));
  };

  const stopSession = () => {
    // Save transcription before clearing state
    if (transcription.length > 0) {
      saveHistory(transcription);
    }

    if (sessionRef.current) sessionRef.current.close();
    if (audioContextRef.current) audioContextRef.current.close();
    if (outputAudioContextRef.current) outputAudioContextRef.current.close();
    if (frameIntervalRef.current) clearInterval(frameIntervalRef.current);
    
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
      tracks.forEach(track => track.stop());
    }
    
    setIsActive(false);
    setTranscription([]);
    setCameraEnabled(false);
  };

  useEffect(() => {
    return () => {
      // Logic for cleanup handled by stopSession
    };
  }, []);

  return (
    <div className="p-6 max-w-4xl mx-auto flex flex-col items-center">
      <div className="text-center mb-10">
        <h2 className="text-4xl font-black text-indigo-900 mb-4 tracking-tight">Разговор с ЛогоБотом</h2>
        <p className="text-indigo-600 text-lg">ЛогоБот теперь тебя видит и слышит! Покажи ему свои игрушки или улыбнись.</p>
      </div>

      <div className="flex flex-col md:flex-row items-center justify-center gap-8 w-full mb-12">
        <div className={`relative w-48 h-48 md:w-64 md:h-64 rounded-full flex flex-col items-center justify-center transition-all duration-500 ${isActive ? 'bg-indigo-500 shadow-2xl scale-105 shadow-indigo-200' : 'bg-gray-200'}`}>
          <div className={`text-7xl md:text-9xl mb-2 transition-transform ${isActive ? 'animate-bounce' : ''}`}>🤖</div>
          <span className={`text-xs font-black uppercase tracking-widest ${isActive ? 'text-indigo-200' : 'text-gray-400'}`}>ЛогоБот</span>
          {isActive && (
            <div className="absolute inset-0 rounded-full border-4 border-indigo-400 animate-ping opacity-30"></div>
          )}
        </div>

        <div className="relative w-48 h-48 md:w-64 md:h-64 rounded-[2.5rem] overflow-hidden bg-indigo-900 shadow-xl border-4 border-white group">
          <video 
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className={`w-full h-full object-cover transform -scale-x-100 transition-opacity duration-500 ${cameraEnabled ? 'opacity-100' : 'opacity-0'}`}
          />
          {!cameraEnabled && (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-white/50 space-y-2">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
              <span className="text-xs font-bold uppercase tracking-widest">Камера выключена</span>
            </div>
          )}
          {isActive && (
             <div className="absolute bottom-4 right-4 bg-red-500 w-3 h-3 rounded-full animate-pulse shadow-[0_0_8px_rgba(239,68,68,1)]"></div>
          )}
        </div>
      </div>

      <canvas ref={canvasRef} className="hidden" />

      <div className="w-full bg-white rounded-3xl p-8 shadow-lg min-h-[250px] max-h-[400px] overflow-y-auto flex flex-col space-y-3 border-2 border-indigo-50">
        {transcription.length === 0 ? (
          <p className="text-gray-400 text-center italic text-lg my-auto">Здесь будет текст вашего разговора...</p>
        ) : (
          transcription.map((line, i) => (
            <div key={i} className={`flex ${line.startsWith('🤖') ? 'justify-start' : 'justify-end'} animate-in fade-in slide-in-from-bottom-2 duration-300`}>
              <div className={`max-w-[85%] px-5 py-3 rounded-2xl font-bold text-lg ${
                line.startsWith('🤖') 
                  ? 'bg-indigo-50 text-indigo-900 rounded-bl-none' 
                  : 'bg-sky-50 text-gray-800 rounded-br-none'
              }`}>
                {line.substring(3)}
              </div>
            </div>
          ))
        )}
      </div>

      <div className="mt-10">
        {!isActive ? (
          <button 
            onClick={startSession}
            disabled={isConnecting}
            className={`bg-indigo-600 text-white px-12 py-5 rounded-2xl text-xl font-black hover:bg-indigo-700 shadow-xl shadow-indigo-200 transition-all flex items-center space-x-3 active:scale-95 ${isConnecting ? 'opacity-50' : ''}`}
          >
            {isConnecting ? (
              <>
                <div className="w-6 h-6 border-4 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Подключаемся...</span>
              </>
            ) : (
              <>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                </svg>
                <span>Начать занятие</span>
              </>
            )}
          </button>
        ) : (
          <button 
            onClick={stopSession}
            className="bg-white text-red-500 border-4 border-red-500 px-12 py-5 rounded-2xl text-xl font-black hover:bg-red-50 shadow-xl shadow-red-100 transition-all active:scale-95"
          >
            Завершить встречу
          </button>
        )}
      </div>
    </div>
  );
};

export default LiveSession;
