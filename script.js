class Estrella {
  constructor({
    x = 0,
    y = 0,
    radius = 1.3,
    color = '#93c5fd',
    phaseOffset = 0,
    cycleSpeed = 0.65,
    maxAlpha = 0.85,
  } = {}) {
    this.x = x;
    this.y = y;
    this.radius = radius;
    this.color = color;
    this.phaseOffset = phaseOffset;
    this.cycleSpeed = cycleSpeed;
    this.maxAlpha = maxAlpha;
    this.time = phaseOffset;
  }

  update(dt) {
    this.time += dt * this.cycleSpeed;
  }

  draw(ctx) {
    const raw = Math.sin(this.time);
    const peak = Math.pow(Math.max(0, raw), 6);
    if (peak < 0.02) return;

    ctx.globalAlpha = peak * this.maxAlpha;
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fill();
  }
}

class Cometa {
  constructor({
    x = 0,
    y = 0,
    radius = 2.1,
    vx = -34,
    vy = 12,
    tailLength = 95,
    headColor = '#bae6fd',
    tailColor = 'rgba(2, 132, 199, 0.22)',
  } = {}) {
    this.x = x;
    this.y = y;
    this.radius = radius;
    this.vx = vx;
    this.vy = vy;
    this.tailLength = tailLength;
    this.headColor = headColor;
    this.tailColor = tailColor;
    this.expired = false;
  }

  update(dt, width, height) {
    this.x += this.vx * dt;
    this.y += this.vy * dt;

    const pad = this.tailLength + 24;
    if (this.x < -pad || this.x > width + pad || this.y < -pad || this.y > height + pad) {
      this.expired = true;
    }
  }

  draw(ctx) {
    const speed = Math.hypot(this.vx, this.vy) || 1;
    const dirX = this.vx / speed;
    const dirY = this.vy / speed;
    const tailX = this.x - dirX * this.tailLength;
    const tailY = this.y - dirY * this.tailLength;

    ctx.globalAlpha = 0.72;
    const grad = ctx.createLinearGradient(this.x, this.y, tailX, tailY);
    grad.addColorStop(0, this.tailColor);
    grad.addColorStop(1, 'rgba(2, 132, 199, 0)');

    ctx.strokeStyle = grad;
    ctx.lineWidth = this.radius * 1.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(this.x, this.y);
    ctx.lineTo(tailX, tailY);
    ctx.stroke();

    ctx.fillStyle = this.headColor;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fill();
  }
}

class Meteorito {
  constructor({
    x = 0,
    y = 0,
    radius = 8,
    vx = 18,
    vy = 12,
    rotation = 0,
    rotationSpeed = 0.25,
    vertices = 6,
    seed = 1,
    fillColor = '#070e1a',
  } = {}) {
    this.x = x;
    this.y = y;
    this.radius = radius;
    this.vx = vx;
    this.vy = vy;
    this.rotation = rotation;
    this.rotationSpeed = rotationSpeed;
    this.fillColor = fillColor;
    this.expired = false;

    this.offsets = Array.from({ length: vertices }, (_, i) => {
      const wave = Math.sin(i * 2.1 + seed * 3.7) * 0.14;
      return Math.max(0.78, 1 + wave);
    });
  }

  update(dt, width, height) {
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.rotation += this.rotationSpeed * dt;

    const pad = this.radius * 2.5;
    if (this.x < -pad || this.x > width + pad || this.y < -pad || this.y > height + pad) {
      this.expired = true;
    }
  }

  draw(ctx) {
    ctx.globalAlpha = 0.85;
    ctx.fillStyle = this.fillColor;

    ctx.beginPath();
    const len = this.offsets.length;
    const cosR = Math.cos(this.rotation);
    const sinR = Math.sin(this.rotation);

    for (let i = 0; i < len; i++) {
      const angle = (i / len) * Math.PI * 2;
      const r = this.radius * this.offsets[i];
      const lx = Math.cos(angle) * r;
      const ly = Math.sin(angle) * r;
      const px = this.x + lx * cosR - ly * sinR;
      const py = this.y + lx * sinR + ly * cosR;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }
}

class Nebulosa {
  constructor({
    x = 0,
    y = 0,
    radius = 230,
    vx = 2.5,
    vy = 1.5,
    driftSpeed = 0.25,
    driftPhase = 0,
    innerColor = 'rgba(2, 132, 199, 0.09)',
    outerColor = 'rgba(2, 7, 18, 0)',
    liteMode = false,
  } = {}) {
    this.x = x;
    this.y = y;
    this.radius = radius;
    this.vx = vx;
    this.vy = vy;
    this.driftSpeed = driftSpeed;
    this.driftPhase = driftPhase;
    this.innerColor = innerColor;
    this.outerColor = outerColor;
    this.liteMode = liteMode;
    this.time = driftPhase;
    this.expired = false;
  }

  update(dt, width, height) {
    this.time += dt * this.driftSpeed;
    this.x += (this.vx + Math.cos(this.time) * 2.5) * dt;
    this.y += (this.vy + Math.sin(this.time * 0.8) * 2) * dt;

    const pad = this.radius + 30;
    if (this.x < -pad || this.x > width + pad || this.y < -pad || this.y > height + pad) {
      this.expired = true;
    }
  }

  draw(ctx) {
    if (this.liteMode) return;

    ctx.globalAlpha = 1;
    const grad = ctx.createRadialGradient(this.x, this.y, this.radius * 0.06, this.x, this.y, this.radius);
    grad.addColorStop(0, this.innerColor);
    grad.addColorStop(1, this.outerColor);

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fill();
  }
}

// --- Reloj, fecha y botón de música ---
const clockTimeEl = document.getElementById('clockTime');
const clockDateEl = document.getElementById('clockDate');
const musicBtn = document.getElementById('musicBtn');
const musicIcon = document.getElementById('musicIcon');
const musicLabel = document.getElementById('musicLabel');

const AMBIENT_VOLUME = 0.2; // Ajusta entre 0.0 y 1.0
const bgAudio = new Audio('./fondo.mp3');
bgAudio.loop = true;
bgAudio.volume = AMBIENT_VOLUME;
bgAudio.preload = 'auto';

let isMusicPlaying = false;

function updateClockAndDate() {
  const now = new Date();
  if (clockTimeEl) {
    clockTimeEl.textContent = now.toLocaleTimeString('es-MX', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    });
  }
  if (clockDateEl) {
    clockDateEl.textContent = now.toLocaleDateString('es-MX', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  }
}

function syncMusicUi(playing) {
  isMusicPlaying = playing;
  if (musicBtn) musicBtn.setAttribute('aria-pressed', String(playing));
  if (musicIcon) musicIcon.textContent = playing ? '❚❚' : '▶';
  if (musicLabel) musicLabel.textContent = playing ? 'Pausa' : 'Play';
}

async function playAmbientAudio() {
  try {
    bgAudio.volume = AMBIENT_VOLUME;
    await bgAudio.play();
    syncMusicUi(true);
  } catch (err) {
    syncMusicUi(false);
    console.warn('Reproducción pendiente de interacción del usuario:', err);
  }
}

async function toggleMusic() {
  if (bgAudio.paused) {
    await playAmbientAudio();
  } else {
    bgAudio.pause();
    syncMusicUi(false);
  }
}

bgAudio.addEventListener('play', () => syncMusicUi(true));
bgAudio.addEventListener('pause', () => syncMusicUi(false));

if (musicBtn) {
  musicBtn.addEventListener('click', toggleMusic);
}

updateClockAndDate();
setInterval(updateClockAndDate, 1000);
playAmbientAudio();

// --- Configuración de escena, intervalos de aparición y rendimiento ---
const canvas = document.getElementById('scene');
const ctx = canvas.getContext('2d');
const info = document.getElementById('info');

const SPAWN_CONFIG = {
  cometas: {
    minCount: 1,
    maxCount: 3,
    intervalSec: 4,
  },
  meteoritos: {
    minCount: 1,
    maxCount: 3,
    intervalSec: 3,
  },
  nebulosas: {
    intervalSec: 16,
  },
};

const NEBULA_COLORS = [
  'rgba(2, 132, 199, 0.06)',
  'rgba(29, 78, 216, 0.07)',
  'rgba(30, 64, 175, 0.06)',
];

let width = 0;
let height = 0;
let orientation = 'horizontal';
let bgCanvas = document.createElement('canvas');
let bgCtx = bgCanvas.getContext('2d');

let deviceType = 'pc';
let perfTier = 'lite';
let targetFps = 30;
let frameInterval = 1000 / targetFps;
let limits = { nebulosas: 0, estrellas: 52, meteoritos: 3, cometas: 3 };

let estrellas = [];
let cometas = [];
let meteoritos = [];
let nebulosas = [];

let cometSpawnTimer = 0;
let meteorSpawnTimer = 0;
let nebulaSpawnTimer = 0;
let meteorSeedCounter = 1;
let nebulaPaletteCounter = 0;

let lastTick = performance.now();
let lastUpdate = performance.now();
let fpsAccTime = 0;
let fpsFrames = 0;
let shownFps = 30;
let rafId = null;

function detectProfile() {
  const ua = navigator.userAgent || '';
  const minSide = Math.min(window.screen.width || window.innerWidth, window.innerHeight);
  const isTouch = navigator.maxTouchPoints > 0 || 'ontouchstart' in window;
  const cores = navigator.hardwareConcurrency || 4;
  const memory = navigator.deviceMemory || 4;

  const isMobile = /Android|iPhone|iPod|IEMobile|Opera Mini/i.test(ua) || (isTouch && minSide < 600);
  const isTablet = !isMobile && (/iPad|Tablet|Silk/i.test(ua) || (isTouch && minSide >= 600));

  if (isMobile) {
    deviceType = 'mobile';
    const strongMobile = cores >= 8 && memory >= 6;
    perfTier = strongMobile ? 'full' : 'lite';
    targetFps = strongMobile ? 60 : 30;
    limits = strongMobile
      ? { nebulosas: 1, estrellas: 75, meteoritos: 3, cometas: 3 }
      : { nebulosas: 0, estrellas: 26, meteoritos: 3, cometas: 3 };
  } else if (isTablet) {
    deviceType = 'tablet';
    const strongTablet = cores >= 8 && memory >= 6;
    perfTier = strongTablet ? 'full' : 'lite';
    targetFps = strongTablet ? 60 : 30;
    limits = strongTablet
      ? { nebulosas: 1, estrellas: 100, meteoritos: 3, cometas: 3 }
      : { nebulosas: 0, estrellas: 38, meteoritos: 3, cometas: 3 };
  } else {
    deviceType = 'pc';
    const strongPc = cores >= 6 && memory >= 8;
    perfTier = strongPc ? 'full' : 'lite';
    targetFps = strongPc ? 60 : 30;
    limits = strongPc
      ? { nebulosas: 2, estrellas: 175, meteoritos: 3, cometas: 3 }
      : { nebulosas: 0, estrellas: 52, meteoritos: 3, cometas: 3 };
  }

  frameInterval = 1000 / targetFps;
}

function rand(min, max) {
  return min + Math.random() * (max - min);
}

function randInt(min, max) {
  return Math.floor(rand(min, max + 1));
}

function rebuildGalaxyBackground(dpr) {
  bgCanvas.width = Math.max(1, Math.round(width * dpr));
  bgCanvas.height = Math.max(1, Math.round(height * dpr));
  bgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const baseGrad = bgCtx.createLinearGradient(0, 0, width, height);
  baseGrad.addColorStop(0, '#020611');
  baseGrad.addColorStop(0.5, '#041022');
  baseGrad.addColorStop(1, '#020610');
  bgCtx.fillStyle = baseGrad;
  bgCtx.fillRect(0, 0, width, height);

  const bandY = height * (orientation === 'vertical' ? 0.48 : 0.5);
  const bandHeight = Math.max(120, Math.min(width, height) * 0.34);

  const bandGrad = bgCtx.createLinearGradient(0, bandY - bandHeight, 0, bandY + bandHeight);
  bandGrad.addColorStop(0, 'rgba(3, 105, 161, 0)');
  bandGrad.addColorStop(0.35, 'rgba(29, 78, 216, 0.10)');
  bandGrad.addColorStop(0.5, 'rgba(3, 105, 161, 0.14)');
  bandGrad.addColorStop(0.65, 'rgba(30, 58, 138, 0.09)');
  bandGrad.addColorStop(1, 'rgba(2, 6, 17, 0)');

  bgCtx.fillStyle = bandGrad;
  bgCtx.beginPath();
  const steps = perfTier === 'full' ? 24 : 10;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = t * width;
    const wave = Math.sin(t * Math.PI * 2.2) * (bandHeight * 0.18);
    const y = bandY - bandHeight + wave;
    if (i === 0) bgCtx.moveTo(x, y);
    else bgCtx.lineTo(x, y);
  }
  for (let i = steps; i >= 0; i--) {
    const t = i / steps;
    const x = t * width;
    const wave = Math.sin(t * Math.PI * 2.2) * (bandHeight * 0.18);
    const y = bandY + bandHeight + wave;
    bgCtx.lineTo(x, y);
  }
  bgCtx.closePath();
  bgCtx.fill();

  const dustCount =
    perfTier === 'lite'
      ? deviceType === 'mobile'
        ? 30
        : deviceType === 'tablet'
        ? 45
        : 60
      : deviceType === 'mobile'
      ? 110
      : deviceType === 'tablet'
      ? 170
      : 280;

  for (let i = 0; i < dustCount; i++) {
    const nearBand = Math.random() < 0.65;
    const dx = rand(0, width);
    const dy = nearBand
      ? bandY + rand(-bandHeight * 0.85, bandHeight * 0.85)
      : rand(0, height);
    const dr = rand(0.45, 1.1);
    bgCtx.globalAlpha = rand(0.14, 0.42);
    bgCtx.fillStyle = Math.random() < 0.75 ? '#7dd3fc' : '#93c5fd';
    bgCtx.beginPath();
    bgCtx.arc(dx, dy, dr, 0, Math.PI * 2);
    bgCtx.fill();
  }
  bgCtx.globalAlpha = 1;
}

function spawnNebulaOne() {
  if (limits.nebulosas <= 0 || nebulosas.length >= limits.nebulosas) return;

  const radius = Math.max(180, Math.min(width, height) * rand(0.32, 0.46));
  const fromLeft = Math.random() < 0.5;
  const x = fromLeft ? -radius * 0.4 : width + radius * 0.4;
  const y = height * 0.5 + rand(-height * 0.14, height * 0.14);
  const vx = fromLeft ? rand(4, 8) : rand(-8, -4);
  const vy = rand(-1.5, 1.5);
  const color = NEBULA_COLORS[nebulaPaletteCounter++ % NEBULA_COLORS.length];

  nebulosas.push(
    new Nebulosa({
      x,
      y,
      radius,
      vx,
      vy,
      driftSpeed: rand(0.2, 0.35),
      driftPhase: rand(0, Math.PI * 2),
      innerColor: color,
      liteMode: perfTier === 'lite',
    })
  );
}

function spawnCometOne() {
  const fromRight = Math.random() < 0.65;
  const x = fromRight ? width + rand(10, 40) : rand(-40, -10);
  const y = rand(height * 0.12, height * 0.72);
  const dirX = fromRight ? -1 : 1;
  const angle = rand(0.14, 0.42) * (Math.random() < 0.75 ? 1 : -0.55);
  const speed = rand(36, 58);

  cometas.push(
    new Cometa({
      x,
      y,
      radius: rand(1.9, 2.7),
      vx: Math.cos(angle) * speed * dirX,
      vy: Math.sin(angle) * speed,
      tailLength: rand(70, 115),
    })
  );
}

function spawnMeteorOne() {
  const darkPalette = ['#070e1a', '#09111e', '#050b14'];
  const fillColor = darkPalette[meteorSeedCounter % darkPalette.length];

  const fromTop = Math.random() < 0.6;
  const x = fromTop ? rand(0, width) : Math.random() < 0.5 ? -16 : width + 16;
  const y = fromTop ? -16 : rand(0, height * 0.7);
  const targetX = rand(width * 0.15, width * 0.85);
  const targetY = height + 30;
  const angle = Math.atan2(targetY - y, targetX - x);
  const speed = rand(24, 40);

  meteoritos.push(
    new Meteorito({
      x,
      y,
      radius: rand(6, deviceType === 'mobile' ? 10 : 14),
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      rotation: rand(0, Math.PI * 2),
      rotationSpeed: rand(-0.35, 0.35),
      seed: meteorSeedCounter++,
      fillColor,
    })
  );
}

function triggerCometWave() {
  if (cometas.length > 0) return;

  const maxPerWave = Math.min(3, SPAWN_CONFIG.cometas.maxCount);
  const count = randInt(SPAWN_CONFIG.cometas.minCount, maxPerWave);
  for (let i = 0; i < count; i++) {
    spawnCometOne();
  }
}

function triggerMeteorWave() {
  if (meteoritos.length > 0) return;

  const maxPerWave = Math.min(3, SPAWN_CONFIG.meteoritos.maxCount);
  const count = randInt(SPAWN_CONFIG.meteoritos.minCount, maxPerWave);
  for (let i = 0; i < count; i++) {
    spawnMeteorOne();
  }
}

function createEntities() {
  const starColors = ['#e0f2fe', '#93c5fd', '#7dd3fc', '#60a5fa'];
  const count = limits.estrellas;

  estrellas = Array.from({ length: count }, (_, idx) => {
    const isBright = idx % 6 === 0;
    const phaseOffset = (idx / count) * Math.PI * 2 + rand(-0.35, 0.35);
    return new Estrella({
      x: rand(0, width),
      y: rand(0, height),
      radius: isBright
        ? rand(1.3, deviceType === 'mobile' ? 1.8 : 2.3)
        : rand(0.7, deviceType === 'mobile' ? 1.15 : 1.5),
      color: starColors[idx % starColors.length],
      phaseOffset,
      cycleSpeed: rand(0.5, 0.9),
      maxAlpha: isBright ? 0.85 : 0.62,
    });
  });

  nebulosas = [];
  cometas = [];
  meteoritos = [];
  cometSpawnTimer = 0;
  meteorSpawnTimer = 0;
  nebulaSpawnTimer = 0;

  spawnNebulaOne();
  triggerCometWave();
  triggerMeteorWave();
}

function handleResize() {
  const prevType = deviceType;
  const prevTier = perfTier;
  detectProfile();

  const maxDpr = perfTier === 'lite' ? 1.25 : deviceType === 'mobile' ? 1.5 : 2;
  const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);

  width = window.innerWidth;
  height = window.innerHeight;
  orientation = height >= width ? 'vertical' : 'horizontal';

  canvas.width = Math.max(1, Math.round(width * dpr));
  canvas.height = Math.max(1, Math.round(height * dpr));
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  rebuildGalaxyBackground(dpr);

  if (prevType !== deviceType || prevTier !== perfTier || estrellas.length === 0) {
    createEntities();
  }
}

function updateHud() {
  if (!info) return;
  const total = nebulosas.length + estrellas.length + meteoritos.length + cometas.length;
  info.innerHTML =
    `<strong>${deviceType.toUpperCase()} (${perfTier.toUpperCase()})</strong> · ${orientation}<br>` +
    `FPS: <strong>${shownFps}</strong> / ${targetFps} · Objetos: <strong>${total}</strong><br>` +
    `Estrellas: ${estrellas.length} · Cometas: ${cometas.length} · Meteoritos: ${meteoritos.length}`;
}

function render(now) {
  if (document.hidden) {
    rafId = null;
    return;
  }

  rafId = requestAnimationFrame(render);

  const elapsed = now - lastTick;
  if (elapsed < frameInterval - 0.5) return;

  lastTick = now - (elapsed % frameInterval);
  const dt = Math.min((now - lastUpdate) / 1000, 0.05);
  lastUpdate = now;

  if (cometas.length === 0) {
    cometSpawnTimer += dt;
    if (cometSpawnTimer >= SPAWN_CONFIG.cometas.intervalSec) {
      cometSpawnTimer = 0;
      triggerCometWave();
    }
  } else {
    cometSpawnTimer = 0;
  }

  if (meteoritos.length === 0) {
    meteorSpawnTimer += dt;
    if (meteorSpawnTimer >= SPAWN_CONFIG.meteoritos.intervalSec) {
      meteorSpawnTimer = 0;
      triggerMeteorWave();
    }
  } else {
    meteorSpawnTimer = 0;
  }

  nebulaSpawnTimer += dt;
  if (nebulaSpawnTimer >= SPAWN_CONFIG.nebulosas.intervalSec) {
    nebulaSpawnTimer = 0;
    spawnNebulaOne();
  }

  ctx.globalAlpha = 1;
  ctx.drawImage(bgCanvas, 0, 0, width, height);

  for (let i = nebulosas.length - 1; i >= 0; i--) {
    nebulosas[i].update(dt, width, height);
    if (nebulosas[i].expired) {
      nebulosas.splice(i, 1);
    } else {
      nebulosas[i].draw(ctx);
    }
  }

  for (let i = 0; i < estrellas.length; i++) {
    estrellas[i].update(dt);
    estrellas[i].draw(ctx);
  }

  for (let i = meteoritos.length - 1; i >= 0; i--) {
    meteoritos[i].update(dt, width, height);
    if (meteoritos[i].expired) {
      meteoritos.splice(i, 1);
    } else {
      meteoritos[i].draw(ctx);
    }
  }

  for (let i = cometas.length - 1; i >= 0; i--) {
    cometas[i].update(dt, width, height);
    if (cometas[i].expired) {
      cometas.splice(i, 1);
    } else {
      cometas[i].draw(ctx);
    }
  }

  ctx.globalAlpha = 1;

  fpsFrames++;
  fpsAccTime += elapsed;
  if (fpsAccTime >= 600) {
    shownFps = Math.min(targetFps, Math.round((fpsFrames * 1000) / fpsAccTime));
    fpsFrames = 0;
    fpsAccTime = 0;
    updateHud();
  }
}

document.addEventListener('visibilitychange', () => {
  if (!document.hidden && !rafId) {
    lastTick = performance.now();
    lastUpdate = performance.now();
    rafId = requestAnimationFrame(render);
  }
});

window.addEventListener('resize', handleResize);
window.addEventListener('orientationchange', () => setTimeout(handleResize, 120));
if (screen.orientation && screen.orientation.addEventListener) {
  screen.orientation.addEventListener('change', handleResize);
}

handleResize();
updateHud();
rafId = requestAnimationFrame(render);