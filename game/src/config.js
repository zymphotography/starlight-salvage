// Starlight Salvage — tuning, palette and the five worlds.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to the
// window, so nothing below depends on the screen size.

export const FIELD = { width: 1280, height: 720 };

export const SHIP = {
  radius: 13,
  thrust: 340,
  drag: 0.55,
  maxSpeed: 430,
  invulnSeconds: 2,
};

export const HULL_MAX = 3;
export const FUEL_MAX = 100;
export const FUEL_DRAIN = 0.55; // per second of flight
export const FUEL_PER_PLANET = 15;
export const FUEL_CELL = 25;
export const CRYSTAL_VALUE = 10;

export const SURVEY_SECONDS = 1.2; // hold still near a planet to survey it
export const SURVEY_RANGE = 78; // beyond the planet's edge
export const SURVEY_MAX_SPEED = 130; // moving faster breaks the survey lock

export const ASTEROID_COUNT = 10;
export const CRYSTAL_COUNT = 8;
export const FUEL_CELL_COUNT = 4;

// The five worlds. Anchors are hand-placed so the map reads well; a seeded
// jitter (in world.js) keeps each run's layout a little different.
export const PLANETS = [
  {
    name: 'Thesan',
    kind: 'ice world',
    x: 210, y: 170, r: 46,
    color: '#9fd8ff', dark: '#3d6f96',
    blurb: 'frozen oceans under a cracked shell',
    crystals: 40, data: 25,
  },
  {
    name: 'Vireo',
    kind: 'jungle world',
    x: 1060, y: 150, r: 52,
    color: '#7be495', dark: '#2c6b41',
    blurb: 'canopy seas and drifting spore light',
    crystals: 35, data: 30,
  },
  {
    name: 'Kestrel',
    kind: 'desert world',
    x: 640, y: 330, r: 58,
    color: '#f2b25c', dark: '#8a5a24',
    blurb: 'dune fields over a buried river',
    crystals: 45, data: 20,
  },
  {
    name: 'Brume',
    kind: 'gas giant',
    x: 300, y: 560, r: 64,
    color: '#c9a6ff', dark: '#5d4390',
    blurb: 'storm bands hiding a calm core',
    crystals: 30, data: 40,
  },
  {
    name: 'Halcyon',
    kind: 'ocean world',
    x: 1000, y: 560, r: 48,
    color: '#5fd3e8', dark: '#206b80',
    blurb: 'one endless sea, warm at the equator',
    crystals: 50, data: 35,
  },
];

export const PALETTE = {
  spaceTop: '#070b1d',
  spaceBottom: '#03040a',
  nebulaA: 'rgba(88, 60, 180, 0.20)',
  nebulaB: 'rgba(20, 120, 140, 0.16)',
  nebulaC: 'rgba(180, 60, 90, 0.12)',
  star: '#dfe9ff',
  text: '#eef3ff',
  muted: '#9aa7c4',
  accent: '#6ee7ff',
  crystal: '#7df9ff',
  fuel: '#8dff6e',
  danger: '#ff6b5e',
  gold: '#ffd166',
  panel: 'rgba(8, 14, 32, 0.72)',
  panelEdge: 'rgba(110, 231, 255, 0.35)',
};

export const FONT = '"Segoe UI", system-ui, -apple-system, sans-serif';

export const BEST_KEY = 'starlight-salvage.best';
