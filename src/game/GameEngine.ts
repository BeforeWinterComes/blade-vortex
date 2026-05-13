import { GameState, PlayerData, EnemyData, ItemData, ParticleData, Vector2, ElementType, ELEMENT_COLORS, BladeData } from './types';
import { circleCollision, distance, normalize, randomRange } from './utils/math';
import { createEnemy, ENEMY_CONFIGS } from './entities/enemyConfig';
import { createItem, ITEM_CONFIGS, getElementFromItemType } from './entities/itemConfig';
import { generateWave, WaveConfig } from './systems/waveSystem';

type Listener = (state: GameState) => void;

export class GameEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width: number = 0;
  private height: number = 0;
  
  private state: GameState;
  private listeners: Set<Listener> = new Set();
  
  private animationId: number = 0;
  private lastTime: number = 0;
  private waveSpawnTimer: number = 0;
  private currentWaveConfig: WaveConfig | null = null;
  private waveDelay: number = 0;
  private isWaveCleared: boolean = false;
  
  private inputDirection: Vector2 | null = null;
  private touchStartPos: Vector2 | null = null;
  
  private particleIdCounter: number = 0;
  
  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    
    this.state = this.createInitialState();
    
    this.setupCanvas();
    this.setupInput();
  }
  
  private setupCanvas(): void {
    const resize = () => {
      const container = this.canvas.parentElement!;
      this.width = container.clientWidth;
      this.height = container.clientHeight;
      this.canvas.width = this.width;
      this.canvas.height = this.height;
    };
    resize();
    window.addEventListener('resize', resize);
  }
  
  private setupInput(): void {
    const getPos = (e: TouchEvent | MouseEvent): Vector2 => {
      const rect = this.canvas.getBoundingClientRect();
      if ('touches' in e && e.touches.length > 0) {
        return {
          x: e.touches[0].clientX - rect.left,
          y: e.touches[0].clientY - rect.top
        };
      } else if ('clientX' in e) {
        return { x: e.clientX - rect.left, y: e.clientY - rect.top };
      }
      return { x: 0, y: 0 };
    };
    
    const handleStart = (e: TouchEvent | MouseEvent) => {
      if (this.state.status === 'menu') return;
      e.preventDefault();
      this.touchStartPos = getPos(e);
    };
    
    const handleMove = (e: TouchEvent | MouseEvent) => {
      if (this.state.status !== 'playing') return;
      e.preventDefault();
      const pos = getPos(e);
      const dx = pos.x - this.state.player.position.x;
      const dy = pos.y - this.state.player.position.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist > 5) {
        this.inputDirection = { x: dx / dist, y: dy / dist };
      }
    };
    
    const handleEnd = () => {
      this.inputDirection = null;
      this.touchStartPos = null;
    };
    
    this.canvas.addEventListener('touchstart', handleStart, { passive: false });
    this.canvas.addEventListener('touchmove', handleMove, { passive: false });
    this.canvas.addEventListener('touchend', handleEnd);
    this.canvas.addEventListener('touchcancel', handleEnd);
    
    this.canvas.addEventListener('mousedown', handleStart);
    this.canvas.addEventListener('mousemove', handleMove);
    this.canvas.addEventListener('mouseup', handleEnd);
    this.canvas.addEventListener('mouseleave', handleEnd);
    
    this.canvas.addEventListener('click', () => {
      if (this.state.status === 'menu') {
        this.startGame();
      }
    });
  }
  
  private createInitialState(): GameState {
    return {
      status: 'menu',
      wave: 0,
      score: 0,
      combo: 0,
      comboTimer: 0,
      player: this.createPlayer(),
      enemies: [],
      items: [],
      particles: [],
      waveProgress: 0,
      totalEnemiesInWave: 0,
      enemiesKilledInWave: 0,
      totalKills: 0,
      pendingLevelUp: false,
    };
  }
  
  private createPlayer(): PlayerData {
    return {
      position: { x: this.width / 2, y: this.height / 2 },
      health: 3,
      maxHealth: 3,
      level: 1,
      exp: 0,
      expToNext: 20,
      blades: this.createInitialBlades(),
      elements: [],
      moveSpeed: 4,
      bladeRadius: 70,
      bladeRotationSpeed: 3,
      invincible: false,
      invincibleTimer: 0,
      shield: 0,
    };
  }
  
  private createInitialBlades(): BladeData[] {
    return [
      { id: 0, angle: 0, damage: 1, element: 'none', level: 1 },
      { id: 1, angle: Math.PI / 2, damage: 1, element: 'none', level: 1 },
      { id: 2, angle: Math.PI, damage: 1, element: 'none', level: 1 },
      { id: 3, angle: Math.PI * 1.5, damage: 1, element: 'none', level: 1 },
    ];
  }
  
  startGame(): void {
    this.state = this.createInitialState();
    this.state.status = 'playing';
    this.state.player.position = { x: this.width / 2, y: this.height / 2 };
    this.startNextWave();
    this.lastTime = performance.now();
    this.gameLoop(this.lastTime);
  }
  
  private startNextWave(): void {
    this.state.wave++;
    this.waveDelay = 2000;
    this.isWaveCleared = false;
    this.currentWaveConfig = generateWave(this.state.wave, this.width, this.height);
    this.state.waveProgress = 0;
    this.state.totalEnemiesInWave = this.currentWaveConfig.spawns.length + (this.currentWaveConfig.bossType ? 1 : 0);
    this.state.enemiesKilledInWave = 0;
  }
  
  private gameLoop = (currentTime: number): void => {
    const deltaTime = (currentTime - this.lastTime) / 1000;
    this.lastTime = currentTime;
    
    if (this.state.status === 'playing') {
      this.update(deltaTime);
    }
    
    this.render();
    this.notifyListeners();
    
    this.animationId = requestAnimationFrame(this.gameLoop);
  };
  
  private update(dt: number): void {
    if (this.waveDelay > 0) {
      this.waveDelay -= dt * 1000;
      return;
    }
    
    this.updatePlayer(dt);
    this.updateBlades(dt);
    this.updateEnemies(dt);
    this.updateItems(dt);
    this.updateParticles(dt);
    this.checkCollisions();
    this.checkWaveComplete();
    this.updateCombo(dt);
  }
  
  private updatePlayer(dt: number): void {
    const { player } = this.state;
    
    if (player.invincible) {
      player.invincibleTimer -= dt;
      if (player.invincibleTimer <= 0) {
        player.invincible = false;
      }
    }
    
    if (this.inputDirection) {
      player.position.x += this.inputDirection.x * player.moveSpeed;
      player.position.y += this.inputDirection.y * player.moveSpeed;
      
      player.position.x = Math.max(20, Math.min(this.width - 20, player.position.x));
      player.position.y = Math.max(20, Math.min(this.height - 20, player.position.y));
    }
  }
  
  private updateBlades(dt: number): void {
    for (const blade of this.state.player.blades) {
      blade.angle += this.state.player.bladeRotationSpeed * dt;
      if (blade.angle > Math.PI * 2) {
        blade.angle -= Math.PI * 2;
      }
    }
  }
  
  private getBladePosition(blade: BladeData): Vector2 {
    return {
      x: this.state.player.position.x + Math.cos(blade.angle) * this.state.player.bladeRadius,
      y: this.state.player.position.y + Math.sin(blade.angle) * this.state.player.bladeRadius,
    };
  }
  
  private updateEnemies(dt: number): void {
    if (!this.currentWaveConfig) return;
    
    this.waveSpawnTimer += dt * 1000;
    
    for (const spawn of this.currentWaveConfig.spawns) {
      if (spawn.delay <= this.waveSpawnTimer && !spawn['spawned']) {
        spawn['spawned'] = true;
        const enemy = createEnemy(spawn.type, { x: spawn.x, y: spawn.y });
        if (spawn.isElite) {
          enemy.health *= 2;
          enemy.maxHealth *= 2;
          enemy.damage *= 1.5;
          enemy.color = '#ff44ff';
        }
        this.state.enemies.push(enemy);
      }
    }
    
    if (this.currentWaveConfig.bossType && !this.currentWaveConfig['bossSpawned']) {
      const totalDelay = this.currentWaveConfig.spawns.length * 400 + 3000;
      if (this.waveSpawnTimer >= totalDelay) {
        this.currentWaveConfig['bossSpawned'] = true;
        const boss = createEnemy(this.currentWaveConfig.bossType, { x: this.width / 2, y: -80 });
        this.state.enemies.push(boss);
        this.spawnParticles({ x: this.width / 2, y: this.height / 2 }, '#ff44ff', 30);
      }
    }
    
    for (const enemy of this.state.enemies) {
      const dir = normalize({
        x: this.state.player.position.x - enemy.position.x,
        y: this.state.player.position.y - enemy.position.y,
      });
      
      let speed = enemy.speed;
      for (const effect of enemy.effects) {
        if (effect.type === 'slow') speed *= 0.5;
      }
      
      enemy.position.x += dir.x * speed;
      enemy.position.y += dir.y * speed;
      
      for (const effect of enemy.effects) {
        effect.duration -= dt;
        if (effect.type === 'burn' && effect.damage) {
          enemy.health -= effect.damage * dt;
        }
      }
      
      enemy.effects = enemy.effects.filter(e => e.duration > 0);
      
      if (enemy.health <= 0) {
        this.killEnemy(enemy);
      }
    }
  }
  
  private updateItems(dt: number): void {
    for (const item of this.state.items) {
      if (item.lifetime > 0) {
        item.lifetime -= dt * 1000;
      }
    }
    this.state.items = this.state.items.filter(item => item.lifetime !== 0);
  }
  
  private updateParticles(dt: number): void {
    for (const particle of this.state.particles) {
      particle.position.x += particle.velocity.x;
      particle.position.y += particle.velocity.y;
      particle.life -= dt;
    }
    this.state.particles = this.state.particles.filter(p => p.life > 0);
  }
  
  private checkCollisions(): void {
    const { player, enemies } = this.state;
    
    for (const blade of player.blades) {
      const bladePos = this.getBladePosition(blade);
      
      for (const enemy of enemies) {
        if (circleCollision(bladePos, 15, enemy.position, enemy.radius)) {
          this.damageEnemy(enemy, blade);
        }
      }
    }
    
    for (let i = enemies.length - 1; i >= 0; i--) {
      const enemy = enemies[i];
      if (circleCollision(player.position, 20, enemy.position, enemy.radius)) {
        if (!player.invincible) {
          this.damagePlayer(enemy.damage);
        }
      }
    }
    
    for (let i = this.state.items.length - 1; i >= 0; i--) {
      const item = this.state.items[i];
      if (circleCollision(player.position, 25, item.position, 15)) {
        this.collectItem(item);
        this.state.items.splice(i, 1);
      }
    }
  }
  
  private damageEnemy(enemy: EnemyData, blade: BladeData): void {
    const baseDamage = blade.damage;
    let damage = baseDamage;
    
    if (blade.element === 'fire' && Math.random() < 0.3) {
      enemy.effects.push({ type: 'burn', duration: 2, damage: 0.5 });
    }
    if (blade.element === 'ice' && Math.random() < 0.2) {
      enemy.effects.push({ type: 'slow', duration: 1 });
    }
    if (blade.element === 'thunder' && Math.random() < 0.15) {
      damage *= 2;
      this.spawnParticles(enemy.position, '#ffdd00', 5);
    }
    
    enemy.health -= damage;
    this.spawnParticles(enemy.position, '#ffffff', 3);
    
    if (enemy.health <= 0) {
      this.killEnemy(enemy);
    }
  }
  
  private killEnemy(enemy: EnemyData): void {
    const index = this.state.enemies.indexOf(enemy);
    if (index > -1) {
      this.state.enemies.splice(index, 1);
    }
    
    const config = ENEMY_CONFIGS[enemy.type];
    this.state.player.exp += config.exp;
    this.state.score += config.exp * 10;
    this.state.combo++;
    this.state.comboTimer = 2;
    
    this.state.enemiesKilledInWave++;
    this.state.totalKills = (this.state.totalKills || 0) + 1;
    
    this.spawnParticles(enemy.position, config.color, 10);
    this.dropItems(enemy);
    this.checkLevelUp();
  }
  
  private dropItems(enemy: EnemyData): void {
    const config = ENEMY_CONFIGS[enemy.type];
    const itemsToDrop: Array<{ type: any; value?: number }> = [];
    
    if (enemy.isBoss) {
      itemsToDrop.push({ type: 'diamond', value: 3 });
      itemsToDrop.push({ type: 'exp', value: 50 });
    } else if (enemy.isElite) {
      if (Math.random() < 0.8) itemsToDrop.push({ type: 'health' });
      if (Math.random() < 0.5) itemsToDrop.push({ type: 'damage' });
      itemsToDrop.push({ type: 'exp', value: 20 });
    } else {
      if (Math.random() < 0.7) itemsToDrop.push({ type: 'gold' });
      if (Math.random() < 0.3) itemsToDrop.push({ type: 'exp', value: 10 });
      if (Math.random() < 0.1) itemsToDrop.push({ type: 'shard' });
    }
    
    for (const drop of itemsToDrop) {
      const offset = { x: randomRange(-30, 30), y: randomRange(-30, 30) };
      const item = createItem(drop.type, {
        x: enemy.position.x + offset.x,
        y: enemy.position.y + offset.y,
      }, drop.value);
      this.state.items.push(item);
    }
  }
  
  private collectItem(item: ItemData): void {
    const config = ITEM_CONFIGS[item.type];
    this.spawnParticles(item.position, config.color, 5);
    
    switch (item.type) {
      case 'health':
        this.state.player.health = Math.min(this.state.player.maxHealth, this.state.player.health + item.value);
        break;
      case 'damage':
        for (const blade of this.state.player.blades) {
          blade.damage += item.value;
        }
        break;
      case 'shield':
        this.state.player.shield += item.value;
        break;
      case 'speed':
        this.state.player.moveSpeed += item.value;
        setTimeout(() => {
          this.state.player.moveSpeed -= item.value;
        }, 10000);
        break;
      case 'exp':
        this.state.player.exp += item.value;
        this.checkLevelUp();
        break;
      case 'gold':
        this.state.score += item.value;
        break;
      case 'element_fire':
      case 'element_ice':
      case 'element_thunder':
        const element = getElementFromItemType(item.type)!;
        if (!this.state.player.elements.includes(element)) {
          this.state.player.elements.push(element);
          for (const blade of this.state.player.blades) {
            blade.element = element;
          }
        }
        break;
      case 'diamond':
        for (const blade of this.state.player.blades) {
          blade.damage += 2;
        }
        break;
    }
  }
  
  private checkLevelUp(): void {
    while (this.state.player.exp >= this.state.player.expToNext) {
      this.state.player.exp -= this.state.player.expToNext;
      this.state.player.level++;
      this.state.player.expToNext = Math.floor(this.state.player.expToNext * 1.5);
      
      this.state.score += 100;
      
      this.showLevelUpMenu();
    }
  }
  
  private showLevelUpMenu(): void {
    this.state.status = 'paused';
    this.state.pendingLevelUp = true;
    this.notifyListeners();
  }
  
  applyLevelUpChoice(choice: 'damage' | 'blade' | 'range' | 'speed' | 'health'): void {
    const { player } = this.state;
    
    switch (choice) {
      case 'damage':
        for (const blade of player.blades) {
          blade.damage += 1;
        }
        break;
      case 'blade':
        if (player.blades.length < 8) {
          const newId = player.blades.length;
          const offsetAngle = (Math.PI * 2) / player.blades.length;
          player.blades.push({
            id: newId,
            angle: newId * offsetAngle,
            damage: 1,
            element: player.elements[0] || 'none',
            level: 1,
          });
        }
        break;
      case 'range':
        player.bladeRadius += 10;
        break;
      case 'speed':
        player.moveSpeed += 0.5;
        break;
      case 'health':
        player.maxHealth += 1;
        player.health += 1;
        break;
    }
    
    this.state.status = 'playing';
    this.state.pendingLevelUp = false;
  }
  
  private damagePlayer(damage: number): void {
    const { player } = this.state;
    
    if (player.shield > 0) {
      player.shield--;
      this.spawnParticles(player.position, '#4488ff', 10);
      return;
    }
    
    player.health--;
    player.invincible = true;
    player.invincibleTimer = 1.5;
    
    this.spawnParticles(player.position, '#ff4444', 15);
    
    if (player.health <= 0) {
      this.gameOver();
    }
  }
  
  private gameOver(): void {
    this.state.status = 'gameover';
    cancelAnimationFrame(this.animationId);
  }
  
  private victory(): void {
    this.state.status = 'victory';
    cancelAnimationFrame(this.animationId);
  }
  
  private checkWaveComplete(): void {
    if (!this.isWaveCleared && this.state.enemies.length === 0) {
      const allSpawned = this.currentWaveConfig?.spawns.every(s => s['spawned']);
      const bossSpawned = !this.currentWaveConfig?.bossType || this.currentWaveConfig['bossSpawned'];
      
      if (allSpawned && bossSpawned) {
        this.isWaveCleared = true;
        
        if (this.state.wave >= 15) {
          this.victory();
        } else {
          setTimeout(() => this.startNextWave(), 2000);
        }
      }
    }
  }
  
  private updateCombo(dt: number): void {
    if (this.state.comboTimer > 0) {
      this.state.comboTimer -= dt;
      if (this.state.comboTimer <= 0) {
        this.state.combo = 0;
      }
    }
  }
  
  private spawnParticles(position: Vector2, color: string, count: number): void {
    for (let i = 0; i < count; i++) {
      this.state.particles.push({
        id: this.particleIdCounter++,
        position: { ...position },
        velocity: {
          x: randomRange(-100, 100),
          y: randomRange(-100, 100),
        },
        life: 0.5,
        maxLife: 0.5,
        color,
        size: randomRange(3, 8),
        type: 'hit',
      });
    }
  }
  
  private render(): void {
    this.ctx.fillStyle = '#0a0a1a';
    this.ctx.fillRect(0, 0, this.width, this.height);
    
    this.renderGrid();
    this.renderItems();
    this.renderEnemies();
    this.renderPlayer();
    this.renderBlades();
    this.renderParticles();
    this.renderHUD();
  }
  
  private renderGrid(): void {
    this.ctx.strokeStyle = '#1a1a3a';
    this.ctx.lineWidth = 1;
    const gridSize = 50;
    
    for (let x = 0; x < this.width; x += gridSize) {
      this.ctx.beginPath();
      this.ctx.moveTo(x, 0);
      this.ctx.lineTo(x, this.height);
      this.ctx.stroke();
    }
    for (let y = 0; y < this.height; y += gridSize) {
      this.ctx.beginPath();
      this.ctx.moveTo(0, y);
      this.ctx.lineTo(this.width, y);
      this.ctx.stroke();
    }
  }
  
  private renderPlayer(): void {
    const { player } = this.state;
    
    if (player.invincible && Math.floor(Date.now() / 100) % 2 === 0) {
      return;
    }
    
    this.ctx.save();
    this.ctx.translate(player.position.x, player.position.y);
    
    this.ctx.fillStyle = player.shield > 0 ? '#4488ff' : '#00ffaa';
    this.ctx.shadowColor = player.shield > 0 ? '#4488ff' : '#00ffaa';
    this.ctx.shadowBlur = 20;
    this.ctx.beginPath();
    this.ctx.arc(0, 0, 15, 0, Math.PI * 2);
    this.ctx.fill();
    
    this.ctx.fillStyle = '#ffffff';
    this.ctx.shadowBlur = 10;
    this.ctx.beginPath();
    this.ctx.arc(0, 0, 8, 0, Math.PI * 2);
    this.ctx.fill();
    
    this.ctx.restore();
  }
  
  private renderBlades(): void {
    for (const blade of this.state.player.blades) {
      const pos = this.getBladePosition(blade);
      const color = ELEMENT_COLORS[blade.element];
      
      this.ctx.save();
      this.ctx.translate(pos.x, pos.y);
      this.ctx.rotate(blade.angle + Math.PI / 4);
      
      for (let i = 0; i < 3; i++) {
        const trailAlpha = 0.3 * (1 - i / 3);
        this.ctx.fillStyle = color;
        this.ctx.globalAlpha = trailAlpha;
        this.ctx.beginPath();
        this.ctx.arc(-i * 5, 0, 12 - i * 2, 0, Math.PI * 2);
        this.ctx.fill();
      }
      
      this.ctx.globalAlpha = 1;
      this.ctx.fillStyle = color;
      this.ctx.shadowColor = color;
      this.ctx.shadowBlur = 15;
      this.ctx.beginPath();
      this.ctx.moveTo(0, -12);
      this.ctx.lineTo(8, 0);
      this.ctx.lineTo(0, 12);
      this.ctx.lineTo(-8, 0);
      this.ctx.closePath();
      this.ctx.fill();
      
      this.ctx.restore();
    }
    
    const radius = this.state.player.bladeRadius;
    this.ctx.strokeStyle = 'rgba(0, 255, 170, 0.2)';
    this.ctx.lineWidth = 2;
    this.ctx.beginPath();
    this.ctx.arc(this.state.player.position.x, this.state.player.position.y, radius, 0, Math.PI * 2);
    this.ctx.stroke();
  }
  
  private renderEnemies(): void {
    for (const enemy of this.state.enemies) {
      const config = ENEMY_CONFIGS[enemy.type];
      
      this.ctx.save();
      this.ctx.translate(enemy.position.x, enemy.position.y);
      
      if (enemy.effects.some(e => e.type === 'burn')) {
        this.ctx.shadowColor = '#ff4444';
        this.ctx.shadowBlur = 20;
      }
      
      this.ctx.fillStyle = enemy.color;
      this.ctx.beginPath();
      
      if (enemy.isBoss) {
        this.ctx.moveTo(0, -enemy.radius);
        for (let i = 0; i < 8; i++) {
          const angle = (i / 8) * Math.PI * 2 - Math.PI / 2;
          const r = i % 2 === 0 ? enemy.radius : enemy.radius * 0.7;
          this.ctx.lineTo(Math.cos(angle) * r, Math.sin(angle) * r);
        }
        this.ctx.closePath();
      } else if (enemy.isElite) {
        this.ctx.arc(0, 0, enemy.radius, 0, Math.PI * 2);
        this.ctx.moveTo(-enemy.radius * 0.7, -enemy.radius * 0.7);
        this.ctx.lineTo(enemy.radius * 0.7, enemy.radius * 0.7);
        this.ctx.moveTo(enemy.radius * 0.7, -enemy.radius * 0.7);
        this.ctx.lineTo(-enemy.radius * 0.7, enemy.radius * 0.7);
      } else {
        this.ctx.arc(0, 0, enemy.radius, 0, Math.PI * 2);
      }
      
      this.ctx.fill();
      
      this.ctx.fillStyle = '#000';
      this.ctx.beginPath();
      this.ctx.arc(-5, -3, 3, 0, Math.PI * 2);
      this.ctx.arc(5, -3, 3, 0, Math.PI * 2);
      this.ctx.fill();
      
      if (enemy.health < enemy.maxHealth) {
        const barWidth = enemy.radius * 2;
        const barHeight = 6;
        const healthPercent = enemy.health / enemy.maxHealth;
        
        this.ctx.fillStyle = '#333';
        this.ctx.fillRect(-barWidth / 2, -enemy.radius - 15, barWidth, barHeight);
        
        this.ctx.fillStyle = '#ff4444';
        this.ctx.fillRect(-barWidth / 2, -enemy.radius - 15, barWidth * healthPercent, barHeight);
      }
      
      this.ctx.restore();
    }
  }
  
  private renderItems(): void {
    for (const item of this.state.items) {
      const config = ITEM_CONFIGS[item.type];
      
      this.ctx.save();
      this.ctx.translate(item.position.x, item.position.y);
      
      this.ctx.fillStyle = config.color;
      this.ctx.shadowColor = config.color;
      this.ctx.shadowBlur = 10;
      this.ctx.beginPath();
      this.ctx.arc(0, 0, 12, 0, Math.PI * 2);
      this.ctx.fill();
      
      this.ctx.fillStyle = '#fff';
      this.ctx.font = '16px Arial';
      this.ctx.textAlign = 'center';
      this.ctx.textBaseline = 'middle';
      this.ctx.fillText(config.symbol, 0, 1);
      
      this.ctx.restore();
    }
  }
  
  private renderParticles(): void {
    for (const particle of this.state.particles) {
      const alpha = particle.life / particle.maxLife;
      this.ctx.globalAlpha = alpha;
      this.ctx.fillStyle = particle.color;
      this.ctx.beginPath();
      this.ctx.arc(particle.position.x, particle.position.y, particle.size, 0, Math.PI * 2);
      this.ctx.fill();
    }
    this.ctx.globalAlpha = 1;
  }
  
  private renderHUD(): void {
    const { player, wave, score, combo, status } = this.state;
    
    this.ctx.fillStyle = 'rgba(10, 10, 26, 0.8)';
    this.ctx.fillRect(0, 0, this.width, 60);
    
    this.ctx.fillStyle = '#fff';
    this.ctx.font = '18px Arial';
    this.ctx.textAlign = 'left';
    
    let heartStr = '';
    for (let i = 0; i < player.maxHealth; i++) {
      heartStr += i < player.health ? '❤' : '🖤';
    }
    this.ctx.fillText(heartStr, 20, 35);
    
    if (player.shield > 0) {
      this.ctx.fillStyle = '#4488ff';
      this.ctx.fillText(`🛡x${player.shield}`, 120, 35);
    }
    
    this.ctx.fillStyle = '#ffaa00';
    this.ctx.fillText(`⚔ ${player.blades[0]?.damage || 0}`, 200, 35);
    
    this.ctx.fillStyle = '#fff';
    this.ctx.fillText(`🏆 波次: ${wave}`, 300, 35);
    
    this.ctx.fillStyle = '#ffd700';
    this.ctx.textAlign = 'right';
    this.ctx.fillText(`💰 ${score}`, this.width - 20, 35);
    
    if (combo > 1) {
      this.ctx.fillStyle = '#ff44ff';
      this.ctx.font = 'bold 24px Arial';
      this.ctx.fillText(`${combo} COMBO!`, this.width / 2, 90);
    }
    
    const expPercent = player.exp / player.expToNext;
    this.ctx.fillStyle = '#333';
    this.ctx.fillRect(50, this.height - 30, this.width - 100, 20);
    this.ctx.fillStyle = '#00ffaa';
    this.ctx.fillRect(50, this.height - 30, (this.width - 100) * expPercent, 20);
    this.ctx.fillStyle = '#fff';
    this.ctx.font = '14px Arial';
    this.ctx.textAlign = 'center';
    this.ctx.fillText(`Lv.${player.level}`, this.width / 2, this.height - 15);
    
    if (status === 'menu') {
      this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
      this.ctx.fillRect(0, 0, this.width, this.height);
      
      this.ctx.fillStyle = '#00ffaa';
      this.ctx.font = 'bold 48px Arial';
      this.ctx.textAlign = 'center';
      this.ctx.shadowColor = '#00ffaa';
      this.ctx.shadowBlur = 30;
      this.ctx.fillText('刀锋漩涡', this.width / 2, this.height / 2 - 50);
      
      this.ctx.font = '24px Arial';
      this.ctx.fillStyle = '#fff';
      this.ctx.fillText('点击开始游戏', this.width / 2, this.height / 2 + 20);
      this.ctx.shadowBlur = 0;
    }
    
    if (status === 'paused' && this.state.pendingLevelUp) {
      this.ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
      this.ctx.fillRect(0, 0, this.width, this.height);
      
      this.ctx.fillStyle = '#ffd700';
      this.ctx.font = 'bold 36px Arial';
      this.ctx.textAlign = 'center';
      this.ctx.shadowColor = '#ffd700';
      this.ctx.shadowBlur = 20;
      this.ctx.fillText('升级!', this.width / 2, 100);
      
      const choices = [
        { key: 'damage', label: '伤害+1', icon: '⚔' },
        { key: 'blade', label: '刀刃+1', icon: '🔪' },
        { key: 'range', label: '范围+10', icon: '🎯' },
        { key: 'speed', label: '速度+0.5', icon: '💨' },
        { key: 'health', label: '生命+1', icon: '❤' },
      ];
      
      this.ctx.font = '20px Arial';
      const startY = 180;
      const buttonWidth = 150;
      const buttonHeight = 50;
      const gap = 20;
      const totalWidth = choices.length * buttonWidth + (choices.length - 1) * gap;
      const startX = (this.width - totalWidth) / 2;
      
      choices.forEach((choice, i) => {
        const x = startX + i * (buttonWidth + gap);
        const y = startY;
        
        this.ctx.fillStyle = '#2a2a4a';
        this.ctx.strokeStyle = '#00ffaa';
        this.ctx.lineWidth = 2;
        this.ctx.beginPath();
        this.ctx.roundRect(x, y, buttonWidth, buttonHeight, 10);
        this.ctx.fill();
        this.ctx.stroke();
        
        this.ctx.fillStyle = '#fff';
        this.ctx.font = '24px Arial';
        this.ctx.fillText(choice.icon, x + buttonWidth / 2, y + 25);
        this.ctx.font = '14px Arial';
        this.ctx.fillText(choice.label, x + buttonWidth / 2, y + 42);
        
        this.canvas.onclick = (e) => {
          const rect = this.canvas.getBoundingClientRect();
          const clickX = e.clientX - rect.left;
          const clickY = e.clientY - rect.top;
          
          if (clickX >= x && clickX <= x + buttonWidth && clickY >= y && clickY <= y + buttonHeight) {
            this.applyLevelUpChoice(choice.key as any);
            this.canvas.onclick = null;
          }
        };
      });
      
      this.ctx.shadowBlur = 0;
    }
    
    if (status === 'gameover') {
      this.ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
      this.ctx.fillRect(0, 0, this.width, this.height);
      
      this.ctx.fillStyle = '#ff4444';
      this.ctx.font = 'bold 48px Arial';
      this.ctx.textAlign = 'center';
      this.ctx.shadowColor = '#ff4444';
      this.ctx.shadowBlur = 30;
      this.ctx.fillText('游戏结束', this.width / 2, this.height / 2 - 60);
      
      this.ctx.fillStyle = '#fff';
      this.ctx.font = '24px Arial';
      this.ctx.fillText(`波次: ${wave}`, this.width / 2, this.height / 2);
      this.ctx.fillText(`分数: ${score}`, this.width / 2, this.height / 2 + 40);
      this.ctx.fillText(`等级: ${player.level}`, this.width / 2, this.height / 2 + 80);
      
      this.ctx.fillStyle = '#00ffaa';
      this.ctx.fillText('点击重新开始', this.width / 2, this.height / 2 + 140);
      
      this.canvas.onclick = () => {
        this.startGame();
        this.canvas.onclick = null;
      };
      
      this.ctx.shadowBlur = 0;
    }
    
    if (status === 'victory') {
      this.ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
      this.ctx.fillRect(0, 0, this.width, this.height);
      
      this.ctx.fillStyle = '#ffd700';
      this.ctx.font = 'bold 48px Arial';
      this.ctx.textAlign = 'center';
      this.ctx.shadowColor = '#ffd700';
      this.ctx.shadowBlur = 30;
      this.ctx.fillText('胜利!', this.width / 2, this.height / 2 - 60);
      
      this.ctx.fillStyle = '#fff';
      this.ctx.font = '24px Arial';
      this.ctx.fillText(`最终波次: ${wave}`, this.width / 2, this.height / 2);
      this.ctx.fillText(`最终分数: ${score}`, this.width / 2, this.height / 2 + 40);
      this.ctx.fillText(`最终等级: ${player.level}`, this.width / 2, this.height / 2 + 80);
      
      this.ctx.fillStyle = '#00ffaa';
      this.ctx.fillText('点击再来一局', this.width / 2, this.height / 2 + 140);
      
      this.canvas.onclick = () => {
        this.startGame();
        this.canvas.onclick = null;
      };
      
      this.ctx.shadowBlur = 0;
    }
  }
  
  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }
  
  private notifyListeners(): void {
    this.listeners.forEach(listener => listener(this.state));
  }
  
  getState(): GameState {
    return this.state;
  }
  
  pause(): void {
    this.state.status = 'paused';
  }
  
  resume(): void {
    if (!this.state.pendingLevelUp) {
      this.state.status = 'playing';
    }
  }
}
