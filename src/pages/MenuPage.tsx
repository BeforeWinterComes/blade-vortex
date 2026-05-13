import { useEffect } from 'react';
import { useGameStore } from '../store/gameStore';
import { useNavigate } from 'react-router-dom';

export function MenuPage() {
  const navigate = useNavigate();
  const { stats, loadFromStorage } = useGameStore();

  useEffect(() => {
    loadFromStorage();
  }, [loadFromStorage]);

  return (
    <div className="min-h-screen bg-[#0a0a1a] flex flex-col items-center justify-center p-8 relative overflow-hidden">
      <div className="absolute inset-0 opacity-20">
        <div className="absolute inset-0" style={{
          backgroundImage: `
            linear-gradient(rgba(0, 255, 170, 0.1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0, 255, 170, 0.1) 1px, transparent 1px)
          `,
          backgroundSize: '50px 50px',
        }} />
      </div>

      <div className="relative z-10 text-center">
        <div className="mb-2">
          <span className="text-6xl">⚔️</span>
        </div>
        
        <h1 
          className="text-6xl font-bold mb-4 tracking-wider"
          style={{
            color: '#00ffaa',
            textShadow: '0 0 30px rgba(0, 255, 170, 0.5), 0 0 60px rgba(0, 255, 170, 0.3)',
          }}
        >
          刀锋漩涡
        </h1>
        
        <p className="text-[#888] text-lg mb-12">
          Blade Vortex
        </p>

        <button
          onClick={() => navigate('/game')}
          className="px-16 py-5 text-2xl font-bold rounded-xl mb-8 transition-all duration-300 hover:scale-105 active:scale-95"
          style={{
            background: 'linear-gradient(135deg, #00ffaa 0%, #00cc88 100%)',
            color: '#0a0a1a',
            boxShadow: '0 0 30px rgba(0, 255, 170, 0.4)',
          }}
        >
          开始游戏
        </button>

        <div className="flex flex-col gap-4 mb-8">
          <button
            onClick={() => navigate('/collection')}
            className="px-12 py-3 text-lg rounded-lg transition-all duration-200 hover:scale-105"
            style={{
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              color: '#fff',
            }}
          >
            📖 装备图鉴
          </button>
          
          <button
            onClick={() => navigate('/stats')}
            className="px-12 py-3 text-lg rounded-lg transition-all duration-200 hover:scale-105"
            style={{
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              color: '#fff',
            }}
          >
            📊 战绩统计
          </button>
        </div>

        <div 
          className="p-6 rounded-xl mt-8"
          style={{
            background: 'rgba(0, 0, 0, 0.3)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
          }}
        >
          <p className="text-[#666] text-sm mb-4">历史最佳战绩</p>
          <div className="grid grid-cols-2 gap-6 text-left">
            <div>
              <p className="text-[#888] text-xs">最高波次</p>
              <p className="text-2xl font-bold" style={{ color: '#ffd700' }}>
                {stats.highestWave}
              </p>
            </div>
            <div>
              <p className="text-[#888] text-xs">最高等级</p>
              <p className="text-2xl font-bold" style={{ color: '#00ffaa' }}>
                {stats.highestLevel}
              </p>
            </div>
            <div>
              <p className="text-[#888] text-xs">总击杀数</p>
              <p className="text-2xl font-bold" style={{ color: '#ff4444' }}>
                {stats.totalKills.toLocaleString()}
              </p>
            </div>
            <div>
              <p className="text-[#888] text-xs">游戏场次</p>
              <p className="text-2xl font-bold" style={{ color: '#44aaff' }}>
                {stats.totalGames}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-12 text-[#444] text-sm">
          <p>🎮 触控/鼠标拖动移动角色</p>
          <p className="mt-1">⚔️ 旋转刀刃击杀敌人</p>
        </div>
      </div>

      <div 
        className="absolute bottom-4 text-[#333] text-xs"
      >
        刀锋漩涡 v1.0 | 霓虹赛博朋克风格
      </div>
    </div>
  );
}
