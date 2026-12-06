// Starlight Salvage — the loop: fixed-step simulation, pause, a tiny synth for
// pickup/survey/hit sounds, and the ?shot= scenes for screenshots.

import { BEST_KEY } from './config.js';
import { consumePresses, makeInput } from './input.js';
import { createRenderer } from './render.js';
import { applyShot } from './shots.js';
import { makeWorld, startMission, stepWorld } from './world.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 7);
const shot = params.get('shot') || '';

const canvas = document.getElementById('game');
const statusEl = document.getElementById('status');
const world = makeWorld(seed);
world.best = Number(localStorage.getItem(BEST_KEY) || 0);
// A handle for automated playtests; harmless in normal play.
window.__salvage = { world, input: null };
const renderer = createRenderer(canvas);
const input = makeInput();
window.__salvage.input = input;

// A pocket synth: short blips, no audio files, nothing fetched.
let audio = null;
let muted = false;
function beep(freq, seconds, type, gain) {
  if (muted || !audio) return;
  try {
    const osc = audio.createOscillator();
    const amp = audio.createGain();
    osc.type = type || 'sine';
    osc.frequency.value = freq;
    amp.gain.setValueAtTime(gain || 0.08, audio.currentTime);
    amp.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + seconds);
    osc.connect(amp);
    amp.connect(audio.destination);
    osc.start();
    osc.stop(audio.currentTime + seconds);
  } catch { /* sound is a garnish; a silent game still plays */ }
}
function ensureAudio() {
  if (!audio) {
    try { audio = new (window.AudioContext || window.webkitAudioContext)(); } catch { /* no audio */ }
  }
  if (audio && audio.state === 'suspended') audio.resume();
}

// The log drives the sounds: a new line means something happened.
let seenLog = 0;
let seenHull = 3;
let seenWon = false;
function playCues() {
  if (world.log.length > seenLog) {
    const line = world.log[world.log.length - 1];
    if (line.includes('Surveyed')) { beep(660, 0.25, 'sine', 0.09); setTimeout(() => beep(880, 0.3, 'sine', 0.09), 90); }
    else if (line.includes('crystal') || line.includes('Fuel cell')) beep(520, 0.12, 'triangle', 0.07);
    else if (line.includes('Hull hit')) beep(140, 0.3, 'sawtooth', 0.1);
    seenLog = world.log.length;
  }
  if (world.hull < seenHull) { beep(110, 0.35, 'sawtooth', 0.1); seenHull = world.hull; }
  if (world.mode === 'won' && !seenWon) {
    seenWon = true;
    beep(523, 0.2, 'sine', 0.09);
    setTimeout(() => beep(659, 0.2, 'sine', 0.09), 120);
    setTimeout(() => beep(784, 0.35, 'sine', 0.1), 240);
  }
}

let paused = false;
let last = performance.now();
let acc = 0;
const STEP = 1 / 60;

if (shot) {
  // Screenshot mode: pose the scene, draw one frame, stop. No input, no audio.
  applyShot(world, shot);
  renderer.draw(world, 1.5);
  document.title = `Starlight Salvage — ${shot}`;
} else {
  const announce = (text) => { if (statusEl) statusEl.textContent = text; };
  announce('Starlight Salvage. Press Space to launch.');
  const frame = (now) => {
    requestAnimationFrame(frame);
    const presses = consumePresses(input);
    if (presses.mute) muted = !muted;
    if (presses.start) {
      ensureAudio();
      if (world.mode === 'title' || world.mode === 'won' || world.mode === 'lost') {
        startMission(world);
        seenLog = world.log.length;
        seenHull = world.hull;
        seenWon = false;
        announce('Mission started. Survey all five planets.');
      }
    }
    if (presses.pause && world.mode === 'playing') {
      paused = !paused;
      announce(paused ? 'Paused.' : 'Flying.');
    }
    let dt = Math.min((now - last) / 1000, 0.1);
    last = now;
    if (!paused && world.mode === 'playing') {
      acc += dt;
      while (acc >= STEP) {
        stepWorld(world, input, STEP);
        acc -= STEP;
      }
      playCues();
      if (world.mode === 'won' || world.mode === 'lost') {
        localStorage.setItem(BEST_KEY, String(world.best));
        announce(world.mode === 'won' ? `Mission complete. Score ${world.score}.` : 'Mission lost.');
      }
    }
    renderer.draw(world, now / 1000);
  };
  canvas.addEventListener('pointerdown', () => {
    ensureAudio();
    if (world.mode === 'title' || world.mode === 'won' || world.mode === 'lost') {
      startMission(world);
      seenLog = world.log.length;
      seenHull = world.hull;
      seenWon = false;
    }
  });
  requestAnimationFrame(frame);
}
