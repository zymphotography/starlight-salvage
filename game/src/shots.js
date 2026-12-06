// Screenshot scenes. Each one puts the world in a fixed, lively state so the
// four screenshots show the game at its best: title, flight, a survey landing
// and the mission-complete screen. All of them run on the seeded world, so the
// same ?shot= and ?seed= always render the same frame.

import { startMission, stepWorld } from './world.js';

function fakeInput(up, right) {
  return { up, down: false, left: false, right, pressedStart: false };
}

export function applyShot(world, shot) {
  const idle = { up: false, down: false, left: false, right: false };
  if (shot === 'start') {
    world.mode = 'title';
    return;
  }
  startMission(world);
  if (shot === 'play') {
    // Fly for a while, grab a crystal or two, survey the first world.
    for (let i = 0; i < 60; i++) stepWorld(world, fakeInput(true, i > 20), 1 / 60);
    world.ship.x = 560;
    world.ship.y = 300;
    world.ship.vx = 90;
    world.ship.vy = -40;
    world.ship.angle = -0.5;
    world.ship.thrusting = true;
    world.planets[0].surveyed = true;
    world.planets[0].survey = 1;
    world.surveyedCount = 1;
    world.crystals = 50;
    world.data = 25;
    world.fuel = 88;
    world.log.push('Surveyed Thesan — ice world, +40 crystals, +25 data.');
    world.log.push('Salvaged a crystal cache, +10 crystals.');
    return;
  }
  if (shot === 'found') {
    // Parked on Kestrel's survey ring, the moment the survey lands.
    const kestrel = world.planets[2];
    world.ship.x = kestrel.x + kestrel.r + 40;
    world.ship.y = kestrel.y - 20;
    world.ship.vx = 0;
    world.ship.vy = 0;
    world.ship.angle = Math.PI;
    kestrel.survey = 1;
    kestrel.surveyed = true;
    world.surveyedCount = 3;
    world.planets[0].surveyed = true;
    world.planets[1].surveyed = true;
    world.crystals = 120;
    world.data = 75;
    world.fuel = 64;
    world.flash = 'Kestrel surveyed!';
    world.flashTime = 2;
    world.log.push('Surveyed Vireo — jungle world, +35 crystals, +30 data.');
    world.log.push('Surveyed Kestrel — desert world, +45 crystals, +20 data.');
    for (let i = 0; i < 24; i++) {
      world.particles.push({
        x: kestrel.x + (Math.random() - 0.5) * 120,
        y: kestrel.y + (Math.random() - 0.5) * 120,
        vx: (Math.random() - 0.5) * 60,
        vy: (Math.random() - 0.5) * 60,
        life: 0.9, max: 1.1, color: '#f2b25c', size: 2,
      });
    }
    return;
  }
  if (shot === 'end') {
    world.planets.forEach((p) => { p.surveyed = true; p.survey = 1; });
    world.surveyedCount = 5;
    world.crystals = 245;
    world.data = 150;
    world.fuel = 41;
    world.hull = 2;
    world.score = 245 + 150 * 2 + 100 + 41;
    world.best = world.score;
    world.mode = 'won';
    world.endReason = 'All five worlds surveyed. The map is yours.';
    world.log.push('Surveyed Halcyon — ocean world, +50 crystals, +35 data.');
    world.log.push('All five worlds surveyed. The map is yours.');
    return;
  }
  world.mode = 'title';
}
