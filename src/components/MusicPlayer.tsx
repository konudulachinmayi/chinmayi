import { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipBack, SkipForward, Volume2, Music } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { TRACKS, Track } from '../constants';

export default function MusicPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);
  
  const currentTrack = TRACKS[currentTrackIndex];

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(() => setIsPlaying(false));
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, currentTrackIndex]);

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const currentProgress = (audioRef.current.currentTime / audioRef.current.duration) * 100;
      setProgress(currentProgress || 0);
    }
  };

  const handleTrackEnd = () => {
    skipForward();
  };

  const skipForward = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
  };

  const skipBackward = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
  };

  const togglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  // Format time for the display
  const formatTime = (time: number) => {
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const currentTimeDisplay = audioRef.current ? formatTime(audioRef.current.currentTime) : "00:00";
  const durationDisplay = audioRef.current && audioRef.current.duration ? formatTime(audioRef.current.duration) : "00:00";

  return (
    <>
      {/* library Module - Intended for the col-span-3 row-span-4 block */}
      <div className="bento-card p-6 flex flex-col gap-4 h-full">
        <h2 className="text-xs font-bold text-white/40 uppercase tracking-[0.2em] mb-2">Library</h2>
        <div className="space-y-2 flex-1 overflow-y-auto">
          {TRACKS.map((track, i) => (
            <div 
              key={track.id}
              onClick={() => {
                setCurrentTrackIndex(i);
                setIsPlaying(true);
              }}
              className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center gap-3 ${
                currentTrackIndex === i 
                  ? 'bg-neon-green/10 border-neon-green/20' 
                  : 'hover:bg-white/5 border-transparent'
              }`}
            >
              <div className={`w-8 h-8 rounded flex items-center justify-center font-bold text-xs ${
                currentTrackIndex === i ? 'bg-neon-green text-black' : 'bg-white/10 text-white/40'
              }`}>
                { (i + 1).toString().padStart(2, '0') }
              </div>
              <div className="flex flex-col overflow-hidden">
                <span className={`text-sm font-semibold truncate ${currentTrackIndex === i ? 'text-white' : 'text-white/60'}`}>
                  {track.title}
                </span>
                <span className="text-[10px] text-white/40">{track.artist}</span>
              </div>
            </div>
          ))}
        </div>
        
        <div className="mt-auto">
          <div className="w-full aspect-square bg-black/40 rounded-2xl border border-white/5 relative overflow-hidden flex items-center justify-center group">
            <AnimatePresence mode="wait">
              <motion.img
                key={currentTrack.id}
                src={currentTrack.cover}
                alt={currentTrack.title}
                initial={{ opacity: 0, scale: 1.1 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 w-full h-full object-cover opacity-40 group-hover:scale-110 transition-transform duration-700"
                referrerPolicy="no-referrer"
              />
            </AnimatePresence>
            <div className="absolute inset-0 bg-gradient-to-tr from-neon-green/20 to-transparent opacity-40" />
            <div className="z-10 text-center">
               <div className="w-16 h-16 rounded-full border-2 border-neon-green flex items-center justify-center mx-auto mb-2 shadow-[0_0_20px_rgba(0,255,102,0.3)] bg-black/40">
                  {isPlaying ? (
                    <motion.div className="flex gap-1">
                      {[1, 2, 3].map((i) => (
                        <motion.div
                          key={i}
                          animate={{ height: [8, 16, 8] }}
                          transition={{ repeat: Infinity, duration: 0.6, delay: i * 0.2 }}
                          className="w-1 bg-neon-green rounded-full"
                        />
                      ))}
                    </motion.div>
                  ) : (
                    <Play className="text-neon-green ml-1" fill="currentColor" size={24} />
                  )}
               </div>
               <p className="text-[10px] font-bold text-neon-green uppercase tracking-widest">{isPlaying ? 'Direct Feed Active' : 'System Standby'}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Controls Module - Intended for another bento block */}
      <div className="bento-card p-6 flex flex-col gap-6 items-center justify-center h-full">
         <div className="w-full">
            <div className="flex justify-between mb-2">
               <span className="text-[10px] font-mono text-white/40">{currentTimeDisplay}</span>
               <span className="text-[10px] font-mono text-white/40">{durationDisplay}</span>
            </div>
            <div className="h-1 w-full bg-white/10 rounded-full overflow-hidden">
               <motion.div 
                className="h-full bg-neon-green shadow-[0_0_10px_#00FF66]"
                style={{ width: `${progress}%` }}
               />
            </div>
         </div>
         <div className="flex items-center gap-8">
            <button 
              onClick={skipBackward}
              className="opacity-40 hover:opacity-100 text-white transition-opacity cursor-pointer focus:outline-none"
            >
              <SkipBack size={24} fill="currentColor" />
            </button>
            <button 
              onClick={togglePlay}
              className="w-14 h-14 bg-white rounded-full flex items-center justify-center text-black hover:scale-105 transition-transform cursor-pointer shadow-xl focus:outline-none"
            >
              {isPlaying ? <Pause fill="currentColor" size={28} /> : <Play fill="currentColor" size={28} className="translate-x-0.5" />}
            </button>
            <button 
              onClick={skipForward}
              className="opacity-40 hover:opacity-100 text-white transition-opacity cursor-pointer focus:outline-none"
            >
              <SkipForward size={24} fill="currentColor" />
            </button>
         </div>
         <div className="flex items-center gap-3 w-full px-4">
            <Volume2 className="w-4 h-4 text-white/30" />
            <div className="h-1 flex-1 bg-white/10 rounded-full">
               <div className="h-full bg-white/40 w-[70%]" />
            </div>
         </div>
      </div>

      <audio
        ref={audioRef}
        src={currentTrack.url}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleTrackEnd}
      />
    </>
  );
}
