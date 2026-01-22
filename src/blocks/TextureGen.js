// Runtime Procedural Texture Generator
// NO PNG FILES - all textures generated algorithmically
// This is MANDATORY for Grade 9

import { SimplexNoise } from '../utils/SimplexNoise.js';
import { SeededRandom } from '../utils/Random.js';

const TEXTURE_SIZE = 16;

// Create a canvas-based texture
function createCanvas() {
  const canvas = document.createElement('canvas');
  canvas.width = TEXTURE_SIZE;
  canvas.height = TEXTURE_SIZE;
  return canvas;
}

// Convert canvas to data URL for NOA
function canvasToDataURL(canvas) {
  return canvas.toDataURL('image/png');
}

// Helper: Fill with base color
function fillBase(ctx, color) {
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, TEXTURE_SIZE, TEXTURE_SIZE);
}

// Helper: Add noise variation
function addNoise(ctx, noise, scale, intensity, baseColor) {
  const imageData = ctx.getImageData(0, 0, TEXTURE_SIZE, TEXTURE_SIZE);
  const data = imageData.data;

  for (let y = 0; y < TEXTURE_SIZE; y++) {
    for (let x = 0; x < TEXTURE_SIZE; x++) {
      const n = noise.noise2D(x * scale, y * scale);
      const variation = n * intensity;

      const i = (y * TEXTURE_SIZE + x) * 4;
      data[i] = Math.max(0, Math.min(255, data[i] + variation));
      data[i + 1] = Math.max(0, Math.min(255, data[i + 1] + variation));
      data[i + 2] = Math.max(0, Math.min(255, data[i + 2] + variation));
    }
  }

  ctx.putImageData(imageData, 0, 0);
}

// Helper: Add speckles
function addSpeckles(ctx, rng, count, color, size = 1) {
  ctx.fillStyle = color;
  for (let i = 0; i < count; i++) {
    const x = rng.int(0, TEXTURE_SIZE);
    const y = rng.int(0, TEXTURE_SIZE);
    ctx.fillRect(x, y, size, size);
  }
}

// GRASS TEXTURE - Green with blade patterns
export function generateGrassTexture(seed) {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d');
  const noise = new SimplexNoise(seed);
  const rng = new SeededRandom(seed);

  // Base green
  fillBase(ctx, '#4a8c3a');

  // Add noise variation
  addNoise(ctx, noise, 0.3, 25, null);

  // Add darker grass blade hints
  ctx.fillStyle = '#3a7c2a';
  for (let i = 0; i < 20; i++) {
    const x = rng.int(0, TEXTURE_SIZE);
    const y = rng.int(0, TEXTURE_SIZE);
    ctx.fillRect(x, y, 1, rng.int(2, 4));
  }

  // Add highlights
  addSpeckles(ctx, rng, 8, '#5a9c4a', 1);

  return canvasToDataURL(canvas);
}

// DIRT TEXTURE - Brown with grain
export function generateDirtTexture(seed) {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d');
  const noise = new SimplexNoise(seed);
  const rng = new SeededRandom(seed);

  // Base brown
  fillBase(ctx, '#8b6b4a');

  // Add noise
  addNoise(ctx, noise, 0.4, 30, null);

  // Add darker spots (rocks/roots)
  addSpeckles(ctx, rng, 15, '#6b4b2a', 2);

  // Add lighter spots
  addSpeckles(ctx, rng, 10, '#9b7b5a', 1);

  return canvasToDataURL(canvas);
}

// STONE TEXTURE - Gray with cracks
export function generateStoneTexture(seed) {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d');
  const noise = new SimplexNoise(seed);
  const rng = new SeededRandom(seed);

  // Base gray
  fillBase(ctx, '#808080');

  // Add noise variation
  addNoise(ctx, noise, 0.2, 20, null);

  // Add crack lines
  ctx.strokeStyle = '#606060';
  ctx.lineWidth = 1;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(rng.int(0, TEXTURE_SIZE), rng.int(0, TEXTURE_SIZE));
    ctx.lineTo(rng.int(0, TEXTURE_SIZE), rng.int(0, TEXTURE_SIZE));
    ctx.stroke();
  }

  // Add mineral speckles
  addSpeckles(ctx, rng, 12, '#909090', 1);
  addSpeckles(ctx, rng, 8, '#707070', 1);

  return canvasToDataURL(canvas);
}

// SAND TEXTURE - Tan with grain
export function generateSandTexture(seed) {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d');
  const noise = new SimplexNoise(seed);
  const rng = new SeededRandom(seed);

  // Base tan/yellow
  fillBase(ctx, '#e6d5a8');

  // Fine grain noise
  addNoise(ctx, noise, 0.5, 15, null);

  // Add grain particles
  addSpeckles(ctx, rng, 30, '#d4c498', 1);
  addSpeckles(ctx, rng, 20, '#f0e0b0', 1);

  return canvasToDataURL(canvas);
}

// SANDSTONE TEXTURE - Layered tan
export function generateSandstoneTexture(seed) {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d');
  const noise = new SimplexNoise(seed);
  const rng = new SeededRandom(seed);

  // Base color
  fillBase(ctx, '#d4b896');

  // Add horizontal layers
  for (let y = 0; y < TEXTURE_SIZE; y += 3 + rng.int(0, 2)) {
    const layerColor = rng.bool() ? '#c4a886' : '#e4c8a6';
    ctx.fillStyle = layerColor;
    ctx.fillRect(0, y, TEXTURE_SIZE, 2);
  }

  // Add noise
  addNoise(ctx, noise, 0.3, 10, null);

  return canvasToDataURL(canvas);
}

// RED STONE TEXTURE - Reddish rock
export function generateRedStoneTexture(seed) {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d');
  const noise = new SimplexNoise(seed);
  const rng = new SeededRandom(seed);

  // Base red-brown
  fillBase(ctx, '#a05030');

  // Add noise
  addNoise(ctx, noise, 0.25, 25, null);

  // Add darker veins
  ctx.strokeStyle = '#803020';
  for (let i = 0; i < 2; i++) {
    ctx.beginPath();
    ctx.moveTo(rng.int(0, TEXTURE_SIZE), rng.int(0, TEXTURE_SIZE));
    ctx.lineTo(rng.int(0, TEXTURE_SIZE), rng.int(0, TEXTURE_SIZE));
    ctx.stroke();
  }

  // Speckles
  addSpeckles(ctx, rng, 10, '#b06040', 1);

  return canvasToDataURL(canvas);
}

// SNOW TEXTURE - White with blue shadows
export function generateSnowTexture(seed) {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d');
  const noise = new SimplexNoise(seed);
  const rng = new SeededRandom(seed);

  // Base white
  fillBase(ctx, '#f0f5ff');

  // Subtle blue shadow noise
  const imageData = ctx.getImageData(0, 0, TEXTURE_SIZE, TEXTURE_SIZE);
  const data = imageData.data;

  for (let y = 0; y < TEXTURE_SIZE; y++) {
    for (let x = 0; x < TEXTURE_SIZE; x++) {
      const n = noise.noise2D(x * 0.3, y * 0.3);
      if (n < -0.2) {
        const i = (y * TEXTURE_SIZE + x) * 4;
        data[i] -= 10; // Reduce red
        data[i + 1] -= 5; // Reduce green slightly
        // Keep blue high for shadow tint
      }
    }
  }

  ctx.putImageData(imageData, 0, 0);

  // Add sparkle highlights
  addSpeckles(ctx, rng, 5, '#ffffff', 1);

  return canvasToDataURL(canvas);
}

// FROZEN DIRT TEXTURE - Cold brown
export function generateFrozenDirtTexture(seed) {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d');
  const noise = new SimplexNoise(seed);
  const rng = new SeededRandom(seed);

  // Base cold brown
  fillBase(ctx, '#6b5a50');

  // Add noise
  addNoise(ctx, noise, 0.3, 20, null);

  // Add frost patches
  ctx.fillStyle = 'rgba(200, 220, 255, 0.3)';
  for (let i = 0; i < 5; i++) {
    const x = rng.int(0, TEXTURE_SIZE - 3);
    const y = rng.int(0, TEXTURE_SIZE - 3);
    ctx.fillRect(x, y, rng.int(2, 4), rng.int(2, 4));
  }

  // Dark spots
  addSpeckles(ctx, rng, 10, '#5b4a40', 1);

  return canvasToDataURL(canvas);
}

// PERMAFROST TEXTURE - Blue-gray frozen
export function generatePermafrostTexture(seed) {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d');
  const noise = new SimplexNoise(seed);
  const rng = new SeededRandom(seed);

  // Base blue-gray
  fillBase(ctx, '#708090');

  // Add noise
  addNoise(ctx, noise, 0.2, 15, null);

  // Ice veins
  ctx.strokeStyle = '#a0c0d0';
  ctx.lineWidth = 1;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(rng.int(0, TEXTURE_SIZE), rng.int(0, TEXTURE_SIZE));
    ctx.lineTo(rng.int(0, TEXTURE_SIZE), rng.int(0, TEXTURE_SIZE));
    ctx.stroke();
  }

  // Frost highlights
  addSpeckles(ctx, rng, 8, '#c0d8e8', 1);

  return canvasToDataURL(canvas);
}

// WOOD TEXTURE - Brown with grain lines
export function generateWoodTexture(seed) {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d');
  const rng = new SeededRandom(seed);

  // Base brown
  fillBase(ctx, '#8b5a2b');

  // Vertical grain lines
  for (let x = 0; x < TEXTURE_SIZE; x++) {
    if (rng.bool(0.3)) {
      const shade = rng.bool() ? '#7b4a1b' : '#9b6a3b';
      ctx.fillStyle = shade;
      ctx.fillRect(x, 0, 1, TEXTURE_SIZE);
    }
  }

  // Horizontal rings (for top/bottom face)
  ctx.strokeStyle = '#6b3a0b';
  ctx.lineWidth = 1;
  for (let i = 0; i < 3; i++) {
    const y = 3 + i * 5;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(TEXTURE_SIZE, y + rng.int(-1, 2));
    ctx.stroke();
  }

  return canvasToDataURL(canvas);
}

// LEAVES TEXTURE - Green with transparency pattern
export function generateLeavesTexture(seed) {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d');
  const noise = new SimplexNoise(seed);
  const rng = new SeededRandom(seed);

  // Transparent base
  ctx.clearRect(0, 0, TEXTURE_SIZE, TEXTURE_SIZE);

  // Add leaf clusters
  for (let y = 0; y < TEXTURE_SIZE; y++) {
    for (let x = 0; x < TEXTURE_SIZE; x++) {
      const n = noise.noise2D(x * 0.4, y * 0.4);
      if (n > -0.3) {
        // Vary green shade
        const shade = 60 + Math.floor(n * 30);
        ctx.fillStyle = `rgb(${40 + shade * 0.3}, ${shade + 80}, ${30 + shade * 0.2})`;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  return canvasToDataURL(canvas);
}

// CACTUS TEXTURE - Green with spines
export function generateCactusTexture(seed) {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d');
  const rng = new SeededRandom(seed);

  // Base green
  fillBase(ctx, '#2d5a27');

  // Vertical ridges
  for (let x = 2; x < TEXTURE_SIZE; x += 4) {
    ctx.fillStyle = '#1d4a17';
    ctx.fillRect(x, 0, 1, TEXTURE_SIZE);
    ctx.fillStyle = '#3d6a37';
    ctx.fillRect(x + 1, 0, 1, TEXTURE_SIZE);
  }

  // Spines (small dots)
  ctx.fillStyle = '#c0c080';
  for (let i = 0; i < 8; i++) {
    const x = rng.int(0, TEXTURE_SIZE);
    const y = rng.int(0, TEXTURE_SIZE);
    ctx.fillRect(x, y, 1, 1);
  }

  return canvasToDataURL(canvas);
}

// FLOWER TEXTURES - Various colors
export function generateFlowerTexture(seed, hue = 0) {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d');
  const rng = new SeededRandom(seed);

  // Transparent background
  ctx.clearRect(0, 0, TEXTURE_SIZE, TEXTURE_SIZE);

  // Stem
  ctx.fillStyle = '#2a5a22';
  ctx.fillRect(7, 8, 2, 8);

  // Determine colors based on hue (simplified for Hex compatibility)
  let petalColor = '#ff5555'; // Default Red
  let centerColor = '#ffcc00';

  if (hue > 30) {
    petalColor = '#ffff55'; // Yellow
  }

  // Petals (simple cross pattern)
  ctx.fillStyle = petalColor;
  ctx.fillRect(4, 4, 8, 3); // Horizontal
  ctx.fillRect(6, 2, 4, 8); // Vertical

  // Center
  ctx.fillStyle = centerColor;
  ctx.fillRect(6, 4, 4, 3);

  return canvasToDataURL(canvas);
}

// WATER TEXTURE - Blue with waves
export function generateWaterTexture(seed) {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d');
  const noise = new SimplexNoise(seed);

  // Semi-transparent blue base
  fillBase(ctx, 'rgba(30, 100, 180, 0.7)');

  // Wave pattern
  const imageData = ctx.getImageData(0, 0, TEXTURE_SIZE, TEXTURE_SIZE);
  const data = imageData.data;

  for (let y = 0; y < TEXTURE_SIZE; y++) {
    for (let x = 0; x < TEXTURE_SIZE; x++) {
      const n = noise.noise2D(x * 0.3, y * 0.3);
      const i = (y * TEXTURE_SIZE + x) * 4;

      // Vary blue shade
      data[i + 2] = Math.min(255, data[i + 2] + n * 30);

      // Add highlights
      if (n > 0.4) {
        data[i] += 40;
        data[i + 1] += 40;
        data[i + 2] += 40;
      }
    }
  }

  ctx.putImageData(imageData, 0, 0);

  return canvasToDataURL(canvas);
}

// ORE TEXTURES - Stone base with colored specks
export function generateOreTexture(seed, oreColor, density = 15) {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d');
  const noise = new SimplexNoise(seed);
  const rng = new SeededRandom(seed);

  // Stone base
  fillBase(ctx, '#808080');
  addNoise(ctx, noise, 0.2, 15, null);

  // Ore specks
  addSpeckles(ctx, rng, density, oreColor, 2);

  // Ore highlights
  const highlightColor = lightenColor(oreColor, 30);
  addSpeckles(ctx, rng, Math.floor(density / 2), highlightColor, 1);

  return canvasToDataURL(canvas);
}

// Helper to lighten a color
function lightenColor(hex, amount) {
  const num = parseInt(hex.slice(1), 16);
  const r = Math.min(255, (num >> 16) + amount);
  const g = Math.min(255, ((num >> 8) & 0x00FF) + amount);
  const b = Math.min(255, (num & 0x0000FF) + amount);
  return `#${(r << 16 | g << 8 | b).toString(16).padStart(6, '0')}`;
}

// Generate all textures for the game
export function generateAllTextures(baseSeed) {
  return {
    grass: generateGrassTexture(baseSeed),
    dirt: generateDirtTexture(baseSeed + 1),
    stone: generateStoneTexture(baseSeed + 2),
    sand: generateSandTexture(baseSeed + 3),
    sandstone: generateSandstoneTexture(baseSeed + 4),
    redStone: generateRedStoneTexture(baseSeed + 5),
    snow: generateSnowTexture(baseSeed + 6),
    frozenDirt: generateFrozenDirtTexture(baseSeed + 7),
    permafrost: generatePermafrostTexture(baseSeed + 8),
    wood: generateWoodTexture(baseSeed + 9),
    leaves: generateLeavesTexture(baseSeed + 10),
    cactus: generateCactusTexture(baseSeed + 11),
    flowerRed: generateFlowerTexture(baseSeed + 12, 0),
    flowerYellow: generateFlowerTexture(baseSeed + 13, 50),
    water: generateWaterTexture(baseSeed + 14),
    coalOre: generateOreTexture(baseSeed + 15, '#2a2a2a', 20),
    ironOre: generateOreTexture(baseSeed + 16, '#a0785a', 15),
    goldOre: generateOreTexture(baseSeed + 17, '#ffd700', 12),
    diamondOre: generateOreTexture(baseSeed + 18, '#5ce1e6', 10),
  };
}
