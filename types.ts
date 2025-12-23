
export type GameStatus = 'START' | 'PLAYING' | 'GAME_OVER' | 'SHOP';

export interface Position {
  x: number;
  y: number;
}

export interface Bullet {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  dodged: boolean;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}

export interface Skin {
  id: string;
  name: string;
  color: string;
  wingColor: string;
  price: number;
  emoji: string;
}

export interface GameState {
  score: number;
  coins: number;
  lives: number;
  highScore: number;
  status: GameStatus;
}
