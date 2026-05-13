import { useEffect } from 'react';
import { useGameStore } from '../store/gameStore';
import { useNavigate } from 'react-router-dom';
import { ENEMY_CONFIGS } from '../game/entities/enemyConfig';
import { ITEM_CONFIGS } from '../game/entities/itemConfig';

export function StatsPage() {
  const navigate = useNavigate();
  const { stats, loadFromStorage } = useGameStore();

  useEffect(() => {
    loadFromStorage();
  }, [loadFromStorage]);

  const enemyTypes = Object.keys(stats.killByType) as Array<keyof typeof ENEMY_CONFIGS>;
  const sortedEnemies = enemyTypes
    .filter(type => stats.killByType[type] > 0)
    .sort((a, b) => stats.killByType[b] - stats.killByType[a]);

  const itemTypes = Object.keys(stats.totalDrops) as Array<keyof typeof ITEM_CONFIGS>;
  const totalItems = itemTypes.reduce((sum, type) => sum + (stats.totalDrops[type] || 0), 0);

  return (
    <div className="min-h-screen bg-[#0a0a1a] text-white p-6">
      <div className="max-w-2xl mx-auto">
        <button
          onClick={() => navigate('/')}
          className="mb-6 text-[#00ffaa] hover:underline flex items-center gap-2"
        >
          <span>←</span> 返回
        </button>

        <h1 
          className="text-3xl font-bold text-center mb-8"
          style={{ color: '#00ffaa', textShadow: '0 0 20px rgba(0, 255, 170, 0.3)' }}
        >
          📊 战绩统计
        </h1>

        <div 
          className="rounded-xl p-6 mb-6"
          style={{ background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.1)' }}
        >
          <h2 className="text-xl font-bold mb-4 text-[#ffd700]">📈 游戏统计</h2>
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 rounded-lg" style={{ background: 'rgba(0, 0, 0, 0.3)' }}>
              <p className="text-[#888] text-sm">总游戏次数</p>
              <p className="text-2xl font-bold text-[#44aaff]">{stats.totalGames}</p>
            </div>
            <div className="p-4 rounded-lg" style={{ background: 'rgba(0, 0, 0, 0.3)' }}>
              <p className="text-[#888] text-sm">最高波次</p>
              <p className="text-2xl font-bold text-[#ffd700]">{stats.highestWave}</p>
            </div>
            <div className="p-4 rounded-lg" style={{ background: 'rgba(0, 0, 0, 0.3)' }}>
              <p className="text-[#888] text-sm">最高等级</p>
              <p className="text-2xl font-bold text-[#00ffaa]">{stats.highestLevel}</p>
            </div>
            <div className="p-4 rounded-lg" style={{ background: 'rgba(0, 0, 0, 0.3)' }}>
              <p className="text-[#888] text-sm">总击杀数</p>
              <p className="text-2xl font-bold text-[#ff4444]">{stats.totalKills.toLocaleString()}</p>
            </div>
          </div>
        </div>

        <div 
          className="rounded-xl p-6 mb-6"
          style={{ background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.1)' }}
        >
          <h2 className="text-xl font-bold mb-4 text-[#ff44ff]">🏆 击杀排行</h2>
          {sortedEnemies.length > 0 ? (
            <div className="space-y-2">
              {sortedEnemies.slice(0, 10).map((type, index) => {
                const config = ENEMY_CONFIGS[type];
                const count = stats.killByType[type];
                return (
                  <div 
                    key={type}
                    className="flex items-center justify-between p-3 rounded-lg"
                    style={{ background: 'rgba(0, 0, 0, 0.3)' }}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-lg font-bold text-[#888]">#{index + 1}</span>
                      <span 
                        className="w-4 h-4 rounded-full"
                        style={{ background: config?.color || '#fff' }}
                      />
                      <span className="text-white">{config?.name || type}</span>
                    </div>
                    <span className="font-bold text-[#ff44ff]">{count.toLocaleString()}</span>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-[#666] text-center py-4">还没有击杀记录，开始游戏吧！</p>
          )}
        </div>

        <div 
          className="rounded-xl p-6"
          style={{ background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.1)' }}
        >
          <h2 className="text-xl font-bold mb-4 text-[#44aaff]">💎 掉落统计</h2>
          <div className="text-center mb-4">
            <p className="text-[#888] text-sm">总掉落物品</p>
            <p className="text-3xl font-bold text-[#ffd700]">{totalItems.toLocaleString()}</p>
          </div>
          {itemTypes.filter(type => stats.totalDrops[type] > 0).length > 0 ? (
            <div className="grid grid-cols-3 gap-3">
              {itemTypes
                .filter(type => stats.totalDrops[type] > 0)
                .map(type => {
                  const config = ITEM_CONFIGS[type];
                  const count = stats.totalDrops[type];
                  return (
                    <div 
                      key={type}
                      className="p-3 rounded-lg text-center"
                      style={{ background: 'rgba(0, 0, 0, 0.3)' }}
                    >
                      <p className="text-2xl mb-1">{config?.symbol}</p>
                      <p className="text-sm text-[#888]">{config?.name}</p>
                      <p className="font-bold" style={{ color: config?.color }}>{count}</p>
                    </div>
                  );
                })}
            </div>
          ) : (
            <p className="text-[#666] text-center py-4">还没有掉落记录，继续加油！</p>
          )}
        </div>

        <div className="mt-8 text-center">
          <p className="text-[#444] text-sm">
            数据保存在本地浏览器中
          </p>
        </div>
      </div>
    </div>
  );
}
