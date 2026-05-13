import { create } from 'zustand';
import { GameState, GameStats, GameSettings, EnemyType, ItemType } from '../game/types';

interface GameStore {
  gameState: GameState | null;
  stats: GameStats;
  settings: GameSettings;
  setGameState: (state: GameState) => void;
  updateStats: (gameState: GameState) => void;
  loadFromStorage: () => void;
  saveToStorage: () => void;
  updateSettings: (settings: Partial<GameSettings>) => void;
}

const STORAGE_KEYS = {
  stats: 'blade-vortex-stats',
  settings: 'blade-vortex-settings',
};

const defaultStats: GameStats = {
  totalGames: 0,
  highestWave: 0,
  highestLevel: 0,
  totalKills: 0,
  killByType: {} as Record<EnemyType, number>,
  totalDrops: {} as Record<ItemType, number>,
  collection: [],
};

const defaultSettings: GameSettings = {
  musicVolume: 0.5,
  sfxVolume: 0.7,
  showFps: false,
};

function loadFromStorage<T>(key: string, defaultValue: T): T {
  try {
    const stored = localStorage.getItem(key);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (e) {
    console.warn(`Failed to load ${key} from storage:`, e);
  }
  return defaultValue;
}

function saveToStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.warn(`Failed to save ${key} to storage:`, e);
  }
}

export const useGameStore = create<GameStore>((set, get) => ({
  gameState: null,
  stats: loadFromStorage(STORAGE_KEYS.stats, defaultStats),
  settings: loadFromStorage(STORAGE_KEYS.settings, defaultSettings),

  setGameState: (state) => set({ gameState: state }),

  updateStats: (gameState) => {
    const { stats } = get();
    
    const updatedStats: GameStats = {
      ...stats,
      totalGames: stats.totalGames + 1,
      highestWave: Math.max(stats.highestWave, gameState.wave),
      highestLevel: Math.max(stats.highestLevel, gameState.player.level),
      totalKills: stats.totalKills + (gameState.totalKills || 0),
    };

    for (const enemy of gameState.enemies) {
      const type = enemy.type;
      updatedStats.killByType[type] = (updatedStats.killByType[type] || 0) + 1;
    }

    for (const item of gameState.items) {
      const type = item.type;
      updatedStats.totalDrops[type] = (updatedStats.totalDrops[type] || 0) + 1;
    }

    set({ stats: updatedStats });
    saveToStorage(STORAGE_KEYS.stats, updatedStats);
  },

  loadFromStorage: () => {
    const stats = loadFromStorage(STORAGE_KEYS.stats, defaultStats);
    const settings = loadFromStorage(STORAGE_KEYS.settings, defaultSettings);
    set({ stats, settings });
  },

  saveToStorage: () => {
    const { stats, settings } = get();
    saveToStorage(STORAGE_KEYS.stats, stats);
    saveToStorage(STORAGE_KEYS.settings, settings);
  },

  updateSettings: (newSettings) => {
    const { settings } = get();
    const updated = { ...settings, ...newSettings };
    set({ settings: updated });
    saveToStorage(STORAGE_KEYS.settings, updated);
  },
}));
