import { useState, useEffect, useRef, useCallback } from 'react';
import { motion } from 'motion/react';
import { Trophy, RotateCcw, Play, ArrowUp, ArrowDown, ArrowLeft, ArrowRight } from 'lucide-react';
import { GAME_CONFIG } from '../constants';

type Point = { x: number; y: number };
type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

export default function SnakeGame() {
  const [snake, setSnake] = useState<Point[]>([{ x: 10, y: 10 }]);
  const [food, setFood] = useState<Point>({ x: 5, y: 5 });
  const [direction, setDirection] = useState<Direction>('RIGHT');
  const [isGameOver, setIsGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [isPaused, setIsPaused] = useState(true);
  const [speed, setSpeed] = useState(GAME_CONFIG.INITIAL_SPEED);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameLoopRef = useRef<number | null>(null);
  const lastUpdateRef = useRef<number>(0);

  const generateFood = useCallback(() => {
    const x = Math.floor(Math.random() * GAME_CONFIG.GRID_SIZE);
    const y = Math.floor(Math.random() * GAME_CONFIG.GRID_SIZE);
    return { x, y };
  }, []);

  const resetGame = () => {
    setSnake([{ x: 10, y: 10 }]);
    setFood(generateFood());
    setDirection('RIGHT');
    setIsGameOver(false);
    setScore(0);
    setSpeed(GAME_CONFIG.INITIAL_SPEED);
    setIsPaused(false);
  };

  const wrapPosition = (pos: number) => {
    if (pos < 0) return GAME_CONFIG.GRID_SIZE - 1;
    if (pos >= GAME_CONFIG.GRID_SIZE) return 0;
    return pos;
  };

  const moveSnake = useCallback(() => {
    if (isPaused || isGameOver) return;

    setSnake((prevSnake) => {
      const head = prevSnake[0];
      const newHead = { ...head };

      switch (direction) {
        case 'UP': newHead.y--; break;
        case 'DOWN': newHead.y++; break;
        case 'LEFT': newHead.x--; break;
        case 'RIGHT': newHead.x++; break;
      }

      // Check collision with self
      if (prevSnake.some((segment) => segment.x === newHead.x && segment.y === newHead.y)) {
        setIsGameOver(true);
        return prevSnake;
      }

      const updatedSnake = [newHead, ...prevSnake];

      // Check collision with food
      if (newHead.x === food.x && newHead.y === food.y) {
        setScore((s) => {
          const newScore = s + 10;
          if (newScore > highScore) setHighScore(newScore);
          return newScore;
        });
        setFood(generateFood());
        setSpeed((prev) => Math.max(GAME_CONFIG.MIN_SPEED, prev - GAME_CONFIG.SPEED_INCREMENT));
      } else {
        updatedSnake.pop();
      }

      // Wrap around wall logic
      updatedSnake[0].x = wrapPosition(updatedSnake[0].x);
      updatedSnake[0].y = wrapPosition(updatedSnake[0].y);

      return updatedSnake;
    });
  }, [direction, food, isPaused, isGameOver, generateFood, highScore]);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    switch (e.key) {
      case 'ArrowUp': if (direction !== 'DOWN') setDirection('UP'); break;
      case 'ArrowDown': if (direction !== 'UP') setDirection('DOWN'); break;
      case 'ArrowLeft': if (direction !== 'RIGHT') setDirection('LEFT'); break;
      case 'ArrowRight': if (direction !== 'LEFT') setDirection('RIGHT'); break;
      case ' ': setIsPaused((p) => !p); break;
    }
  }, [direction]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const draw = useCallback((ctx: CanvasRenderingContext2D) => {
    const size = ctx.canvas.width / GAME_CONFIG.GRID_SIZE;
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);

    // Draw Grid (minimal dot pattern is handled by CSS background in bento style)

    // Draw Food
    ctx.fillStyle = '#ec4899'; // Neon Pink
    ctx.shadowBlur = 15;
    ctx.shadowColor = '#ec4899';
    ctx.beginPath();
    ctx.arc(
      food.x * size + size / 2,
      food.y * size + size / 2,
      size / 2.5,
      0,
      Math.PI * 2
    );
    ctx.fill();

    // Draw Snake
    snake.forEach((segment, i) => {
      ctx.fillStyle = i === 0 ? '#00FF66' : 'rgba(0, 255, 102, 0.4)';
      ctx.shadowBlur = i === 0 ? 20 : 0;
      ctx.shadowColor = '#00FF66';
      
      const padding = 2;
      ctx.fillRect(
        segment.x * size + padding,
        segment.y * size + padding,
        size - padding * 2,
        size - padding * 2
      );
    });
  }, [snake, food]);

  useEffect(() => {
    const runGame = (time: number) => {
      if (time - lastUpdateRef.current > speed) {
        moveSnake();
        lastUpdateRef.current = time;
      }
      
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) draw(ctx);
      }
      
      gameLoopRef.current = requestAnimationFrame(runGame);
    };

    gameLoopRef.current = requestAnimationFrame(runGame);
    return () => {
      if (gameLoopRef.current) cancelAnimationFrame(gameLoopRef.current);
    };
  }, [moveSnake, draw, speed]);

  return (
    <>
      {/* Game Board Module - col-span-6 row-span-6 */}
      <div className="col-span-6 row-span-6 bg-black border-2 border-neon-green/20 rounded-[2rem] relative overflow-hidden flex flex-col h-full">
        <div className="absolute inset-0 opacity-10 pointer-events-none grid-pattern" />
        
        <div className="flex justify-between p-8 items-start z-10 shrink-0">
          <div className="flex flex-col">
            <span className="text-xs text-white/40 uppercase tracking-widest font-mono">Score</span>
            <span className="text-5xl font-black text-white font-mono tracking-tighter">{score.toLocaleString()}</span>
          </div>
          <div className="flex flex-col items-end">
            <span className="text-xs text-white/40 uppercase tracking-widest font-mono">High Score</span>
            <span className="text-xl font-bold text-neon-green font-mono tracking-tighter">{highScore.toLocaleString()}</span>
          </div>
        </div>

        <div className="flex-1 flex items-center justify-center p-8 min-h-0">
          <div className="aspect-square w-full max-h-full border border-white/5 relative bg-[#050508] rounded-xl overflow-hidden shadow-2xl">
            <canvas
              ref={canvasRef}
              width={400}
              height={400}
              className="w-full h-full"
            />
            {(isPaused || isGameOver) && (
              <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center gap-4">
                {isGameOver ? (
                  <>
                    <h3 className="text-4xl font-black text-neon-pink uppercase italic tracking-tighter">System Failure</h3>
                    <button
                      onClick={resetGame}
                      className="mt-4 px-8 py-3 bg-neon-pink text-white font-bold rounded-full shadow-[0_0_20px_rgba(236,72,153,0.4)] flex items-center gap-2 hover:scale-105 transition-transform cursor-pointer"
                    >
                      <RotateCcw size={20} /> Reboot
                    </button>
                  </>
                ) : (
                  <>
                    <h3 className="text-3xl font-bold text-white uppercase tracking-widest">Paused</h3>
                    <button
                      onClick={() => setIsPaused(false)}
                      className="mt-2 px-8 py-3 bg-neon-green text-black font-bold rounded-full shadow-[0_0_20px_rgba(0,255,102,0.4)] flex items-center gap-2 hover:scale-105 transition-transform cursor-pointer"
                    >
                      <Play size={20} fill="currentColor" /> Resume
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="p-6 flex justify-center z-10 shrink-0">
          <div className="px-6 py-2 bg-white/5 border border-white/10 rounded-full text-[10px] font-mono text-white/60 uppercase tracking-[0.3em]">
            Input required: ARROW KEYS to navigate
          </div>
        </div>
      </div>

      {/* Session Data Module - col-span-3 row-span-3 */}
      <div className="col-span-3 row-span-3 bento-card p-6 flex flex-col gap-4">
        <h2 className="text-xs font-bold text-white/40 uppercase tracking-[0.2em]">Session Data</h2>
        <div className="grid grid-cols-2 gap-4 flex-1">
          <div className="bg-white/5 rounded-2xl p-4 flex flex-col justify-center items-center text-center">
             <span className="text-[10px] text-white/30 uppercase mb-1">Score Delta</span>
             <span className="text-2xl font-bold text-neon-pink">+{score > 0 ? '10' : '0'}</span>
          </div>
          <div className="bg-white/5 rounded-2xl p-4 flex flex-col justify-center items-center text-center">
             <span className="text-[10px] text-white/30 uppercase mb-1">Speed</span>
             <span className="text-2xl font-bold text-neon-cyan">{Math.round(200 - speed)}</span>
          </div>
          <div className="col-span-2 bg-white/5 rounded-2xl p-4 flex items-center justify-between">
             <span className="text-[10px] text-white/30 uppercase">Snake Matrix</span>
             <span className="text-lg font-mono">{snake.length} Segments</span>
          </div>
        </div>
      </div>
    </>
  );
}
