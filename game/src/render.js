// Starlight Salvage — everything the player sees: the nebula sky, the five
// worlds, the ship, the salvage, and the HUD with its mission log.

import { FIELD, FONT, HULL_MAX, PALETTE, PLANETS } from './config.js';
import { makeRandom } from './random.js';

// A soft radial glow, reused for planets, pickups and the engine flame.
function glowCircle(ctx, x, y, r, inner, outer) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, inner);
  g.addColorStop(1, outer);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function makeBackdrop(seed) {
  const rng = makeRandom(seed * 31 + 7);
  const off = document.createElement('canvas');
  off.width = FIELD.width;
  off.height = FIELD.height;
  const c = off.getContext('2d');
  const sky = c.createLinearGradient(0, 0, 0, FIELD.height);
  sky.addColorStop(0, PALETTE.spaceTop);
  sky.addColorStop(1, PALETTE.spaceBottom);
  c.fillStyle = sky;
  c.fillRect(0, 0, FIELD.width, FIELD.height);
  const blobs = [
    { x: 240, y: 180, r: 320, color: PALETTE.nebulaA },
    { x: 1050, y: 480, r: 360, color: PALETTE.nebulaB },
    { x: 700, y: 90, r: 260, color: PALETTE.nebulaC },
    { x: 120, y: 620, r: 240, color: PALETTE.nebulaB },
  ];
  for (const b of blobs) {
    const g = c.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
    g.addColorStop(0, b.color);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g;
    c.fillRect(b.x - b.r, b.y - b.r, b.r * 2, b.r * 2);
  }
  // A faint dust band across the map, so the sky is never flat black.
  c.save();
  c.translate(FIELD.width / 2, FIELD.height / 2);
  c.rotate(-0.35);
  for (let i = 0; i < 260; i++) {
    c.fillStyle = `rgba(180, 200, 255, ${rng.range(0.02, 0.08)})`;
    c.beginPath();
    c.arc(rng.range(-640, 640), rng.range(-46, 46), rng.range(0.6, 2.2), 0, Math.PI * 2);
    c.fill();
  }
  c.restore();
  return off;
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  let backdrop = null;
  let backdropSeed = -1;

  function fit() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = FIELD.width * dpr;
    canvas.height = FIELD.height * dpr;
    const scale = Math.min(
      window.innerWidth / FIELD.width,
      window.innerHeight / FIELD.height,
    );
    canvas.style.width = `${Math.floor(FIELD.width * scale)}px`;
    canvas.style.height = `${Math.floor(FIELD.height * scale)}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  fit();
  window.addEventListener('resize', fit);

  function drawPanel(x, y, w, h) {
    ctx.fillStyle = PALETTE.panel;
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 8);
    ctx.fill();
    ctx.stroke();
  }

  function drawPlanet(p, now) {
    // Glow, then the sphere with a lit cap and a dark limb.
    glowCircle(ctx, p.x, p.y, p.r * 1.9, p.color + '22', 'rgba(0,0,0,0)');
    const g = ctx.createRadialGradient(
      p.x - p.r * 0.35, p.y - p.r * 0.4, p.r * 0.1,
      p.x, p.y, p.r,
    );
    g.addColorStop(0, p.color);
    g.addColorStop(0.7, p.dark);
    g.addColorStop(1, '#0a0e1e');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
    // Surface bands, drifting slowly.
    ctx.save();
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.clip();
    ctx.strokeStyle = 'rgba(255,255,255,0.14)';
    ctx.lineWidth = 5;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.arc(p.x, p.y + i * p.r * 0.45 + Math.sin(now * 0.3 + p.ring) * 4, p.r * 0.85, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    }
    ctx.restore();
    if (p.name === 'Brume') {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(-0.4);
      ctx.strokeStyle = 'rgba(220, 200, 255, 0.5)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.r * 1.5, p.r * 0.34, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    // Name and kind under the world — unless the mission log panel
    // (bottom left) would cover them, then they go above it.
    const labelAbove = p.y + p.r + 37 > FIELD.height - 120 && p.x < 444;
    const nameY = labelAbove ? p.y - p.r - 34 : p.y + p.r + 20;
    const kindY = labelAbove ? p.y - p.r - 17 : p.y + p.r + 37;
    ctx.fillStyle = PALETTE.text;
    ctx.font = `600 14px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(p.name, p.x, nameY);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `12px ${FONT}`;
    ctx.fillText(p.surveyed ? 'SURVEYED ✓' : p.kind, p.x, kindY);
    // Survey progress ring while the lock holds.
    if (!p.surveyed && p.survey > 0) {
      ctx.strokeStyle = PALETTE.accent;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r + 10, -Math.PI / 2, -Math.PI / 2 + p.survey * Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = PALETTE.accent;
      ctx.font = `600 12px ${FONT}`;
      ctx.fillText('SURVEYING…', p.x, labelAbove ? p.y - p.r - 51 : p.y - p.r - 16);
    }
  }

  function drawShip(ship, now) {
    ctx.save();
    ctx.translate(ship.x, ship.y);
    if (ship.invuln > 0 && Math.floor(now * 12) % 2 === 0) {
      ctx.strokeStyle = 'rgba(110, 231, 255, 0.6)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 24, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.rotate(ship.angle);
    if (ship.thrusting) {
      const flick = 14 + Math.sin(now * 40) * 5;
      glowCircle(ctx, -16, 0, 16, 'rgba(255, 180, 80, 0.85)', 'rgba(255, 120, 40, 0)');
      ctx.fillStyle = '#ffb454';
      ctx.beginPath();
      ctx.moveTo(-12, -6);
      ctx.lineTo(-12 - flick, 0);
      ctx.lineTo(-12, 6);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = '#dfe9ff';
    ctx.strokeStyle = '#5a6b8c';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(18, 0);
    ctx.lineTo(-12, -10);
    ctx.lineTo(-7, 0);
    ctx.lineTo(-12, 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = PALETTE.accent;
    ctx.beginPath();
    ctx.arc(6, 0, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawHud(world) {
    drawPanel(14, 14, 250, 96);
    ctx.textAlign = 'left';
    ctx.fillStyle = PALETTE.accent;
    ctx.font = `700 15px ${FONT}`;
    ctx.fillText(`◆ CRYSTALS  ${world.crystals}`, 28, 38);
    ctx.fillStyle = '#c9a6ff';
    ctx.fillText(`⬢ DATA  ${world.data}`, 28, 62);
    // Fuel bar.
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `700 12px ${FONT}`;
    ctx.fillText('FUEL', 28, 88);
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.beginPath();
    ctx.roundRect(72, 78, 150, 12, 6);
    ctx.fill();
    ctx.fillStyle = world.fuel < 25 ? PALETTE.danger : '#8dff6e';
    ctx.beginPath();
    ctx.roundRect(72, 78, Math.max(150 * (world.fuel / 100), 0), 12, 6);
    ctx.fill();
    // Hull hearts.
    ctx.fillStyle = PALETTE.danger;
    ctx.font = '16px sans-serif';
    for (let i = 0; i < HULL_MAX; i++) {
      ctx.fillText(i < world.hull ? '♥' : '♡', 232 - i * 22, 40);
    }
    // Worlds surveyed, top right.
    drawPanel(FIELD.width - 214, 14, 200, 54);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `700 15px ${FONT}`;
    ctx.textAlign = 'right';
    ctx.fillText(`WORLDS  ${world.surveyedCount} / ${PLANETS.length}`, FIELD.width - 28, 38);
    ctx.textAlign = 'left';
    for (let i = 0; i < PLANETS.length; i++) {
      const p = world.planets[i];
      ctx.fillStyle = p.surveyed ? p.color : 'rgba(255,255,255,0.18)';
      ctx.beginPath();
      ctx.arc(FIELD.width - 188 + i * 34, 52, 7, 0, Math.PI * 2);
      ctx.fill();
    }
    // Mission log, bottom left.
    if (world.log.length > 0) {
      const lines = world.log.slice(-4);
      const h = 30 + lines.length * 19;
      drawPanel(14, FIELD.height - 14 - h, 430, h);
      ctx.fillStyle = PALETTE.muted;
      ctx.font = `700 11px ${FONT}`;
      ctx.fillText('MISSION LOG', 28, FIELD.height - h + 4);
      ctx.fillStyle = PALETTE.text;
      ctx.font = `13px ${FONT}`;
      lines.forEach((line, i) => {
        ctx.fillText(line, 28, FIELD.height - h + 26 + i * 19);
      });
    }
    // Controls hint, bottom right.
    ctx.fillStyle = 'rgba(154, 167, 196, 0.75)';
    ctx.font = `12px ${FONT}`;
    ctx.textAlign = 'right';
    ctx.fillText('WASD / arrows — fly · hold still near a planet to survey · P pause · M mute', FIELD.width - 16, FIELD.height - 18);
    // Flash message.
    if (world.flashTime > 0) {
      ctx.globalAlpha = Math.min(1, world.flashTime);
      ctx.fillStyle = PALETTE.gold;
      ctx.font = `700 30px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText(world.flash, FIELD.width / 2, 120);
      ctx.globalAlpha = 1;
    }
  }

  function drawCenter(title, lines, accent, dy) {
    const y0 = dy || 0;
    ctx.fillStyle = 'rgba(3, 5, 14, 0.62)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.textAlign = 'center';
    ctx.fillStyle = accent;
    ctx.font = `700 54px ${FONT}`;
    ctx.fillText(title, FIELD.width / 2, 250 + y0);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `17px ${FONT}`;
    lines.forEach((line, i) => {
      ctx.fillText(line, FIELD.width / 2, 300 + y0 + i * 30);
    });
  }

  return {
    draw(world, now) {
      if (backdropSeed !== world.seed) {
        backdrop = makeBackdrop(world.seed);
        backdropSeed = world.seed;
      }
      ctx.clearRect(0, 0, FIELD.width, FIELD.height);
      ctx.save();
      if (world.shake > 0) {
        ctx.translate((Math.random() - 0.5) * world.shake * 18, (Math.random() - 0.5) * world.shake * 18);
      }
      ctx.drawImage(backdrop, 0, 0);
      for (const s of world.stars) {
        ctx.globalAlpha = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(now * s.speed + s.twinkle));
        ctx.fillStyle = PALETTE.star;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      for (const p of world.planets) drawPlanet(p, now);
      for (const item of world.pickups) {
        if (item.taken) continue;
        const bob = Math.sin(now * 2 + item.phase) * 3;
        if (item.kind === 'crystal') {
          ctx.save();
          ctx.translate(item.x, item.y + bob);
          ctx.rotate(now * 1.2 + item.phase);
          glowCircle(ctx, 0, 0, 20, 'rgba(125, 249, 255, 0.35)', 'rgba(0,0,0,0)');
          ctx.fillStyle = PALETTE.crystal;
          ctx.beginPath();
          ctx.moveTo(0, -11);
          ctx.lineTo(7, 0);
          ctx.lineTo(0, 11);
          ctx.lineTo(-7, 0);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        } else {
          glowCircle(ctx, item.x, item.y + bob, 18, 'rgba(141, 255, 110, 0.35)', 'rgba(0,0,0,0)');
          ctx.fillStyle = PALETTE.fuel;
          ctx.beginPath();
          ctx.arc(item.x, item.y + bob, 9, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#0a2010';
          ctx.font = '700 11px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('F', item.x, item.y + bob + 4);
        }
      }
      for (const rock of world.asteroids) {
        ctx.save();
        ctx.translate(rock.x, rock.y);
        ctx.rotate(rock.rot);
        ctx.fillStyle = '#6b7280';
        ctx.strokeStyle = '#3f4450';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 0; i < rock.bumps.length; i++) {
          const a = (i / rock.bumps.length) * Math.PI * 2;
          const r = rock.r * rock.bumps[i];
          if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
          else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      for (const p of world.particles) {
        ctx.globalAlpha = Math.max(0, p.life / p.max);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (world.mode !== 'title') drawShip(world.ship, now);
      ctx.restore();

      if (world.mode === 'playing' || world.mode === 'won' || world.mode === 'lost') drawHud(world);
      if (world.mode === 'title') {
        drawCenter('STARLIGHT SALVAGE', [
          'Five uncharted worlds. One small ship. A hold full of crystals to bring home.',
          'Fly with WASD or the arrow keys. Hold still near a planet to survey it.',
          'Dodge the asteroids, grab the salvage, and mind your fuel.',
          '',
          'Press SPACE to launch',
        ], PALETTE.accent, -40);
        if (world.best > 0) {
          ctx.fillStyle = PALETTE.gold;
          ctx.font = `600 16px ${FONT}`;
          ctx.fillText(`Best score: ${world.best}`, FIELD.width / 2, 470);
        }
      } else if (world.mode === 'won') {
        drawCenter('MISSION COMPLETE', [
          world.endReason,
          `Crystals ${world.crystals}  ·  Data ${world.data}  ·  Hull bonus ${world.hull * 50}  ·  Fuel bonus ${Math.round(world.fuel)}`,
          `SCORE  ${world.score}      Best  ${world.best}`,
          '',
          'Press R to fly again',
        ], PALETTE.gold, -40);
      } else if (world.mode === 'lost') {
        drawCenter('MISSION LOST', [
          world.endReason,
          `Crystals ${world.crystals}  ·  Data ${world.data}  ·  Worlds surveyed ${world.surveyedCount} / ${PLANETS.length}`,
          `SCORE  ${world.score}      Best  ${world.best}`,
          '',
          'Press R to fly again',
        ], PALETTE.danger, -40);
      }
    },
  };
}
