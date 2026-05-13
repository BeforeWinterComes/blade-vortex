export interface Vector2 {
  x: number;
  y: number;
}

export type ElementType = 'none' | 'fire' | 'ice' | 'thunder';

export type EnemyType = 'slime' | 'goblin' | 'skeleton' | 'troll' | 'shadow' | 'knight' | 'boss_dragon' | 'boss_titan' | 'boss_demon';

export type ItemType = 'health' | 'damage' | 'shield' | 'speed' | 'exp' | 'element_fire' | 'element_ice' | 'element_thunder' | 'diamond' | 'gold' | 'shard';

export type GameStatus = 'menu' | 'playing' | 'paused' | 'gameover' | 'victory';

export interface BladeData {
  id: number;
  angle: number;
  damage: number;
  element: ElementType;
  level: number;
}

export interface PlayerData {
  position: Vector2;
  health: number;
  maxHealth: number;
  level: number;
  exp: number;
  expToNext: number;
  blades: BladeData[];
  elements: ElementType[];
  moveSpeed: number;
  bladeRadius: number;
  bladeRotationSpeed: number;
  invincible: boolean;
  invincibleTimer: number;
  shield: number;
}

export interface EnemyData {
  id: number;
  type: EnemyType;
  position: Vector2;
  health: number;
  maxHealth: number;
  damage: number;
  speed: number;
  radius: number;
  isBoss: boolean;
  isElite: boolean;
  attackCooldown: number;
  effects: StatusEffect[];
  color: string;
}

export interface StatusEffect {
  type: 'burn' | 'freeze' | 'shock' | 'slow';
  duration: number;
  damage?: number;
}

export interface ItemData {
  id: number;
  type: ItemType;
  position: Vector2;
  value: number;
  element?: ElementType;
  lifetime: number;
}

export interface ParticleData {
  id: number;
  position: Vector2;
  velocity: Vector2;
  life: number;
  maxLife: number;
  color: string;
  size: number;
  type: 'hit' | 'death' | 'pickup' | 'element';
}

export interface DropRecord {
  itemType: ItemType;
  count: number;
}

export interface GameStats {
  totalGames: number;
  highestWave: number;
  highestLevel: number;
  totalKills: number;
  killByType: Record<EnemyType, number>;
  totalDrops: Record<ItemType, number>;
  collection: number[];
}

export interface GameState {
  status: GameStatus;
  wave: number;
  score: number;
  combo: number;
  comboTimer: number;
  player: PlayerData;
  enemies: EnemyData[];
  items: ItemData[];
  particles: ParticleData[];
  waveProgress: number;
  totalEnemiesInWave: number;
  enemiesKilledInWave: number;
  totalKills: number;
  pendingLevelUp: boolean;
}

export interface GameSettings {
  musicVolume: number;
  sfxVolume: number;
  showFps: boolean;
}

export const ELEMENT_COLORS: Record<ElementType, string> = {
  none: '#00ffaa',
  fire: '#ff4444',
  ice: '#44aaff',
  thunder: '#ffdd00',
};

export const ELEMENT_NAMES: Record<ElementType, string> = {
  none: '无',
  fire: '火焰',
  ice: '冰霜',
  thunder: '雷电',
};
