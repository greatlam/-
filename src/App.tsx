import React, { useState, useRef, useEffect, useCallback } from 'react';
import { 
  Play, 
  Pause, 
  SkipBack, 
  SkipForward, 
  Upload, 
  Download, 
  Music, 
  Edit3,
  Check,
  Keyboard,
  Settings,
  Palette,
  Info,
  History,
  Type as TypeIcon
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { SongMetadata, ThemeType, AppSettings } from './types';
import { cn, formatTime } from './lib/utils';

const THEMES: { id: ThemeType; name: string; color: string }[] = [
  { id: 'dark', name: 'Dark', color: '#0a0a0a' },
  { id: 'light', name: 'Light', color: '#ffffff' },
  { id: 'pastel-red', name: 'Soft Red', color: '#fb7185' },
  { id: 'pastel-green', name: 'Soft Green', color: '#4ade80' },
  { id: 'pastel-blue', name: 'Soft Blue', color: '#60a5fa' },
  { id: 'pastel-sand', name: 'Soft Sand', color: '#eab308' },
  { id: 'cute', name: 'Cute Pink', color: '#f472b6' },
];

export default function App() {
  // App State
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [metadata, setMetadata] = useState<SongMetadata>({ title: '', artist: '', album: '' });
  const [isEditingMetadata, setIsEditingMetadata] = useState(false);
  
  // Editor State
  const [editorText, setEditorText] = useState('');
  const [settings, setSettings] = useState<AppSettings>({
    theme: 'dark',
    timestampShortcut: 'Enter'
  });
  const [showSettings, setShowSettings] = useState(false);
  const [isCapturingShortcut, setIsCapturingShortcut] = useState(false);

  const audioRef = useRef<HTMLAudioElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Apply Theme
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', settings.theme);
  }, [settings.theme]);

  // Handle audio file upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAudioFile(file);
      const url = URL.createObjectURL(file);
      setAudioUrl(url);
      setMetadata(prev => ({ ...prev, title: file.name.replace(/\.[^/.]+$/, "") }));
    }
  };

  // Audio controls
  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) audioRef.current.pause();
      else audioRef.current.play();
      setIsPlaying(!isPlaying);
    }
  };

  const onTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
    }
  };

  const onLoadedMetadata = () => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = parseFloat(e.target.value);
    if (audioRef.current) {
      audioRef.current.currentTime = time;
      setCurrentTime(time);
    }
  };

  // Insert Timestamp at Cursor
  const insertTimestamp = useCallback(() => {
    if (!textareaRef.current) return;

    const textarea = textareaRef.current;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = textarea.value;
    
    const timestamp = `[${formatTime(currentTime)}]`;
    
    // Find the start of the current line to insert timestamp there
    const beforeCursor = text.substring(0, start);
    const lastNewline = beforeCursor.lastIndexOf('\n');
    const lineStart = lastNewline === -1 ? 0 : lastNewline + 1;
    
    const newText = text.substring(0, lineStart) + timestamp + text.substring(lineStart);
    setEditorText(newText);
    
    // Restore cursor position (offset by timestamp length)
    setTimeout(() => {
      textarea.focus();
      const newPos = start + timestamp.length;
      textarea.setSelectionRange(newPos, newPos);
    }, 0);
  }, [currentTime]);

  // Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isCapturingShortcut) {
        e.preventDefault();
        setSettings(prev => ({ ...prev, timestampShortcut: e.code }));
        setIsCapturingShortcut(false);
        return;
      }

      // Global Space for Play/Pause (only if not typing in inputs, but we want it in textarea if it's not the shortcut)
      if (e.code === 'Space' && e.target === document.body) {
        e.preventDefault();
        togglePlay();
      }

      // Custom Timestamp Shortcut
      if (e.code === settings.timestampShortcut) {
        // If it's Enter, we might want to prevent default if we're in the textarea
        if (e.target === textareaRef.current) {
          e.preventDefault();
          insertTimestamp();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPlaying, settings.timestampShortcut, isCapturingShortcut, insertTimestamp]);

  // Export LRC
  const exportLrc = () => {
    let header = `[ti:${metadata.title}]\n[ar:${metadata.artist}]\n[al:${metadata.album}]\n`;
    const content = header + editorText;
    
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${metadata.title || 'lyrics'}.lrc`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen flex flex-col transition-colors duration-300">
      {/* Header */}
      <header className="h-16 glass flex items-center justify-between px-6 z-20 sticky top-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center shadow-lg shadow-purple-500/20">
            <Music className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight leading-none">LRC Master</h1>
            <p className="text-[10px] opacity-50 uppercase tracking-widest mt-1">Pro Lyrics Editor</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button 
            onClick={() => setShowSettings(!showSettings)}
            className="p-2 rounded-full hover:bg-white/10 transition-colors"
            title="Settings"
          >
            <Settings className="w-5 h-5" />
          </button>
          
          <div className="h-6 w-px bg-white/10 mx-2" />

          <button 
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 transition-all text-sm font-medium"
          >
            <Upload className="w-4 h-4" />
            {audioFile ? 'Change' : 'Upload MP3'}
          </button>
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileUpload} 
            accept="audio/mp3" 
            className="hidden" 
          />
          
          <button 
            onClick={exportLrc}
            className="flex items-center gap-2 px-5 py-2 rounded-xl bg-[var(--accent)] text-white hover:opacity-90 transition-all text-sm font-bold shadow-lg shadow-purple-500/20"
          >
            <Download className="w-4 h-4" />
            Export
          </button>
        </div>
      </header>

      <main className="flex-1 flex overflow-hidden relative">
        {/* Settings Overlay */}
        <AnimatePresence>
          {showSettings && (
            <motion.div 
              initial={{ opacity: 0, x: 300 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 300 }}
              className="absolute right-0 top-0 bottom-0 w-80 glass z-30 p-6 shadow-2xl border-l border-white/10"
            >
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-lg font-bold flex items-center gap-2">
                  <Settings className="w-5 h-5" /> Settings
                </h2>
                <button onClick={() => setShowSettings(false)} className="opacity-50 hover:opacity-100">
                  <Check className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-8">
                {/* Theme Selector */}
                <section className="space-y-4">
                  <label className="text-xs font-bold uppercase tracking-widest opacity-40 flex items-center gap-2">
                    <Palette className="w-3 h-3" /> Visual Theme
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {THEMES.map(t => (
                      <button
                        key={t.id}
                        onClick={() => setSettings({ ...settings, theme: t.id })}
                        className={cn(
                          "w-full aspect-square rounded-xl border-2 transition-all flex items-center justify-center",
                          settings.theme === t.id ? "border-[var(--accent)] scale-110" : "border-transparent opacity-60 hover:opacity-100"
                        )}
                        style={{ backgroundColor: t.color }}
                        title={t.name}
                      >
                        {settings.theme === t.id && <Check className={cn("w-4 h-4", t.id === 'light' ? "text-black" : "text-white")} />}
                      </button>
                    ))}
                  </div>
                </section>

                {/* Shortcut Config */}
                <section className="space-y-4">
                  <label className="text-xs font-bold uppercase tracking-widest opacity-40 flex items-center gap-2">
                    <Keyboard className="w-3 h-3" /> Timestamp Shortcut
                  </label>
                  <button
                    onClick={() => setIsCapturingShortcut(true)}
                    className={cn(
                      "w-full p-4 rounded-xl border border-white/10 text-left transition-all",
                      isCapturingShortcut ? "bg-[var(--accent)] text-white scale-105" : "bg-white/5 hover:bg-white/10"
                    )}
                  >
                    <div className="text-[10px] opacity-50 mb-1">
                      {isCapturingShortcut ? 'Press any key...' : 'Click to change'}
                    </div>
                    <div className="text-xl font-mono font-bold">
                      {settings.timestampShortcut}
                    </div>
                  </button>
                </section>

                {/* Metadata */}
                <section className="space-y-4">
                  <label className="text-xs font-bold uppercase tracking-widest opacity-40 flex items-center gap-2">
                    <Info className="w-3 h-3" /> Song Info
                  </label>
                  <div className="space-y-2">
                    <input 
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[var(--accent)]"
                      placeholder="Title"
                      value={metadata.title}
                      onChange={e => setMetadata({...metadata, title: e.target.value})}
                    />
                    <input 
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[var(--accent)]"
                      placeholder="Artist"
                      value={metadata.artist}
                      onChange={e => setMetadata({...metadata, artist: e.target.value})}
                    />
                    <input 
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[var(--accent)]"
                      placeholder="Album"
                      value={metadata.album}
                      onChange={e => setMetadata({...metadata, album: e.target.value})}
                    />
                  </div>
                </section>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Unified Editor */}
        <div className="flex-1 flex flex-col p-6 gap-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full glass text-xs font-medium">
                <TypeIcon className="w-3 h-3 opacity-50" />
                Editor Mode
              </div>
              <div className="text-xs opacity-40 flex items-center gap-2">
                <History className="w-3 h-3" />
                Auto-saving...
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="text-sm font-mono font-bold px-3 py-1 rounded-lg bg-[var(--accent)] text-white shadow-lg">
                {formatTime(currentTime)}
              </div>
            </div>
          </div>

          <div className="flex-1 relative group">
            <textarea 
              ref={textareaRef}
              className="w-full h-full glass rounded-3xl p-8 text-xl font-medium leading-relaxed focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/30 resize-none custom-scrollbar transition-all"
              placeholder="Paste or type your lyrics here...&#10;Press your shortcut to insert timestamps."
              value={editorText}
              onChange={e => setEditorText(e.target.value)}
              spellCheck={false}
            />
            
            <div className="absolute bottom-6 right-8 flex items-center gap-4 opacity-0 group-hover:opacity-100 transition-opacity">
              <div className="px-3 py-1.5 rounded-lg glass text-[10px] font-bold uppercase tracking-wider">
                Shortcut: {settings.timestampShortcut}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Player Bar */}
      <footer className="h-24 glass border-t border-white/10 px-8 flex items-center">
        <div className="max-w-6xl mx-auto w-full grid grid-cols-3 items-center">
          {/* Song Info */}
          <div className="flex items-center gap-4">
            <div className={cn(
              "w-12 h-12 rounded-xl flex items-center justify-center shadow-lg transition-all",
              isPlaying ? "bg-[var(--accent)] animate-pulse" : "bg-white/10"
            )}>
              <Music className={cn("w-6 h-6", isPlaying ? "text-white" : "opacity-30")} />
            </div>
            <div className="min-w-0">
              <h3 className="font-bold truncate">{metadata.title || 'No Song Loaded'}</h3>
              <p className="text-xs opacity-50 truncate">{metadata.artist || 'Unknown Artist'}</p>
            </div>
          </div>

          {/* Controls */}
          <div className="flex flex-col items-center gap-2">
            <div className="flex items-center gap-6">
              <button className="opacity-40 hover:opacity-100 transition-colors">
                <SkipBack className="w-5 h-5" />
              </button>
              <button 
                onClick={togglePlay}
                className="w-12 h-12 rounded-full bg-[var(--fg)] text-[var(--bg)] flex items-center justify-center hover:scale-110 transition-transform shadow-xl"
              >
                {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current ml-1" />}
              </button>
              <button className="opacity-40 hover:opacity-100 transition-colors">
                <SkipForward className="w-5 h-5" />
              </button>
            </div>
            
            <div className="w-full flex items-center gap-3">
              <span className="text-[10px] font-mono opacity-40 w-10 text-right">{formatTime(currentTime)}</span>
              <div className="flex-1 h-1 bg-white/10 rounded-full relative group cursor-pointer">
                <input 
                  type="range"
                  min="0"
                  max={duration || 0}
                  step="0.1"
                  value={currentTime}
                  onChange={handleSeek}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                />
                <div 
                  className="absolute top-0 left-0 h-full bg-[var(--accent)] rounded-full"
                  style={{ width: `${(currentTime / (duration || 1)) * 100}%` }}
                />
              </div>
              <span className="text-[10px] font-mono opacity-40 w-10">{formatTime(duration)}</span>
            </div>
          </div>

          {/* Extra Actions */}
          <div className="flex justify-end gap-3">
            <button 
              onClick={() => textareaRef.current?.focus()}
              className="flex items-center gap-2 px-4 py-2 rounded-xl hover:bg-white/10 transition-all text-xs font-bold"
            >
              <Edit3 className="w-4 h-4" />
              Focus Editor
            </button>
          </div>
        </div>
      </footer>

      {/* Hidden Audio Element */}
      <audio 
        ref={audioRef}
        src={audioUrl || undefined}
        onTimeUpdate={onTimeUpdate}
        onLoadedMetadata={onLoadedMetadata}
        onEnded={() => setIsPlaying(false)}
      />
    </div>
  );
}
