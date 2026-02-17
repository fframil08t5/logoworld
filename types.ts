
export enum AppView {
  HOME = 'home',
  ARTICULATION = 'articulation',
  SOUND_PRACTICE = 'sound_practice',
  LIVE_SESSION = 'live_session',
  PROGRESS = 'progress'
}

export enum DifficultyLevel {
  EASY = 'easy',
  MEDIUM = 'medium',
  HARD = 'hard'
}

export interface Exercise {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  videoUrl?: string;
}

export interface ProgressEntry {
  date: string;
  score: number;
  sound: string;
}

export interface SoundCard {
  sound: string;
  words: string[];
  color: string;
}

export interface UserProfile {
  name: string;
  avatar: string;
  level: number;
  xp: number;
}

export interface LiveSessionHistory {
  id: string;
  date: string;
  timestamp: number;
  messages: string[];
}
