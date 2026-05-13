import { useEffect, useRef } from 'react';
import { GameEngine } from '../game/GameEngine';
import { useGameStore } from '../store/gameStore';

export function GamePage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const { setGameState, updateStats, stats, loadFromStorage } = useGameStore();

  useEffect(() => {
    loadFromStorage();
  }, [loadFromStorage]);

  useEffect(() => {
    if (!canvasRef.current) return;

    const engine = new GameEngine(canvasRef.current);
    engineRef.current = engine;

    const unsubscribe = engine.subscribe((state) => {
      setGameState(state);
      
      if (state.status === 'gameover' || state.status === 'victory') {
        updateStats(state);
      }
    });

    return () => {
      unsubscribe();
      engine.pause();
    };
  }, [setGameState, updateStats]);

  return (
    <div className="w-full h-screen bg-[#0a0a1a] overflow-hidden">
      <div className="w-full h-full">
        <canvas
          ref={canvasRef}
          className="w-full h-full touch-none"
        />
      </div>
    </div>
  );
}
