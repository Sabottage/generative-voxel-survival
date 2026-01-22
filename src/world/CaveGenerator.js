// Cave Generator
// Uses 3D Simplex noise to carve caves into terrain

import { SimplexNoise, fbm3D } from '../utils/SimplexNoise.js';
import { NOISE_CONFIG, WORLD_CONFIG } from '../config.js';

let caveNoise = null;
let caveNoise2 = null;

export function initCaveGenerator(seed) {
  // Two noise generators for "swiss cheese" effect
  caveNoise = new SimplexNoise(seed + 20000);
  caveNoise2 = new SimplexNoise(seed + 30000);
  console.log('Cave generator initialized');
}

// Check if a position should be a cave (empty)
export function isCave(x, y, z) {
  if (!caveNoise) {
    return false;
  }

  // Only generate caves in a specific Y range (deep underground only)
  // Never near surface, never at bedrock
  if (y < 3 || y > 12) {
    return false;
  }

  const scale = NOISE_CONFIG.cave.scale;
  const threshold = NOISE_CONFIG.cave.threshold; // 0.75 = rare caves

  // Simple single noise check
  const noise = caveNoise.noise3D(x * scale, y * scale, z * scale);

  // Only carve if noise is very high (above threshold)
  return noise > threshold;
}

// Get cave density at a position (for ore placement)
export function getCaveDensity(x, y, z) {
  if (!caveNoise) {
    return 0;
  }

  const noise = caveNoise.noise3D(
    x * NOISE_CONFIG.cave.scale,
    y * NOISE_CONFIG.cave.scale,
    z * NOISE_CONFIG.cave.scale
  );

  return (noise + 1) / 2; // Normalize to 0-1
}

// Check if position is near a cave (for ore generation)
export function isNearCave(x, y, z, radius = 2) {
  for (let dx = -radius; dx <= radius; dx++) {
    for (let dy = -radius; dy <= radius; dy++) {
      for (let dz = -radius; dz <= radius; dz++) {
        if (isCave(x + dx, y + dy, z + dz)) {
          return true;
        }
      }
    }
  }
  return false;
}

// Generate a ravine (vertical crack)
export function isRavine(x, y, z) {
  if (!caveNoise) {
    return false;
  }

  // Ravines are 2D noise projected vertically
  const noise = caveNoise.noise2D(x * 0.02, z * 0.02);

  // Very narrow threshold for ravine
  const isInRavine = Math.abs(noise) < 0.02;

  // Ravines go from surface down to deep underground
  const minY = 5;
  const maxY = WORLD_CONFIG.baseTerrainHeight;

  return isInRavine && y > minY && y < maxY;
}
