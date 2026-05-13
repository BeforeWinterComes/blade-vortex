import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGameStore } from '../store/gameStore';
import { ENEMY_CONFIGS } from '../game/entities/enemyConfig';
import { ITEM_CONFIGS } from '../game/entities/itemConfig';
import { ELEMENT_COLORS } from '../game/types';

type TabType = 'weapons' | 'enemies' | 'items';

export function CollectionPage() {
  const navigate = useNavigate();
  const { stats, loadFromStorage } = useGameStore();
  const [activeTab, setActiveTab] = useState<TabType>('weapons');

  useEffect(() => {
    loadFromStorage();
  }, [loadFromStorage]);

  const enemyTypes = Object.keys(ENEMY_CONFIGS);
  const itemTypes = Object.keys(ITEM_CONFIGS);

  const weaponUpgrades = [
    { id: 1, name: '初始刀刃', level: 1, damage: 1, desc: '基础刀刃，无特殊效果', unlocked: true },
    { id: 2, name: '铁刃', level: 2, damage: 2, desc: '伤害+50%', unlocked: true },
    { id: 3, name: '月牙刃', level: 3, damage: 3, desc: '伤害+100%，攻击范围+20%', unlocked: true },
    { id: 4, name: '烈焰刀', level: 4, damage: 4, desc: '附加灼烧效果', unlocked: true },
    { id: 5, name: '焚天刃', level: 5, damage: 5, desc: '火焰风暴', unlocked: true },
  ];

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
          className="text-3xl font-bold text-center mb-6"
          style={{ color: '#00ffaa', textShadow: '0 0 20px rgba(0, 255, 170, 0.3)' }}
        >
          📖 装备图鉴
        </h1>

        <div className="flex gap-2 mb-6">
          {[
            { key: 'weapons' as TabType, label: '⚔️ 武器' },
            { key: 'enemies' as TabType, label: '👹 怪物' },
            { key: 'items' as TabType, label: '📦 道具' },
          ].map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className="flex-1 py-3 px-4 rounded-lg font-bold transition-all"
              style={{
                background: activeTab === tab.key ? '#00ffaa' : 'rgba(255, 255, 255, 0.05)',
                color: activeTab === tab.key ? '#0a0a1a' : '#888',
                border: activeTab === tab.key ? 'none' : '1px solid rgba(255, 255, 255, 0.1)',
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'weapons' && (
          <div className="space-y-4">
            {weaponUpgrades.map((weapon, index) => (
              <div
                key={weapon.id}
                className="p-4 rounded-xl"
                style={{
                  background: weapon.unlocked 
                    ? 'rgba(0, 255, 170, 0.1)' 
                    : 'rgba(255, 255, 255, 0.05)',
                  border: weapon.unlocked 
                    ? '1px solid rgba(0, 255, 170, 0.3)' 
                    : '1px solid rgba(255, 255, 255, 0.1)',
                  opacity: weapon.unlocked ? 1 : 0.5,
                }}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">🔪</span>
                    <div>
                      <h3 className="font-bold text-lg">{weapon.name}</h3>
                      <p className="text-sm" style={{ color: '#888' }}>等级 {weapon.level}</p>
                    </div>
                  </div>
                  {weapon.unlocked ? (
                    <span className="text-[#00ffaa]">✓ 已解锁</span>
                  ) : (
                    <span className="text-[#ff4444]">🔒 未解锁</span>
                  )}
                </div>
                <div className="flex gap-4 text-sm">
                  <span style={{ color: '#ffaa00' }}>伤害: {weapon.damage}</span>
                  <span style={{ color: '#888' }}>{weapon.desc}</span>
                </div>
              </div>
            ))}

            <div 
              className="p-4 rounded-xl"
              style={{ background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.1)' }}
            >
              <h3 className="font-bold mb-3">🔥 元素系统</h3>
              <div className="grid grid-cols-3 gap-3">
                {Object.entries(ELEMENT_COLORS).filter(([key]) => key !== 'none').map(([element, color]) => (
                  <div key={element} className="text-center p-3 rounded-lg" style={{ background: 'rgba(0,0,0,0.3)' }}>
                    <div 
                      className="w-8 h-8 rounded-full mx-auto mb-2"
                      style={{ background: color, boxShadow: `0 0 10px ${color}` }}
                    />
                    <p className="text-sm capitalize" style={{ color }}>{element}</p>
                  </div>
                ))}
              </div>
              <div className="mt-4 text-sm text-[#888]">
                <p>🔥 + ❄️ = 蒸汽 (视野遮蔽)</p>
                <p>🔥 + ⚡ = 爆燃 (爆炸伤害)</p>
                <p>❄️ + ⚡ = 风暴 (范围持续伤害)</p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'enemies' && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              {enemyTypes.map(type => {
                const config = ENEMY_CONFIGS[type as keyof typeof ENEMY_CONFIGS];
                const killCount = stats.killByType[type as keyof typeof stats.killByType] || 0;
                
                return (
                  <div
                    key={type}
                    className="p-3 rounded-lg"
                    style={{
                      background: config.isBoss 
                        ? 'rgba(255, 68, 255, 0.1)' 
                        : config.isElite 
                          ? 'rgba(255, 170, 0, 0.1)' 
                          : 'rgba(255, 255, 255, 0.05)',
                      border: config.isBoss 
                        ? '1px solid rgba(255, 68, 255, 0.3)' 
                        : config.isElite 
                          ? '1px solid rgba(255, 170, 0, 0.3)' 
                          : '1px solid rgba(255, 255, 255, 0.1)',
                    }}
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <div 
                        className="w-6 h-6 rounded-full"
                        style={{ background: config.color }}
                      />
                      <span className="font-bold text-sm">{config.name}</span>
                    </div>
                    <div className="text-xs space-y-1" style={{ color: '#888' }}>
                      <p>血量: {config.health}</p>
                      <p>伤害: {config.damage}</p>
                      {config.isBoss && <p className="text-[#ff44ff]">BOSS</p>}
                      {config.isElite && <p className="text-[#ffaa00]">精英</p>}
                    </div>
                    <p className="text-xs mt-2 text-[#666]">
                      击杀: <span style={{ color: '#ff44ff' }}>{killCount}</span>
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'items' && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-3">
              {itemTypes.map(type => {
                const config = ITEM_CONFIGS[type as keyof typeof ITEM_CONFIGS];
                const dropCount = stats.totalDrops[type as keyof typeof stats.totalDrops] || 0;
                
                return (
                  <div
                    key={type}
                    className="p-3 rounded-lg text-center"
                    style={{
                      background: 'rgba(255, 255, 255, 0.05)',
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                    }}
                  >
                    <p className="text-3xl mb-1">{config.symbol}</p>
                    <p className="text-xs font-bold" style={{ color: config.color }}>{config.name}</p>
                    <p className="text-xs mt-1" style={{ color: '#888' }}>
                      获得: <span style={{ color: '#ffd700' }}>{dropCount}</span>
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="mt-8 text-center">
          <p className="text-[#444] text-sm">
            💡 击杀更多怪物以解锁图鉴
          </p>
        </div>
      </div>
    </div>
  );
}
