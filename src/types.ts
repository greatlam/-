export interface LyricLine {
  id: string;
  text: string;
  timestamp?: number; // in seconds
}

export interface SongMetadata {
  title: string;
  artist: string;
  album: string;
}

export type ThemeType = 'dark' | 'light' | 'pastel-red' | 'pastel-green' | 'pastel-blue' | 'pastel-sand' | 'cute';

export interface AppSettings {
  theme: ThemeType;
  timestampShortcut: string;
}
