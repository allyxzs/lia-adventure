import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";

const root = new URL("../", import.meta.url);
const read = (file) => readFileSync(new URL(file, root), "utf8");

test("entry files exist", () => {
  for (const file of ["index.html", "styles.css", "game.js", "README.md", "LICENSE", "assets/screenshot.svg"]) {
    assert.ok(existsSync(new URL(file, root)), `${file} should exist`);
  }
});

test("index.html wires canvas, stylesheet and script in pt-BR", () => {
  const html = read("index.html");
  assert.match(html, /lang="pt-BR"/);
  assert.match(html, /<canvas id="game"/);
  assert.match(html, /styles\.css/);
  assert.match(html, /game\.js/);
  assert.match(html, /data-input="jump"/);
});

test("game.js parses as valid JavaScript", () => {
  execFileSync(process.execPath, ["--check", new URL("game.js", root).pathname]);
});

test("README documents how to play and the original sprites", () => {
  const readme = read("README.md");
  assert.match(readme, /Lia Adventure/);
  assert.match(readme, /originais/);
  assert.match(readme, /MIT/);
});
