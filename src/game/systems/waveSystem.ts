import { EnemyType } from '../types';

export interface SpawnEntry {
  type: EnemyType;
  x: number;
  y: number;
  delay: number;
  isElite: boolean;
}

export interface WaveConfig {
  wave: number;
  spawns: SpawnEntry[];
  bossType?: EnemyType;
}

let lastEnemyId = 0;

export function generateWave(wave: number, canvasWidth: number, canvasHeight: number): WaveConfig {
  const spawns: SpawnEntry[] = [];
  
  const baseCount = 5 + Math.floor(wave * 1.5);
  const eliteChance = Math.min(0.05 + wave * 0.02, 0.3);
  
  for (let i = 0; i < baseCount; i++) {
    const pos = getRandomSpawnPosition(canvasWidth, canvasHeight);
    spawns.push({
      type: getRandomEnemyType(wave),
      x: pos.x,
      y: pos.y,
      delay: i * 400,
      isElite: Math.random() < eliteChance,
    });
  }
  
  const config: WaveConfig = { wave, spawns };
  
  if (wave % 10 === 0 && wave > 0) {
    const bossTypes: EnemyType[] = ['boss_dragon', 'boss_titan', 'boss_demon'];
    config.bossType = bossTypes[Math.floor((wave / 10 - 1) % bossTypes.length)];
  } else if (wave % 5 === 0 && wave > 0) {
    const midBossTypes: EnemyType[] = ['knight', 'troll', 'shadow'];
    config.bossType = midBossTypes[Math.floor((wave / 5 - 1) % midBossTypes.length)];
  }
  
  return config;
}

function getRandomEnemyType(wave: number): EnemyType {
  const types: EnemyType[] = ['slime'];
  if (wave >= 2) types.push('goblin');
  if (wave >= 3) types.push('skeleton');
  if (wave >= 6 && Math.random() < 0.3) types.push('troll');
  if (wave >= 8 && Math.random() < 0.2) types.push('shadow');
  return types[Math.floor(Math.random() * types.length)];
}

function getRandomSpawnPosition(canvasWidth: number, canvasHeight: number): { x: number; y: number } {
  const side = Math.floor(Math.random() * 4);
  const margin = 50;
  
  switch (side) {
    case 0: return { x: Math.random() * canvasWidth, y: -margin };
    case 1: return { x: canvasWidth + margin, y: Math.random() * canvasHeight };
    case 2: return { x: Math.random() * canvasWidth, y: canvasHeight + margin };
    case 3: return { x: -margin, y: Math.random() * canvasHeight };
    default: return { x: Math.random() * canvasWidth, y: -margin };
  }
}
