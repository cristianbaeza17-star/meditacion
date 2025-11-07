export enum AppState {
  SETUP,
  LOADING,
  PLAYING,
}

export interface MeditationData {
  imageUrl: string;
  audioBase64: string;
  theme: string;
  script: string;
}

export enum MessageAuthor {
  USER = 'user',
  BOT = 'bot',
}

export interface ChatMessage {
  author: MessageAuthor;
  text: string;
}
