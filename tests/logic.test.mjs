import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { WORLD, TOTAL_CRYSTALS, createGame, step, overlaps } = require("../game.js");

const idle = { left: false, right: false, jump: false };

function run(state, input, seconds) {
  const dt = 1 / 60;
  for (let t = 0; t < seconds; t += dt) step(state, input, dt);
  return state;
}

test("new game starts playing with 12 crystals and 3 lives", () => {
  const s = createGame();
  assert.equal(s.status, "playing");
  assert.equal(s.crystals.length, TOTAL_CRYSTALS);
  assert.equal(s.lives, 3);
  assert.equal(s.score, 0);
});

test("player walks right and stays inside the world", () => {
  const s = createGame();
  const x0 = s.player.x;
  run(s, { ...idle, right: true }, 0.5);
  assert.ok(s.player.x > x0);
  run(s, { ...idle, right: true }, 10);
  assert.ok(s.player.x <= WORLD.width - s.player.w);
});

test("jump leaves the ground and lands back", () => {
  const s = createGame();
  s.player.x = 310; // trecho aberto do chão, sem plataforma por cima
  const y0 = s.player.y;
  step(s, { ...idle, jump: true }, 1 / 60);
  run(s, idle, 0.25);
  assert.ok(s.player.y < y0, "should be airborne");
  run(s, idle, 1.5);
  assert.equal(s.player.onGround, true);
  assert.ok(Math.abs(s.player.y - y0) < 1);
});

test("touching a crystal collects it and scores 100", () => {
  const s = createGame();
  const c = s.crystals[10]; // cristal no chão
  s.player.x = c.x;
  s.player.y = c.y;
  step(s, idle, 1 / 60);
  assert.equal(c.taken, true);
  assert.equal(s.score, 100);
});

test("collecting every crystal wins with a lives bonus", () => {
  const s = createGame();
  for (const c of s.crystals.slice(0, -1)) c.taken = true;
  const last = s.crystals[s.crystals.length - 1];
  s.player.x = last.x;
  s.player.y = last.y;
  step(s, idle, 1 / 60);
  assert.equal(s.status, "won");
  assert.equal(s.score, 100 + 3 * 250);
});

test("touching a slime costs a life and grants brief invulnerability", () => {
  const s = createGame();
  const slime = s.slimes[0];
  s.player.x = slime.x;
  s.player.y = slime.y;
  step(s, idle, 1 / 60);
  assert.equal(s.lives, 2);
  assert.ok(s.invulnerableFor > 0);
  // contato imediato de novo não tira outra vida
  s.player.x = slime.x;
  s.player.y = slime.y;
  step(s, idle, 1 / 60);
  assert.equal(s.lives, 2);
});

test("losing the last life ends the game", () => {
  const s = createGame();
  s.lives = 1;
  const slime = s.slimes[0];
  s.player.x = slime.x;
  s.player.y = slime.y;
  step(s, idle, 1 / 60);
  assert.equal(s.status, "lost");
  const frozen = s.player.x;
  run(s, { ...idle, right: true }, 1);
  assert.equal(s.player.x, frozen);
});

test("slimes patrol inside their bounds", () => {
  const s = createGame();
  s.player.x = 0;
  s.player.y = 0; // longe das gosmas
  s.invulnerableFor = 999;
  run(s, idle, 20);
  for (const slime of s.slimes) {
    assert.ok(slime.x >= slime.minX && slime.x <= slime.maxX);
  }
});

test("overlaps detects intersecting boxes only", () => {
  assert.equal(overlaps({ x: 0, y: 0, w: 10, h: 10 }, { x: 5, y: 5, w: 10, h: 10 }), true);
  assert.equal(overlaps({ x: 0, y: 0, w: 10, h: 10 }, { x: 10, y: 0, w: 10, h: 10 }), false);
});
