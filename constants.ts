
import { Skin } from "./types";

export const BIRD_RADIUS = 20;
export const BULLET_RADIUS = 6;
export const SHOOTER_WIDTH = 60;
export const SHOOTER_HEIGHT = 80;
export const INITIAL_BULLET_SPEED = 5;
export const BULLET_SPAWN_RATE = 1500; // ms
export const SPEED_INCREMENT = 0.1;
export const SPAWN_RATE_DECREMENT = 20;
export const POINTS_PER_DODGE = 10;
export const COINS_PER_DODGE = 5;
export const INITIAL_LIVES = 3;
export const LIFE_PRICE = 8000;
export const MAX_STARTING_LIVES = 6;
export const INVINCIBILITY_DURATION = 1500; // ms after being hit

export const SKINS: Skin[] = [
  { id: 'default', name: 'Blue Sky', color: '#0ea5e9', wingColor: '#7dd3fc', price: 0, emoji: '🐦' },
  { id: 'crimson', name: 'Crimson Flyer', color: '#e11d48', wingColor: '#fb7185', price: 100, emoji: '🐤' },
  { id: 'golden', name: 'Gold Phoenix', color: '#fbbf24', wingColor: '#fef3c7', price: 500, emoji: '🐥' },
  { id: 'void', name: 'Void Raven', color: '#1e1b4b', wingColor: '#4338ca', price: 1000, emoji: '🦅' },
  { id: 'cyber', name: 'Cyber Neon', color: '#d946ef', wingColor: '#2dd4bf', price: 2500, emoji: '🤖' },
];
