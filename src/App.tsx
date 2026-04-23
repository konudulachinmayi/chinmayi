/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import MusicPlayer from './components/MusicPlayer';
import SnakeGame from './components/SnakeGame';
import { motion } from 'motion/react';
import { Power, Terminal, Github } from 'lucide-react';

export default function App() {
  return (
    <div className="relative min-h-screen bg-dark-bg text-gray-200 p-6 flex flex-col gap-6 selection:bg-neon-green selection:text-black">
      {/* Scanline effect from design isn't explicitly in design HTML but kept as vibe if needed, but design HTML uses bg and radial grid */}
      
      {/* Header Module */}
      <header className="flex justify-between items-center bg-white/5 border border-white/10 rounded-2xl px-8 py-4 backdrop-blur-md shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-3 h-3 rounded-full bg-neon-green shadow-[0_0_10px_#00FF66]"></div>
          <h1 className="text-xl font-bold tracking-tighter uppercase text-neon-green">
            SYNTH-SNAKE <span className="text-white/40 font-normal ml-2 tracking-widest text-xs">v1.0.42</span>
          </h1>
        </div>
        <div className="flex gap-8 text-xs font-mono tracking-widest text-white/60">
          <div className="flex flex-col">
            <span className="text-[10px] text-white/30 uppercase leading-tight">System Status</span>
            <span className="text-neon-green">STABLE</span>
          </div>
          <div className="flex flex-col text-right">
            <span className="text-[10px] text-white/30 uppercase leading-tight">Audio Engine</span>
            <span>NEON-CORE v2</span>
          </div>
        </div>
      </header>

      {/* Bento Grid Container */}
      <main className="grid grid-cols-12 grid-rows-6 gap-6 flex-1 min-h-0">
        <MusicPlayer />
        <SnakeGame />
        
        {/* Bottom Accent Module - col-span-3 row-span-2 */}
        <div className="col-span-3 row-span-2 bg-neon-green border border-white/10 rounded-[2rem] p-6 flex flex-col justify-between overflow-hidden relative group">
           <div className="absolute -right-4 -bottom-4 opacity-10 transition-transform duration-700 group-hover:scale-125">
              <Terminal size={128} className="text-black" />
           </div>
           <span className="text-black font-black text-xs uppercase tracking-widest leading-none z-10">
             Active Session Node 74
           </span>
           <div className="flex items-end gap-1.5 z-10">
              {[...Array(8)].map((_, i) => (
                <motion.div
                  key={i}
                  animate={{ height: [12, 32, 16, 40, 20] }}
                  transition={{ repeat: Infinity, duration: 2, delay: i * 0.1 }}
                  className="w-1.5 bg-black/40 rounded-t-sm"
                />
              ))}
           </div>
        </div>
      </main>
    </div>
  );
}
