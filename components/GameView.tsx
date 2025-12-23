
import React, { useEffect, useRef, useCallback } from 'react';
import { GameStatus, Bullet, Particle, Skin } from '../types';
import { 
  BIRD_RADIUS, 
  BULLET_RADIUS, 
  INITIAL_BULLET_SPEED, 
  BULLET_SPAWN_RATE, 
  POINTS_PER_DODGE,
  COINS_PER_DODGE,
  INVINCIBILITY_DURATION
} from '../constants';

interface Props {
  status: GameStatus;
  onGameOver: (score: number, coins: number) => void;
  onScoreUpdate: (score: number) => void;
  onCoinsUpdate: (coins: number) => void;
  onLivesUpdate: (lives: number) => void;
  selectedSkin: Skin;
  initialLivesCount: number;
}

const GameView: React.FC<Props> = ({ status, onGameOver, onScoreUpdate, onCoinsUpdate, onLivesUpdate, selectedSkin, initialLivesCount }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef({
    bird: { x: 0, y: 0 },
    mouse: { x: 0, y: 0 },
    bullets: [] as Bullet[],
    particles: [] as Particle[],
    score: 0,
    coins: 0,
    lives: initialLivesCount,
    invincibleUntil: 0,
    lastSpawn: 0,
    bulletSpeed: INITIAL_BULLET_SPEED,
    spawnRate: BULLET_SPAWN_RATE,
    frameCount: 0,
    shooterAngle: 0,
    shooterRecoil: 0,
  });

  const requestRef = useRef<number>(undefined);

  const init = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    stateRef.current.bird = { x: canvas.width / 4, y: canvas.height / 2 };
    stateRef.current.mouse = { x: canvas.width / 4, y: canvas.height / 2 };
    stateRef.current.bullets = [];
    stateRef.current.particles = [];
    stateRef.current.score = 0;
    stateRef.current.coins = 0;
    stateRef.current.lives = initialLivesCount;
    stateRef.current.invincibleUntil = 0;
    stateRef.current.lastSpawn = performance.now();
    stateRef.current.bulletSpeed = INITIAL_BULLET_SPEED;
    stateRef.current.spawnRate = BULLET_SPAWN_RATE;
    stateRef.current.frameCount = 0;
    stateRef.current.shooterRecoil = 0;
    
    onScoreUpdate(0);
    onCoinsUpdate(0);
    onLivesUpdate(initialLivesCount);
  }, [onScoreUpdate, onCoinsUpdate, onLivesUpdate, initialLivesCount]);

  const spawnBullet = (now: number, canvas: HTMLCanvasElement) => {
    const { shooterAngle, bulletSpeed } = stateRef.current;
    const sx = canvas.width - 40;
    const sy = canvas.height / 2;

    const dx = stateRef.current.bird.x - sx;
    const dy = stateRef.current.bird.y - sy;
    const angle = Math.atan2(dy, dx);
    stateRef.current.shooterAngle = angle;
    stateRef.current.shooterRecoil = 15;

    const bullet: Bullet = {
      id: now,
      x: sx,
      y: sy,
      vx: Math.cos(angle) * bulletSpeed,
      vy: Math.sin(angle) * bulletSpeed,
      radius: BULLET_RADIUS,
      dodged: false,
    };
    stateRef.current.bullets.push(bullet);
  };

  const createExplosion = (x: number, y: number, color: string) => {
    for (let i = 0; i < 15; i++) {
      stateRef.current.particles.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 10,
        vy: (Math.random() - 0.5) * 10,
        life: 1.0,
        color
      });
    }
  };

  const update = useCallback((now: number) => {
    if (status !== 'PLAYING') return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const state = stateRef.current;
    state.frameCount++;
    state.shooterRecoil *= 0.9;

    state.bird.x += (state.mouse.x - state.bird.x) * 0.15;
    state.bird.y += (state.mouse.y - state.bird.y) * 0.15;

    if (now - state.lastSpawn > state.spawnRate) {
      spawnBullet(now, canvas);
      state.lastSpawn = now;
      state.bulletSpeed += 0.05;
      state.spawnRate = Math.max(400, state.spawnRate - 10);
    }

    for (let i = state.bullets.length - 1; i >= 0; i--) {
      const b = state.bullets[i];
      b.x += b.vx;
      b.y += b.vy;

      const dist = Math.sqrt((b.x - state.bird.x) ** 2 + (b.y - state.bird.y) ** 2);
      if (dist < BIRD_RADIUS + b.radius && now > state.invincibleUntil) {
        state.lives -= 1;
        onLivesUpdate(state.lives);
        createExplosion(state.bird.x, state.bird.y, '#f43f5e');
        
        if (state.lives <= 0) {
          onGameOver(state.score, state.coins);
          return;
        } else {
          state.invincibleUntil = now + INVINCIBILITY_DURATION;
          state.bullets.splice(i, 1);
          continue;
        }
      }

      if (!b.dodged && b.x < state.bird.x - BIRD_RADIUS) {
        b.dodged = true;
        state.score += POINTS_PER_DODGE;
        state.coins += COINS_PER_DODGE;
        onScoreUpdate(state.score);
        onCoinsUpdate(state.coins);
      }

      if (b.x < -100 || b.x > canvas.width + 100 || b.y < -100 || b.y > canvas.height + 100) {
        state.bullets.splice(i, 1);
      }
    }

    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life -= 0.02;
      if (p.life <= 0) state.particles.splice(i, 1);
    }

    render(canvas, now);
    requestRef.current = requestAnimationFrame(update);
  }, [status, onGameOver, onScoreUpdate, onCoinsUpdate, onLivesUpdate]);

  const render = (canvas: HTMLCanvasElement, now: number) => {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const state = stateRef.current;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const sx = canvas.width - 40;
    const sy = canvas.height / 2;
    ctx.save();
    const recoilX = Math.cos(state.shooterAngle) * -state.shooterRecoil;
    const recoilY = Math.sin(state.shooterAngle) * -state.shooterRecoil;
    ctx.translate(sx + recoilX, sy + recoilY);
    ctx.rotate(state.shooterAngle);
    ctx.fillStyle = '#475569';
    ctx.fillRect(-20, -20, 40, 40);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, -10, 50, 20);
    const pulse = (Math.sin(state.frameCount * 0.1) + 1) * 5;
    ctx.shadowBlur = 10 + pulse + state.shooterRecoil;
    ctx.shadowColor = '#ef4444';
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(45, -5, 10, 10);
    ctx.restore();

    const isInvincible = now < state.invincibleUntil;
    const showBird = !isInvincible || (Math.floor(now / 100) % 2 === 0);

    if (showBird) {
      ctx.save();
      ctx.translate(state.bird.x, state.bird.y);
      ctx.shadowBlur = 20;
      ctx.shadowColor = isInvincible ? '#f43f5e' : selectedSkin.color;
      
      const flap = Math.sin(state.frameCount * 0.2) * 15;
      
      // Use Skin Colors
      ctx.fillStyle = isInvincible ? '#fda4af' : selectedSkin.wingColor;
      ctx.beginPath();
      ctx.ellipse(-10, flap, 20, 10, -0.2, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.fillStyle = isInvincible ? '#f43f5e' : selectedSkin.color;
      ctx.beginPath();
      ctx.arc(0, 0, BIRD_RADIUS, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.moveTo(BIRD_RADIUS - 5, -5);
      ctx.lineTo(BIRD_RADIUS + 10, 0);
      ctx.lineTo(BIRD_RADIUS - 5, 5);
      ctx.fill();

      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(8, -5, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#000';
      ctx.beginPath();
      ctx.arc(10, -5, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    state.bullets.forEach(b => {
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.shadowBlur = 10;
      ctx.shadowColor = '#ef4444';
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(0, 0, b.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.3)';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-b.vx * 3, -b.vy * 3);
      ctx.stroke();
      ctx.restore();
    });

    state.particles.forEach(p => {
      ctx.globalAlpha = p.life;
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x, p.y, 4, 4);
    });
    ctx.globalAlpha = 1;
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      if (status === 'START') init();
    };
    const handleMouseMove = (e: MouseEvent) => { stateRef.current.mouse = { x: e.clientX, y: e.clientY }; };
    const handleTouchMove = (e: TouchEvent) => { if (e.touches[0]) stateRef.current.mouse = { x: e.touches[0].clientX, y: e.touches[0].clientY }; };
    window.addEventListener('resize', handleResize);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('touchmove', handleTouchMove);
    handleResize();
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('touchmove', handleTouchMove);
    };
  }, [status, init]);

  useEffect(() => {
    if (status === 'PLAYING') {
      init();
      requestRef.current = requestAnimationFrame(update);
    } else {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    }
    return () => { if (requestRef.current) cancelAnimationFrame(requestRef.current); };
  }, [status, update, init]);

  return <canvas ref={canvasRef} className="absolute inset-0 z-10" />;
};

export default GameView;
