import { ItemType, ItemData, Vector2, ElementType } from '../types';

export interface ItemConfig {
  type: ItemType;
  color: string;
  symbol: string;
  name: string;
  value: number;
  lifetime: number;
}

export const ITEM_CONFIGS: Record<ItemType, ItemConfig> = {
  health: { type: 'health', color: '#ff4444', symbol: '❤', name: '生命恢复', value: 1, lifetime: 10000 },
  damage: { type: 'damage', color: '#ffaa00', symbol: '⚔', name: '伤害提升', value: 1, lifetime: 0 },
  shield: { type: 'shield', color: '#4488ff', symbol: '🛡', name: '护盾', value: 1, lifetime: 0 },
  speed: { type: 'speed', color: '#44ffaa', symbol: '💨', name: '速度提升', value: 2, lifetime: 10000 },
  exp: { type: 'exp', color: '#ffff00', symbol: '⭐', name: '经验', value: 10, lifetime: 0 },
  element_fire: { type: 'element_fire', color: '#ff4444', symbol: '🔥', name: '火焰精华', value: 1, lifetime: 0 },
  element_ice: { type: 'element_ice', color: '#44aaff', symbol: '❄', name: '冰霜精华', value: 1, lifetime: 0 },
  element_thunder: { type: 'element_thunder', color: '#ffdd00', symbol: '⚡', name: '雷电精华', value: 1, lifetime: 0 },
  diamond: { type: 'diamond', color: '#ff44ff', symbol: '💎', name: '钻石', value: 2, lifetime: 0 },
  gold: { type: 'gold', color: '#ffd700', symbol: '🪙', name: '金币', value: 10, lifetime: 0 },
  shard: { type: 'shard', color: '#aaaaaa', symbol: '📦', name: '武器碎片', value: 1, lifetime: 0 },
};

let itemIdCounter = 0;

export function createItem(type: ItemType, position: Vector2, value?: number): ItemData {
  const config = ITEM_CONFIGS[type];
  return {
    id: ++itemIdCounter,
    type,
    position: { ...position },
    value: value ?? config.value,
    lifetime: config.lifetime,
  };
}

export function getItemConfig(type: ItemType): ItemConfig {
  return ITEM_CONFIGS[type];
}

export function getElementFromItemType(type: ItemType): ElementType | null {
  if (type === 'element_fire') return 'fire';
  if (type === 'element_ice') return 'ice';
  if (type === 'element_thunder') return 'thunder';
  return null;
}
