import React, { useEffect, useRef, useState } from 'react';
import { X, RotateCcw, Coins, Gamepad2 } from 'lucide-react';
import { SceneNode } from '../types/godot';

interface PlayModeModalProps {
  nodes: SceneNode[];
  onClose: () => void;
  onCoinCollected: (coinName: string, value: number, signalConnected: boolean) => void;
  onPlayerJumped: () => void;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}

export const PlayModeModal: React.FC<PlayModeModalProps> = ({
  nodes,
  onClose,
  onCoinCollected,
  onPlayerJumped,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [coinsLeft, setCoinsLeft] = useState(0);
  const [onFloorState, setOnFloorState] = useState(false);
  const [runSeed, setRunSeed] = useState(0);

  const callbacksRef = useRef({ onCoinCollected, onPlayerJumped });
  callbacksRef.current = { onCoinCollected, onPlayerJumped };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const playerNode = nodes.find((n) => n.type === 'CharacterBody2D');
    const platforms = nodes
      .filter((n) => n.type === 'StaticBody2D' && n.visible)
      .map((p) => ({
        id: p.id,
        x: p.position.x,
        y: p.position.y,
        w: (p.width ?? 140) * Math.abs(p.scale.x),
        h: (p.height ?? 28) * Math.abs(p.scale.y),
        color: p.modulate,
      }));

    const coins = nodes
      .filter((n) => n.type === 'Area2D' && n.visible)
      .map((c) => {
        const bodyEntered = c.signals?.find((s) =>
          s.signalName.startsWith('body_entered')
        );
        return {
          id: c.id,
          name: c.name,
          x: c.position.x,
          y: c.position.y,
          r: ((c.width ?? 28) * Math.abs(c.scale.x)) / 2,
          value: c.coinValue ?? 10,
          color: c.modulate,
          collected: false,
          signalConnected: bodyEntered ? bodyEntered.connected : true,
        };
      });

    const labels = nodes.filter((n) => n.type === 'Label' && n.visible);
    const lights = nodes.filter((n) => n.type === 'PointLight2D' && n.visible);
    const sprites = nodes.filter(
      (n) => n.type === 'Sprite2D' && n.visible && n.parentId !== 'player'
    );

    setScore(0);
    setCoinsLeft(coins.length);

    const pw = (playerNode?.width ?? 44) * Math.abs(playerNode?.scale.x ?? 1);
    const ph = (playerNode?.height ?? 52) * Math.abs(playerNode?.scale.y ?? 1);
    const speed = playerNode?.speed ?? 260;
    const jumpVelocity = playerNode?.jumpVelocity ?? 460;
    const gravity = playerNode?.gravity ?? 1100;
    const playerColor = playerNode?.modulate ?? '#478CBF';

    const state = {
      x: playerNode?.position.x ?? 160,
      y: playerNode?.position.y ?? 296,
      vx: 0,
      vy: 0,
      onFloor: false,
      facing: 1,
      time: 0,
    };

    const keys = {
      left: false,
      right: false,
      jumpPressed: false,
      jumpConsumed: false,
    };

    const particles: Particle[] = [];

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = true;
      if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = true;
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        if (!keys.jumpPressed) {
          keys.jumpPressed = true;
          keys.jumpConsumed = false;
        }
      }
      if (e.code === 'KeyR') {
        setRunSeed((s) => s + 1);
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = false;
      if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = false;
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        keys.jumpPressed = false;
        keys.jumpConsumed = false;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    let rafId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.033, (now - lastTime) / 1000);
      lastTime = now;
      state.time += dt;

      // Horizontal input
      const dir = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
      state.vx = dir * speed;
      if (dir !== 0) state.facing = dir;

      // Jump
      if (keys.jumpPressed && !keys.jumpConsumed && state.onFloor) {
        state.vy = -jumpVelocity;
        state.onFloor = false;
        keys.jumpConsumed = true;
        callbacksRef.current.onPlayerJumped();
      }

      // Gravity
      state.vy += gravity * dt;
      if (state.vy > 950) state.vy = 950;

      // Move X & resolve platform collisions
      state.x += state.vx * dt;
      if (state.x < pw / 2) state.x = pw / 2;
      if (state.x > 800 - pw / 2) state.x = 800 - pw / 2;

      for (const plat of platforms) {
        const overlapX = Math.abs(state.x - plat.x) < (pw + plat.w) / 2;
        const overlapY = Math.abs(state.y - plat.y) < (ph + plat.h) / 2 - 2;
        if (overlapX && overlapY) {
          if (state.vx > 0) {
            state.x = plat.x - (pw + plat.w) / 2;
          } else if (state.vx < 0) {
            state.x = plat.x + (pw + plat.w) / 2;
          }
        }
      }

      // Move Y & resolve platform collisions
      state.y += state.vy * dt;
      state.onFloor = false;

      for (const plat of platforms) {
        const overlapX = Math.abs(state.x - plat.x) < (pw + plat.w) / 2 - 2;
        const overlapY = Math.abs(state.y - plat.y) < (ph + plat.h) / 2;
        if (overlapX && overlapY) {
          if (state.vy >= 0) {
            state.y = plat.y - (ph + plat.h) / 2;
            state.vy = 0;
            state.onFloor = true;
          } else if (state.vy < 0) {
            state.y = plat.y + (ph + plat.h) / 2;
            state.vy = 0;
          }
        }
      }

      // Respawn if fell below viewport
      if (state.y > 520) {
        state.x = playerNode?.position.x ?? 160;
        state.y = playerNode?.position.y ?? 260;
        state.vy = 0;
      }

      setOnFloorState(state.onFloor);

      // Coin pickups
      for (const coin of coins) {
        if (coin.collected) continue;
        const dx = state.x - coin.x;
        const dy = state.y - coin.y;
        const hitDist = coin.r + Math.max(pw, ph) * 0.42;
        if (dx * dx + dy * dy <= hitDist * hitDist) {
          coin.collected = true;
          setScore((prev) => prev + coin.value);
          setCoinsLeft(coins.filter((c) => !c.collected).length);
          callbacksRef.current.onCoinCollected(
            coin.name,
            coin.value,
            coin.signalConnected
          );
          for (let i = 0; i < 12; i++) {
            const angle = (Math.PI * 2 * i) / 12;
            particles.push({
              x: coin.x,
              y: coin.y,
              vx: Math.cos(angle) * (70 + Math.random() * 80),
              vy: Math.sin(angle) * (70 + Math.random() * 80),
              life: 0.45,
              color: coin.color,
            });
          }
        }
      }

      // Update particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const pt = particles[i];
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.life -= dt;
        if (pt.life <= 0) particles.splice(i, 1);
      }

      // ---- RENDER 800x450 SCENE ----
      ctx.clearRect(0, 0, 800, 450);

      // Subtle atmospheric backdrop
      const bgGrad = ctx.createLinearGradient(0, 0, 0, 450);
      bgGrad.addColorStop(0, '#131822');
      bgGrad.addColorStop(1, '#1E2736');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, 800, 450);

      // Faint decorative star grid
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.06)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx < 800; gx += 40) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, 450);
        ctx.stroke();
      }
      for (let gy = 0; gy < 450; gy += 40) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(800, gy);
        ctx.stroke();
      }

      // Lights
      for (const light of lights) {
        const rad = (light.lightRadius ?? 100) * Math.abs(light.scale.x);
        const grad = ctx.createRadialGradient(
          light.position.x,
          light.position.y,
          4,
          light.position.x,
          light.position.y,
          rad
        );
        grad.addColorStop(0, `${light.modulate}55`);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(light.position.x, light.position.y, rad, 0, Math.PI * 2);
        ctx.fill();
      }

      // Labels
      for (const lbl of labels) {
        ctx.save();
        ctx.translate(lbl.position.x, lbl.position.y);
        ctx.rotate((lbl.rotation * Math.PI) / 180);
        ctx.scale(lbl.scale.x, lbl.scale.y);
        ctx.fillStyle = lbl.modulate;
        ctx.font = '700 18px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(lbl.text || 'Label', 0, 0);
        ctx.restore();
      }

      // Decorative Sprites
      for (const sp of sprites) {
        const sw = (sp.width ?? 40) * sp.scale.x;
        const sh = (sp.height ?? 40) * sp.scale.y;
        ctx.save();
        ctx.translate(sp.position.x, sp.position.y);
        ctx.rotate((sp.rotation * Math.PI) / 180);
        ctx.fillStyle = sp.modulate;
        ctx.fillRect(-sw / 2, -sh / 2, sw, sh);
        ctx.strokeStyle = '#E2E8F0';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(-sw / 2, -sh / 2, sw, sh);
        ctx.restore();
      }

      // Platforms
      for (const plat of platforms) {
        ctx.fillStyle = plat.color;
        ctx.beginPath();
        ctx.roundRect(plat.x - plat.w / 2, plat.y - plat.h / 2, plat.w, plat.h, 4);
        ctx.fill();
        ctx.strokeStyle = '#64748B';
        ctx.lineWidth = 1.2;
        ctx.stroke();

        // Top highlight strip
        ctx.fillStyle = 'rgba(52, 211, 153, 0.72)';
        ctx.fillRect(plat.x - plat.w / 2 + 2, plat.y - plat.h / 2 + 2, plat.w - 4, 5);
      }

      // Coins (bobbing smoothly)
      for (const coin of coins) {
        if (coin.collected) continue;
        const bob = Math.sin(state.time * 4 + coin.x * 0.05) * 4;
        ctx.save();
        ctx.translate(coin.x, coin.y + bob);
        ctx.fillStyle = `${coin.color}33`;
        ctx.beginPath();
        ctx.arc(0, 0, coin.r + 5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = coin.color;
        ctx.beginPath();
        ctx.arc(0, 0, coin.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#FEF3C7';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = '#78350F';
        ctx.font = '700 12px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('★', 0, 1);
        ctx.restore();
      }

      // Particles
      for (const pt of particles) {
        ctx.globalAlpha = Math.max(0, pt.life / 0.45);
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Player Character
      ctx.save();
      ctx.translate(state.x, state.y);
      // Body
      ctx.fillStyle = playerColor;
      ctx.beginPath();
      ctx.roundRect(-pw / 2, -ph / 2 + 6, pw, ph - 10, 9);
      ctx.fill();
      ctx.strokeStyle = '#F8FAFC';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Head crest
      ctx.beginPath();
      ctx.roundRect(-pw * 0.24, -ph / 2, pw * 0.48, 8, 3);
      ctx.fill();
      ctx.stroke();

      // Visor
      const eyeOffset = state.facing * 2.5;
      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.roundRect(-pw * 0.32 + eyeOffset, -ph / 2 + 15, pw * 0.64, 13, 5);
      ctx.fill();

      // Eyes
      ctx.fillStyle = '#F8FAFC';
      ctx.beginPath();
      ctx.arc(-pw * 0.14 + eyeOffset, -ph / 2 + 21.5, 3.2, 0, Math.PI * 2);
      ctx.arc(pw * 0.14 + eyeOffset, -ph / 2 + 21.5, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [nodes, runSeed]);

  return (
    <div
      dir="ltr"
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div className="w-full max-w-[840px] bg-[#212730] border border-[#478CBF]/60 rounded-lg shadow-2xl overflow-hidden">
        {/* Authentic Godot Running Window Title Bar */}
        <div className="h-10 px-3.5 flex items-center justify-between bg-[#1A1F26] border-b border-[#363F4D] font-editor">
          <div className="flex items-center gap-2 text-xs text-slate-200">
            <Gamepad2 className="w-4 h-4 text-[#34D399]" />
            <span className="font-semibold">Godot Interactive Lab (DEBUG)</span>
            <span className="text-slate-500">·</span>
            <span className="font-code text-[11px] text-[#5CA4DB]">
              res://scenes/main.tscn
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setRunSeed((s) => s + 1)}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs text-slate-300 hover:text-white bg-[#2A3240] hover:bg-[#364052] rounded transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="font-persian">شروع مجدد (R)</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs text-white bg-[#F87171]/85 hover:bg-[#F87171] rounded transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span className="font-code text-[11px]">Stop (F8)</span>
            </button>
          </div>
        </div>

        {/* Game Canvas */}
        <div className="bg-[#12161E] flex items-center justify-center p-3">
          <canvas
            ref={canvasRef}
            width={800}
            height={450}
            className="w-full max-w-[800px] aspect-[16/9] rounded border border-[#303846] block"
          />
        </div>

        {/* Bottom Playtest Status & Controls Bar */}
        <div
          dir="rtl"
          className="px-4 py-2.5 bg-[#1D2229] border-t border-[#363F4D] flex flex-wrap items-center justify-between gap-3 text-xs font-persian"
        >
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5 text-[#FBBF24] font-semibold">
              <Coins className="w-4 h-4" />
              امتیاز: <span className="font-code text-sm">{score}</span>
            </span>
            <span className="text-slate-400">
              سکه‌های باقی‌مانده: <span className="font-code text-slate-200">{coinsLeft}</span>
            </span>
            <span className="text-slate-400">
              وضعیت فیزیک:{' '}
              <span className="font-code text-slate-200">
                {onFloorState ? 'is_on_floor() = true' : 'In Air'}
              </span>
            </span>
          </div>

          <div className="flex items-center gap-2 text-slate-300">
            <span>کنترل‌ها:</span>
            <kbd className="px-1.5 py-0.5 rounded bg-[#2E3642] border border-[#424D5E] font-code text-[11px] text-white">
              A / D
            </kbd>
            <span className="text-slate-500">یا جهت‌نما</span>
            <kbd className="px-1.5 py-0.5 rounded bg-[#2E3642] border border-[#424D5E] font-code text-[11px] text-white">
              Space
            </kbd>
            <span className="text-slate-500">پرش</span>
          </div>
        </div>
      </div>
    </div>
  );
};
