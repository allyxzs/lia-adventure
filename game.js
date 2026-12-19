"use strict";
/*
 * Lia Adventure — jogo pixel original.
 * A personagem, os sprites (desenhados por grades de texto abaixo) e o
 * código foram criados para este repositório. Nenhum sprite de terceiros.
 *
 * A lógica pura (createGame/step) é separada da renderização para poder
 * ser testada em Node sem navegador.
 */

const WORLD = { width: 480, height: 320, groundY: 272 };
const GRAVITY = 1400;
const MOVE_SPEED = 150;
const JUMP_SPEED = 520;
const TOTAL_CRYSTALS = 12;
const START_LIVES = 3;

// Sprites originais em grade de texto. "." é transparente.
const SPRITES = {
  lia: [
    "....hhhh....",
    "..hhhhhhhh..",
    ".hhsssssshh.",
    ".hssssssssh.",
    "..ses sses..".replace(" ", "s"),
    "..ssssssss..",
    "...smmmm s..".replace(/ /g, "s"),
    "..tttttttt..",
    ".stttttttts.",
    ".sttwwwwtts.",
    "..tttttttt..",
    "...bb..bb...",
    "..bbb..bbb..",
  ],
  crystal: [
    "...cc...",
    "..cCCc..",
    ".cCCCCc.",
    "cCCwwCCc",
    ".cCCCCc.",
    "..cCCc..",
    "...cc...",
  ],
  slime: [
    "...gggg...",
    ".gggggggg.",
    "ggwggggwgg",
    "gggggggggg",
    "ggmmmmmmgg",
    ".gggggggg.",
  ],
};

const PALETTE = {
  h: "#5b3a8e", // cabelo
  s: "#f2c09a", // pele
  e: "#26221f", // olhos
  m: "#b04a5a", // boca / detalhe
  t: "#2e9e8b", // túnica
  w: "#ffffff",
  b: "#6b4a2f", // botas
  c: "#57c7e3",
  C: "#2f8fb3",
  g: "#7ec850",
};

function platforms() {
  return [
    { x: 0, y: WORLD.groundY, w: WORLD.width, h: WORLD.height - WORLD.groundY },
    { x: 40, y: 216, w: 96, h: 12 },
    { x: 196, y: 176, w: 96, h: 12 },
    { x: 344, y: 216, w: 96, h: 12 },
    { x: 132, y: 120, w: 80, h: 12 },
    { x: 292, y: 96, w: 80, h: 12 },
  ];
}

function crystalSpots() {
  return [
    [70, 188], [110, 188], [226, 148], [262, 148], [374, 188], [414, 188],
    [162, 92], [192, 92], [322, 68], [352, 68], [36, 244], [436, 244],
  ].map(([x, y], i) => ({ id: i, x, y, w: 16, h: 14, taken: false }));
}

function createGame() {
  return {
    status: "playing", // playing | won | lost
    time: 0,
    score: 0,
    lives: START_LIVES,
    invulnerableFor: 0,
    player: { x: 24, y: WORLD.groundY - 26, w: 24, h: 26, vx: 0, vy: 0, onGround: true, facing: 1 },
    platforms: platforms(),
    crystals: crystalSpots(),
    slimes: [
      { x: 220, y: WORLD.groundY - 12, w: 20, h: 12, minX: 190, maxX: 290, speed: 42, dir: 1 },
      { x: 60, y: 204, w: 20, h: 12, minX: 44, maxX: 112, speed: 30, dir: 1 },
      { x: 380, y: WORLD.groundY - 12, w: 20, h: 12, minX: 350, maxX: 440, speed: 54, dir: -1 },
    ],
    events: [],
  };
}

function overlaps(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function step(state, input, dt) {
  if (state.status !== "playing") return state;
  state.events = [];
  state.time += dt;
  if (state.invulnerableFor > 0) state.invulnerableFor -= dt;

  const p = state.player;
  p.vx = 0;
  if (input.left) { p.vx = -MOVE_SPEED; p.facing = -1; }
  if (input.right) { p.vx = MOVE_SPEED; p.facing = 1; }
  if (input.jump && p.onGround) {
    p.vy = -JUMP_SPEED;
    p.onGround = false;
    state.events.push("jump");
  }

  p.vy += GRAVITY * dt;
  p.x += p.vx * dt;
  p.y += p.vy * dt;
  p.x = Math.max(0, Math.min(WORLD.width - p.w, p.x));

  const wasFalling = p.vy >= 0;
  p.onGround = false;
  for (const plat of state.platforms) {
    if (!overlaps(p, plat)) continue;
    if (wasFalling && p.y + p.h - plat.y <= 18) {
      p.y = plat.y - p.h;
      p.vy = 0;
      p.onGround = true;
    }
  }
  if (p.y > WORLD.height) { // rede de segurança, não deve acontecer
    p.y = WORLD.groundY - p.h;
    p.vy = 0;
    p.onGround = true;
  }

  for (const slime of state.slimes) {
    slime.x += slime.dir * slime.speed * dt;
    if (slime.x < slime.minX) { slime.x = slime.minX; slime.dir = 1; }
    if (slime.x > slime.maxX) { slime.x = slime.maxX; slime.dir = -1; }
    if (state.invulnerableFor <= 0 && overlaps(p, slime)) {
      state.lives -= 1;
      state.invulnerableFor = 1.2;
      p.vy = -320;
      state.events.push("hurt");
      if (state.lives <= 0) {
        state.status = "lost";
        state.events.push("lost");
        return state;
      }
    }
  }

  for (const crystal of state.crystals) {
    if (!crystal.taken && overlaps(p, crystal)) {
      crystal.taken = true;
      state.score += 100;
      state.events.push("crystal");
    }
  }
  if (state.crystals.every((c) => c.taken)) {
    state.status = "won";
    state.score += state.lives * 250;
    state.events.push("won");
  }
  return state;
}

const api = { WORLD, TOTAL_CRYSTALS, START_LIVES, SPRITES, PALETTE, createGame, step, overlaps };
if (typeof module !== "undefined" && module.exports) module.exports = api;

/* ---------------- Renderização e entrada (só no navegador) ---------------- */
if (typeof document !== "undefined") {
  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  const hud = {
    score: document.getElementById("score"),
    lives: document.getElementById("lives"),
    crystals: document.getElementById("crystals"),
    message: document.getElementById("message"),
    best: document.getElementById("best"),
  };
  let state = createGame();
  let paused = false;
  const input = { left: false, right: false, jump: false };
  let audio = null;

  function beep(freq, dur = 0.09) {
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.frequency.value = freq;
      osc.type = "square";
      gain.gain.setValueAtTime(0.04, audio.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + dur);
      osc.connect(gain).connect(audio.destination);
      osc.start();
      osc.stop(audio.currentTime + dur);
    } catch (_) { /* som é opcional */ }
  }

  function drawSprite(grid, x, y, scale = 2, flip = false) {
    for (let row = 0; row < grid.length; row++) {
      for (let col = 0; col < grid[row].length; col++) {
        const ch = grid[row][flip ? grid[row].length - 1 - col : col];
        if (ch === "." || !PALETTE[ch]) continue;
        ctx.fillStyle = PALETTE[ch];
        ctx.fillRect(Math.round(x + col * scale), Math.round(y + row * scale), scale, scale);
      }
    }
  }

  function draw() {
    const sky = ctx.createLinearGradient(0, 0, 0, WORLD.height);
    sky.addColorStop(0, "#2b2350");
    sky.addColorStop(0.65, "#7a4a7e");
    sky.addColorStop(1, "#e08a5a");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, WORLD.width, WORLD.height);
    // estrelas e lua
    ctx.fillStyle = "#ffe9a8";
    for (let i = 0; i < 40; i++) {
      const sx = (i * 67) % WORLD.width;
      const sy = (i * 37) % 150;
      ctx.fillRect(sx, sy, 2, 2);
    }
    ctx.beginPath();
    ctx.arc(430, 44, 18, 0, Math.PI * 2);
    ctx.fillStyle = "#f7e7b4";
    ctx.fill();
    // colinas
    ctx.fillStyle = "#3d5a45";
    ctx.beginPath();
    ctx.ellipse(90, 300, 180, 70, 0, Math.PI, 0);
    ctx.ellipse(390, 306, 200, 80, 0, Math.PI, 0);
    ctx.fill();
    // plataformas
    for (const plat of state.platforms) {
      ctx.fillStyle = "#5a4632";
      ctx.fillRect(plat.x, plat.y, plat.w, plat.h);
      ctx.fillStyle = "#69a85f";
      ctx.fillRect(plat.x, plat.y, plat.w, 5);
    }
    const bob = Math.sin(state.time * 4) * 2;
    for (const c of state.crystals) {
      if (!c.taken) drawSprite(SPRITES.crystal, c.x, c.y + bob, 2);
    }
    for (const s of state.slimes) drawSprite(SPRITES.slime, s.x, s.y, 2, s.dir < 0);
    const blink = state.invulnerableFor > 0 && Math.floor(state.time * 12) % 2 === 0;
    if (!blink) drawSprite(SPRITES.lia, state.player.x, state.player.y, 2, state.player.facing < 0);

    const taken = state.crystals.filter((c) => c.taken).length;
    hud.score.textContent = String(state.score);
    hud.lives.textContent = "♥".repeat(Math.max(0, state.lives));
    hud.crystals.textContent = `${taken}/${TOTAL_CRYSTALS}`;
    const best = Number(localStorage.getItem("lia-adventure-best") || 0);
    hud.best.textContent = String(Math.max(best, state.score));
    if (state.status === "won") {
      hud.message.textContent = `Você coletou todos os cristais! Pontos: ${state.score}. Aperte R para jogar de novo.`;
      if (state.score > best) localStorage.setItem("lia-adventure-best", String(state.score));
    } else if (state.status === "lost") {
      hud.message.textContent = "As gosmas venceram desta vez. Aperte R para tentar de novo.";
    } else if (paused) {
      hud.message.textContent = "Pausado. Aperte P para continuar.";
    } else {
      hud.message.textContent = "Setas ou A/D para andar, espaço/W/↑ para pular. Colete os 12 cristais e desvie das gosmas!";
    }
  }

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.033, (now - last) / 1000);
    last = now;
    if (!paused) {
      step(state, input, dt);
      for (const ev of state.events) {
        if (ev === "crystal") beep(880);
        if (ev === "jump") beep(440, 0.06);
        if (ev === "hurt") beep(160, 0.16);
        if (ev === "won") { beep(660); setTimeout(() => beep(990), 120); }
        if (ev === "lost") beep(110, 0.3);
      }
    }
    draw();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  const keys = { ArrowLeft: "left", KeyA: "left", ArrowRight: "right", KeyD: "right", ArrowUp: "jump", KeyW: "jump", Space: "jump" };
  window.addEventListener("keydown", (e) => {
    if (keys[e.code]) { input[keys[e.code]] = true; e.preventDefault(); }
    if (e.code === "KeyP") paused = !paused;
    if (e.code === "KeyR") { state = createGame(); paused = false; }
  });
  window.addEventListener("keyup", (e) => {
    if (keys[e.code]) input[keys[e.code]] = false;
  });
  for (const btn of document.querySelectorAll("[data-input]")) {
    const name = btn.dataset.input;
    const on = (e) => { e.preventDefault(); input[name] = true; };
    const off = (e) => { e.preventDefault(); input[name] = false; };
    btn.addEventListener("pointerdown", on);
    btn.addEventListener("pointerup", off);
    btn.addEventListener("pointerleave", off);
    btn.addEventListener("pointercancel", off);
  }
  document.getElementById("restart").addEventListener("click", () => {
    state = createGame();
    paused = false;
  });
}
