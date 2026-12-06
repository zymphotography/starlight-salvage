// Starlight Salvage — the simulation. No drawing here, only state: the ship,
// the five planets, the asteroids, the salvage and the mission log.

import {
  ASTEROID_COUNT, CRYSTAL_COUNT, CRYSTAL_VALUE, FIELD, FUEL_CELL,
  FUEL_CELL_COUNT, FUEL_DRAIN, FUEL_MAX, FUEL_PER_PLANET, HULL_MAX,
  PLANETS, SHIP, SURVEY_MAX_SPEED, SURVEY_RANGE, SURVEY_SECONDS,
} from './config.js';
import { makeRandom } from './random.js';

export function makeWorld(seed) {
  const rng = makeRandom(seed);
  const stars = [];
  for (let i = 0; i < 220; i++) {
    stars.push({
      x: rng.range(0, FIELD.width),
      y: rng.range(0, FIELD.height),
      r: rng.range(0.5, 1.8),
      twinkle: rng.range(0, Math.PI * 2),
      speed: rng.range(0.4, 1.6),
    });
  }
  const planets = PLANETS.map((p) => ({
    ...p,
    x: p.x + rng.range(-18, 18),
    y: p.y + rng.range(-14, 14),
    surveyed: false,
    survey: 0,
    ring: rng.range(0, Math.PI * 2),
  }));
  const asteroids = [];
  for (let i = 0; i < ASTEROID_COUNT; i++) {
    const angle = rng.range(0, Math.PI * 2);
    const speed = rng.range(14, 42);
    asteroids.push({
      x: rng.range(60, FIELD.width - 60),
      y: rng.range(60, FIELD.height - 60),
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      r: rng.range(14, 30),
      rot: rng.range(0, Math.PI * 2),
      vr: rng.range(-0.5, 0.5),
      bumps: Array.from({ length: 7 }, () => rng.range(0.75, 1.15)),
    });
  }
  const pickups = [];
  const dropPickup = (kind) => {
    pickups.push({
      kind,
      x: rng.range(70, FIELD.width - 70),
      y: rng.range(70, FIELD.height - 70),
      phase: rng.range(0, Math.PI * 2),
      taken: false,
      respawn: 0,
    });
  };
  for (let i = 0; i < CRYSTAL_COUNT; i++) dropPickup('crystal');
  for (let i = 0; i < FUEL_CELL_COUNT; i++) dropPickup('fuel');

  return {
    seed,
    rng,
    mode: 'title', // title | playing | won | lost
    time: 0,
    fuel: FUEL_MAX,
    hull: HULL_MAX,
    crystals: 0,
    data: 0,
    surveyedCount: 0,
    score: 0,
    best: 0,
    ship: {
      x: FIELD.width / 2, y: FIELD.height - 90,
      vx: 0, vy: 0, angle: -Math.PI / 2,
      thrusting: false, invuln: 0,
    },
    planets,
    asteroids,
    pickups,
    dropPickup,
    stars,
    log: [],
    particles: [],
    flash: '',
    flashTime: 0,
    shake: 0,
    endReason: '',
  };
}

export function addLog(world, text) {
  world.log.push(text);
  if (world.log.length > 5) world.log.shift();
}

export function startMission(world) {
  world.mode = 'playing';
  world.time = 0;
  world.fuel = FUEL_MAX;
  world.hull = HULL_MAX;
  world.crystals = 0;
  world.data = 0;
  world.surveyedCount = 0;
  world.score = 0;
  world.flash = '';
  world.flashTime = 0;
  world.shake = 0;
  world.ship.x = FIELD.width / 2;
  world.ship.y = FIELD.height - 90;
  world.ship.vx = 0;
  world.ship.vy = 0;
  world.ship.angle = -Math.PI / 2;
  world.ship.invuln = 0;
  world.planets.forEach((p) => { p.surveyed = false; p.survey = 0; });
  world.pickups.forEach((p) => { p.taken = false; });
  world.log = [];
  world.particles = [];
  addLog(world, 'Mission start — survey all 5 planets.');
  addLog(world, 'Hold still near a planet to survey it.');
}

function burst(world, x, y, color, count, speed) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = speed * (0.3 + Math.random() * 0.7);
    world.particles.push({
      x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v,
      life: 0.6 + Math.random() * 0.5, max: 1.1, color, size: 1.5 + Math.random() * 2.5,
    });
  }
}

function finish(world, won, reason) {
  world.mode = won ? 'won' : 'lost';
  world.endReason = reason;
  const hullBonus = world.hull * 50;
  const fuelBonus = Math.round(world.fuel);
  world.score = world.crystals + world.data * 2 + (won ? hullBonus + fuelBonus : 0);
  if (world.score > world.best) world.best = world.score;
  burst(world, world.ship.x, world.ship.y, won ? '#7df9ff' : '#ff6b5e', won ? 60 : 40, 180);
}

function surveyPlanet(world, planet, dt) {
  const ship = world.ship;
  const dx = planet.x - ship.x;
  const dy = planet.y - ship.y;
  const dist = Math.hypot(dx, dy);
  const speed = Math.hypot(ship.vx, ship.vy);
  if (planet.surveyed) return;
  if (dist < planet.r + SURVEY_RANGE && speed < SURVEY_MAX_SPEED) {
    planet.survey += dt / SURVEY_SECONDS;
    if (planet.survey >= 1) {
      planet.surveyed = true;
      planet.survey = 1;
      world.surveyedCount += 1;
      world.crystals += planet.crystals;
      world.data += planet.data;
      world.fuel = Math.min(FUEL_MAX, world.fuel + FUEL_PER_PLANET);
      addLog(world, `Surveyed ${planet.name} — ${planet.kind}, +${planet.crystals} crystals, +${planet.data} data.`);
      world.flash = `${planet.name} surveyed!`;
      world.flashTime = 2;
      burst(world, planet.x, planet.y, planet.color, 36, 150);
      if (world.surveyedCount === PLANETS.length) {
        finish(world, true, 'All five worlds surveyed. The map is yours.');
      }
    }
  } else if (planet.survey > 0) {
    planet.survey = Math.max(0, planet.survey - dt * 0.8);
  }
}

function collideAsteroids(world, dt) {
  if (world.mode !== 'playing') return;
  const ship = world.ship;
  if (ship.invuln > 0) return;
  for (const rock of world.asteroids) {
    const dx = ship.x - rock.x;
    const dy = ship.y - rock.y;
    const dist = Math.hypot(dx, dy);
    if (dist < rock.r + SHIP.radius - 2) {
      world.hull -= 1;
      ship.invuln = SHIP.invulnSeconds;
      const push = 260 / Math.max(dist, 1);
      ship.vx += dx * push;
      ship.vy += dy * push;
      world.shake = 0.5;
      addLog(world, `Hull hit by an asteroid! Hull ${Math.max(world.hull, 0)}/${HULL_MAX}.`);
      burst(world, ship.x, ship.y, '#ff6b5e', 22, 160);
      if (world.hull <= 0) finish(world, false, 'Hull breached. The salvage run ends here.');
      return;
    }
  }
}

function collectPickups(world, dt) {
  const ship = world.ship;
  for (const item of world.pickups) {
    if (item.taken) {
      // A fresh cache drifts in elsewhere, so the map never runs dry.
      item.respawn -= dt;
      if (item.respawn <= 0) {
        item.x = world.rng.range(70, FIELD.width - 70);
        item.y = world.rng.range(70, FIELD.height - 70);
        item.taken = false;
      }
      continue;
    }
    const dist = Math.hypot(ship.x - item.x, ship.y - item.y);
    if (dist < SHIP.radius + 16) {
      item.taken = true;
      item.respawn = 6;
      if (item.kind === 'crystal') {
        world.crystals += CRYSTAL_VALUE;
        addLog(world, `Salvaged a crystal cache, +${CRYSTAL_VALUE} crystals.`);
        burst(world, item.x, item.y, '#7df9ff', 12, 90);
      } else {
        world.fuel = Math.min(FUEL_MAX, world.fuel + FUEL_CELL);
        addLog(world, `Fuel cell recovered, +${FUEL_CELL} fuel.`);
        burst(world, item.x, item.y, '#8dff6e', 12, 90);
      }
    }
  }
}

export function stepWorld(world, input, dt) {
  if (world.mode !== 'playing') return;
  world.time += dt;
  world.fuel = Math.max(0, world.fuel - FUEL_DRAIN * dt);
  if (world.fuel <= 0) {
    finish(world, false, 'Out of fuel, adrift between the stars.');
    return;
  }
  const ship = world.ship;
  const ax = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  const ay = (input.down ? 1 : 0) - (input.up ? 1 : 0);
  ship.thrusting = ax !== 0 || ay !== 0;
  if (ship.thrusting) {
    const len = Math.hypot(ax, ay) || 1;
    ship.vx += (ax / len) * SHIP.thrust * dt;
    ship.vy += (ay / len) * SHIP.thrust * dt;
    ship.angle = Math.atan2(ay, ax);
  }
  const drag = Math.exp(-SHIP.drag * dt);
  ship.vx *= drag;
  ship.vy *= drag;
  const speed = Math.hypot(ship.vx, ship.vy);
  if (speed > SHIP.maxSpeed) {
    ship.vx = (ship.vx / speed) * SHIP.maxSpeed;
    ship.vy = (ship.vy / speed) * SHIP.maxSpeed;
  }
  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;
  // Soft walls: the ship bounces off the map's edge.
  if (ship.x < SHIP.radius) { ship.x = SHIP.radius; ship.vx = Math.abs(ship.vx) * 0.5; }
  if (ship.x > FIELD.width - SHIP.radius) { ship.x = FIELD.width - SHIP.radius; ship.vx = -Math.abs(ship.vx) * 0.5; }
  if (ship.y < SHIP.radius) { ship.y = SHIP.radius; ship.vy = Math.abs(ship.vy) * 0.5; }
  if (ship.y > FIELD.height - SHIP.radius) { ship.y = FIELD.height - SHIP.radius; ship.vy = -Math.abs(ship.vy) * 0.5; }
  if (ship.invuln > 0) ship.invuln -= dt;
  if (world.flashTime > 0) world.flashTime -= dt;
  if (world.shake > 0) world.shake = Math.max(0, world.shake - dt);

  for (const rock of world.asteroids) {
    rock.x += rock.vx * dt;
    rock.y += rock.vy * dt;
    rock.rot += rock.vr * dt;
    if (rock.x < -40) rock.x = FIELD.width + 40;
    if (rock.x > FIELD.width + 40) rock.x = -40;
    if (rock.y < -40) rock.y = FIELD.height + 40;
    if (rock.y > FIELD.height + 40) rock.y = -40;
  }
  for (let i = world.particles.length - 1; i >= 0; i--) {
    const p = world.particles[i];
    p.life -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.life <= 0) world.particles.splice(i, 1);
  }
  for (const planet of world.planets) surveyPlanet(world, planet, dt);
  collideAsteroids(world, dt);
  if (world.mode === 'playing') collectPickups(world, dt);
}
