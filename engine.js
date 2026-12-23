// =========================================================
// [DAD'S LANE] engine.js — Core 60fps Loop & Collisions
// =========================================================
import { GAME_CONFIG } from './config.js';
import { LEVELS } from './levels.js';
import { playBeep } from './fx.js';

export function createGameEngine(canvas, onHudUpdate, onFinish) {
  const ctx = canvas.getContext('2d');
  let rafId = null;
  let lastTime = 0;

  const state = {
    running: false,
    level: LEVELS[0],
    playerX: 0.5,       // 0.0 (left) to 1.0 (right)
    speed: GAME_CONFIG.baseSpeed,
    distance: 0,
    score: 0,
    jumpTimer: 0,
    duckTimer: 0,
    wipeoutTimer: 0,
    spawnTimer: 0,
    obstacles: []
  };

  const input = { left: false, right: false, up: false, down: false };

    function resize() {
    const baseHeight = 640;
    const ratio = canvas.clientWidth / canvas.clientHeight;
    canvas.width = baseHeight * ratio;
    canvas.height = baseHeight;
  }

  function setInput(key, val) {
    input[key] = val;
  }

  function triggerJump() {
    if (state.jumpTimer <= 0 && state.wipeoutTimer <= 0) {
      state.jumpTimer = GAME_CONFIG.jumpDuration;
      state.score += GAME_CONFIG.pointsJumpBonus;
      playBeep(520, 0.12);
    }
  }

  function triggerDuck() {
    if (state.duckTimer <= 0 && state.wipeoutTimer <= 0) {
      state.duckTimer = GAME_CONFIG.duckDuration;
      playBeep(260, 0.08);
    }
  }

  function spawnObstacle() {
    const types = state.level.hazards;
    const type = types[Math.floor(Math.random() * types.length)];
    state.obstacles.push({
      type,
      x: 0.1 + Math.random() * 0.8,
      y: -40
    });
  }

  function update(dt) {
    if (!state.running) return;

    // Timers
    if (state.jumpTimer > 0) state.jumpTimer -= dt;
    if (state.duckTimer > 0) state.duckTimer -= dt;
    if (state.wipeoutTimer > 0) state.wipeoutTimer -= dt;

    // Speed
    if (state.wipeoutTimer > 0) {
      state.speed = 60;
    } else if (input.up) {
      state.speed = GAME_CONFIG.tuckSpeed;
    } else if (input.down) {
      state.speed = GAME_CONFIG.brakeSpeed;
    } else {
      state.speed = GAME_CONFIG.baseSpeed;
    }

        // Steering
    const trackWidth = Math.min(canvas.width, 800);
    const steer = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    const steerPx = steer * GAME_CONFIG.carveSpeed * dt;
    state.playerX = Math.max(0.08, Math.min(0.92, state.playerX + steerPx / trackWidth));

    // Progress & score
    const distDelta = (state.speed * dt) / 10;
    state.distance += distDelta;
    state.score += distDelta * GAME_CONFIG.pointsPerMeter;

    // Spawn obstacles
    state.spawnTimer += dt;
    if (state.spawnTimer >= state.level.spawnRate) {
      state.spawnTimer = 0;
      spawnObstacle();
    }

        // Move & collide obstacles
    const trackWidth = Math.min(canvas.width, 800);
    const margin = (canvas.width - trackWidth) / 2;
    const playerPxX = margin + state.playerX * trackWidth;
    const playerPxY = canvas.height * 0.68;

    for (let i = state.obstacles.length - 1; i >= 0; i--) {
      const o = state.obstacles[i];
      o.y += state.speed * dt;
      const ox = margin + o.x * trackWidth;
      const hitDist = Math.hypot(ox - playerPxX, o.y - playerPxY);

      if (hitDist < 32 && state.jumpTimer <= 0 && state.wipeoutTimer <= 0) {
        state.wipeoutTimer = GAME_CONFIG.wipeoutPenaltySec;
        playBeep(120, 0.25);
        state.obstacles.splice(i, 1);
      } else if (o.y > canvas.height + 60) {
        state.obstacles.splice(i, 1);
      }
    }

    onHudUpdate({
      distance: Math.floor(state.distance),
      finish: GAME_CONFIG.finishDistance,
      speed: Math.round(state.speed / 6),
      score: Math.floor(state.score)
    });

    if (state.distance >= GAME_CONFIG.finishDistance) {
      state.running = false;
      onFinish(Math.floor(state.score));
    }
  }

  function draw() {
    ctx.fillStyle = state.level.snowColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

        const trackWidth = Math.min(canvas.width, 800);
    const margin = (canvas.width - trackWidth) / 2;

    // Subtle track lines
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(margin + trackWidth * 0.25, 0);
    ctx.lineTo(margin + trackWidth * 0.25, canvas.height);
    ctx.moveTo(margin + trackWidth * 0.75, 0);
    ctx.lineTo(margin + trackWidth * 0.75, canvas.height);
    ctx.stroke();

    // Draw obstacles
    for (const o of state.obstacles) {
      const ox = margin + o.x * trackWidth;
      ctx.fillStyle = o.type === 'tree' ? '#14532d' : o.type === 'rail' ? '#475569' : '#b91c1c';
      ctx.beginPath();
      ctx.arc(ox, o.y, 18, 0, Math.PI * 2);
      ctx.fill();
    }

    // Draw player skier
    const px = margin + state.playerX * trackWidth;
    const py = canvas.height * 0.68;
    const scale = state.jumpTimer > 0 ? 1.35 : state.duckTimer > 0 ? 0.75 : 1.0;

    ctx.save();
    ctx.translate(px, py);
    ctx.scale(scale, scale);
    ctx.fillStyle = state.wipeoutTimer > 0 ? '#ef4444' : '#0284c7';
    ctx.fillRect(-10, -18, 20, 36);
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.arc(0, -16, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function loop(ts) {
    const dt = Math.min(0.05, (ts - lastTime) / 1000);
    lastTime = ts;
    update(dt);
    draw();
    if (state.running) rafId = requestAnimationFrame(loop);
  }

  return {
    start() {
      resize();
      state.running = true;
      state.distance = 0;
      state.score = 0;
      state.obstacles = [];
      state.playerX = 0.5;
      lastTime = performance.now();
      rafId = requestAnimationFrame(loop);
    },
    stop() {
      state.running = false;
      if (rafId) cancelAnimationFrame(rafId);
    },
    setInput,
    triggerJump,
    triggerDuck,
    resize
  };
}