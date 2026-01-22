// Terrain Height Generator
// Uses Simplex noise with multiple octaves (FBM)

import { SimplexNoise, fbm2D } from '../utils/SimplexNoise.js';
import { WORLD_CONFIG, NOISE_CONFIG, BIOMES } from '../config.js';
import { getBiome } from './BiomeGenerator.js';

let terrainNoise = null;

export function initTerrainGenerator(seed) {
  terrainNoise = new SimplexNoise(seed + 5000);
  console.log('Terrain generator initialized');
}

// Get terrain height at world position
export function getTerrainHeight(x, z) {
  if (!terrainNoise) {
    console.error('Terrain generator not initialized!');
    return WORLD_CONFIG.baseTerrainHeight;
  }

  // Simple FBM noise for terrain height
  const baseNoise = fbm2D(terrainNoise, x, z, {
    octaves: NOISE_CONFIG.terrain.octaves,
    persistence: NOISE_CONFIG.terrain.persistence,
    lacunarity: NOISE_CONFIG.terrain.lacunarity,
    scale: NOISE_CONFIG.terrain.scale,
  });

  // Simple height calculation: base + noise * amplitude
  // baseNoise ranges from -1 to 1
  // With baseTerrainHeight=20 and amplitude=8, height ranges from 12 to 28
  const height = WORLD_CONFIG.baseTerrainHeight + baseNoise * WORLD_CONFIG.terrainAmplitude;

  // Ensure minimum height of 5 (always some ground above bedrock)
  return Math.max(5, Math.floor(height));
}

// Get terrain height with more detail (for vegetation placement)
export function getDetailedHeight(x, z) {
  const baseHeight = getTerrainHeight(x, z);

  // Add micro-detail
  const detail = terrainNoise.noise2D(x * 0.5, z * 0.5) * 0.5;

  return baseHeight + detail;
}

// Check if position is suitable for tree placement
export function canPlaceTree(x, z) {
  // Check slope by comparing neighboring heights
  const h = getTerrainHeight(x, z);
  const hN = getTerrainHeight(x, z + 1);
  const hS = getTerrainHeight(x, z - 1);
  const hE = getTerrainHeight(x + 1, z);
  const hW = getTerrainHeight(x - 1, z);

  const maxSlope = Math.max(
    Math.abs(h - hN),
    Math.abs(h - hS),
    Math.abs(h - hE),
    Math.abs(h - hW)
  );

  // Trees don't grow on steep slopes
  return maxSlope <= 2;
}

// Get terrain steepness (for erosion effects)
export function getSlope(x, z) {
  const h = getTerrainHeight(x, z);
  const hN = getTerrainHeight(x, z + 1);
  const hS = getTerrainHeight(x, z - 1);
  const hE = getTerrainHeight(x + 1, z);
  const hW = getTerrainHeight(x - 1, z);

  const dx = (hE - hW) / 2;
  const dz = (hN - hS) / 2;

  return Math.sqrt(dx * dx + dz * dz);
}
