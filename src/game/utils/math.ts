import { Vector2 } from '../types';

export function distance(a: Vector2, b: Vector2): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  return Math.sqrt(dx * dx + dy * dy);
}

export function normalize(v: Vector2): Vector2 {
  const len = Math.sqrt(v.x * v.x + v.y * v.y);
  if (len === 0) return { x: 0, y: 0 };
  return { x: v.x / len, y: v.y / len };
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function randomRange(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}

export function randomInt(min: number, max: number): number {
  return Math.floor(randomRange(min, max + 1));
}

export function angleBetween(a: Vector2, b: Vector2): number {
  return Math.atan2(b.y - a.y, b.x - a.x);
}

export function moveToward(from: Vector2, to: Vector2, speed: number): Vector2 {
  const dir = normalize({ x: to.x - from.x, y: to.y - from.y });
  return {
    x: from.x + dir.x * speed,
    y: from.y + dir.y * speed,
  };
}

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function circleCollision(
  pos1: Vector2, r1: number,
  pos2: Vector2, r2: number
): boolean {
  return distance(pos1, pos2) < r1 + r2;
}
