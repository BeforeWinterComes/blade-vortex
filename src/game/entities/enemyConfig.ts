import { EnemyType, EnemyData, Vector2 } from '../types';

export interface EnemyConfig {
  type: EnemyType;
  health: number;
  damage: number;
  speed: number;
  radius: number;
  isBoss: boolean;
  isElite?: boolean;
  color: string;
  name: string;
  exp: number;
}

export const ENEMY_CONFIGS: Record<EnemyType, EnemyConfig> = {
  slime: { type: 'slime', health: 2, damage: 1, speed: 1.5, radius: 20, isBoss: false, color: '#44ff44', name: '史莱姆', exp: 5 },
  goblin: { type: 'goblin', health: 3, damage: 1, speed: 2, radius: 18, isBoss: false, color: '#88cc44', name: '哥布林', exp: 8 },
  skeleton: { type: 'skeleton', health: 4, damage: 2, speed: 2.5, radius: 22, isBoss: false, color: '#ffffff', name: '骷髅兵', exp: 10 },
  troll: { type: 'troll', health: 20, damage: 2, speed: 1, radius: 35, isBoss: false, isElite: true, color: '#44aa44', name: '巨魔', exp: 30 },
  shadow: { type: 'shadow', health: 10, damage: 2, speed: 4, radius: 20, isBoss: false, isElite: true, color: '#444466', name: '暗影刺客', exp: 25 },
  knight: { type: 'knight', health: 50, damage: 3, speed: 1.5, radius: 30, isBoss: false, isElite: true, color: '#666688', name: '死亡骑士', exp: 50 },
  boss_dragon: { type: 'boss_dragon', health: 200, damage: 5, speed: 2, radius: 60, isBoss: true, color: '#aa44aa', name: '混沌巨龙', exp: 200 },
  boss_titan: { type: 'boss_titan', health: 150, damage: 6, speed: 1, radius: 70, isBoss: true, color: '#888888', name: '机械泰坦', exp: 180 },
  boss_demon: { type: 'boss_demon', health: 180, damage: 5, speed: 1.5, radius: 55, isBoss: true, color: '#aa2244', name: '深渊领主', exp: 190 },
};

let enemyIdCounter = 0;

export function createEnemy(type: EnemyType, position: Vector2): EnemyData {
  const config = ENEMY_CONFIGS[type];
  return {
    id: ++enemyIdCounter,
    type,
    position: { ...position },
    health: config.health,
    maxHealth: config.health,
    damage: config.damage,
    speed: config.speed,
    radius: config.radius,
    isBoss: config.isBoss,
    isElite: config.isElite || false,
    attackCooldown: 0,
    effects: [],
    color: config.color,
  };
}

export function getEnemyConfig(type: EnemyType): EnemyConfig {
  return ENEMY_CONFIGS[type];
}
