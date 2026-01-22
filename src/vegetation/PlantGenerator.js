// Procedural Plant Generator
// Creates plants with variation based on biome and seed
// Grade 9 Requirement: Procedural plant species with variation

import { positionRNG } from '../utils/Random.js';
import { BLOCKS, BIOMES, PLANT_CONFIG } from '../config.js';

// Generate a plant at the given position
export function generatePlant(x, y, z, biome, worldSeed) {
  const rng = positionRNG(worldSeed, x, y, z);

  switch (biome) {
    case BIOMES.FOREST:
      return generateFlower(x, y, z, rng);
    case BIOMES.DESERT:
      return generateCactus(x, y, z, rng);
    case BIOMES.TUNDRA:
      return generateShrub(x, y, z, rng);
    default:
      return null;
  }
}

// Forest biome: Flowers with color variation
function generateFlower(x, y, z, rng) {
  const config = PLANT_CONFIG.flower;

  // Skip based on spawn chance
  if (rng.next() > config.spawnChance * 10) {
    return null;
  }

  // Choose flower color randomly
  const isRed = rng.bool(0.5);
  const blockType = isRed ? BLOCKS.FLOWER_RED : BLOCKS.FLOWER_YELLOW;

  // Height variation (1-2 blocks)
  const height = rng.int(config.minHeight, config.maxHeight + 1);

  const blocks = [];
  for (let h = 0; h < height; h++) {
    blocks.push({
      x: x,
      y: y + h,
      z: z,
      block: blockType,
    });
  }

  return blocks;
}

// Desert biome: Cacti with height and arm variation
function generateCactus(x, y, z, rng) {
  const config = PLANT_CONFIG.cactus;

  // Skip based on spawn chance
  if (rng.next() > config.spawnChance * 10) {
    return null;
  }

  const blocks = [];

  // Height variation (1-4 blocks)
  const height = rng.int(config.minHeight, config.maxHeight + 1);

  // Main stem
  for (let h = 0; h < height; h++) {
    blocks.push({
      x: x,
      y: y + h,
      z: z,
      block: BLOCKS.CACTUS,
    });
  }

  // Arms (only for taller cacti)
  if (height >= 3 && rng.bool(config.armChance)) {
    const armHeight = rng.int(1, height - 1);
    const armDir = rng.pick([
      { dx: 1, dz: 0 },
      { dx: -1, dz: 0 },
      { dx: 0, dz: 1 },
      { dx: 0, dz: -1 },
    ]);

    // Horizontal arm segment
    blocks.push({
      x: x + armDir.dx,
      y: y + armHeight,
      z: z + armDir.dz,
      block: BLOCKS.CACTUS,
    });

    // Vertical arm extension
    const armExtension = rng.int(1, 3);
    for (let h = 1; h <= armExtension; h++) {
      blocks.push({
        x: x + armDir.dx,
        y: y + armHeight + h,
        z: z + armDir.dz,
        block: BLOCKS.CACTUS,
      });
    }
  }

  return blocks;
}

// Tundra biome: Shrubs with scale variation
function generateShrub(x, y, z, rng) {
  const config = PLANT_CONFIG.shrub;

  // Skip based on spawn chance
  if (rng.next() > config.spawnChance * 10) {
    return null;
  }

  const blocks = [];

  // Scale variation affects shrub size
  const scale = rng.range(config.minScale, config.maxScale);
  const size = Math.round(scale);

  // Create a small bush shape
  if (scale < 1) {
    // Small shrub - just one block
    blocks.push({
      x: x,
      y: y,
      z: z,
      block: BLOCKS.SHRUB,
    });
  } else {
    // Larger shrub - small cluster
    blocks.push(
      { x: x, y: y, z: z, block: BLOCKS.SHRUB },
      { x: x, y: y + 1, z: z, block: BLOCKS.SHRUB }
    );

    // Add side blocks for larger shrubs
    if (scale >= 1.2) {
      const sides = [
        { dx: 1, dz: 0 },
        { dx: -1, dz: 0 },
        { dx: 0, dz: 1 },
        { dx: 0, dz: -1 },
      ];

      // Randomly add some sides
      for (const side of sides) {
        if (rng.bool(0.5)) {
          blocks.push({
            x: x + side.dx,
            y: y,
            z: z + side.dz,
            block: BLOCKS.SHRUB,
          });
        }
      }
    }
  }

  return blocks;
}

// Plant species information for documentation
export const PlantSpecies = {
  flower: {
    name: 'Wildflower',
    biome: 'Forest',
    variation: {
      color: 'Red or Yellow (50% each)',
      height: '1-2 blocks',
    },
    distribution: 'Random scatter, ~2% density',
  },

  cactus: {
    name: 'Desert Cactus',
    biome: 'Desert',
    variation: {
      height: '1-4 blocks',
      arms: '30% chance for cacti ≥3 blocks',
      armLength: '1-3 blocks',
    },
    distribution: 'Sparse, ~1% density',
  },

  shrub: {
    name: 'Tundra Shrub',
    biome: 'Tundra',
    variation: {
      scale: '0.7x - 1.3x',
      size: 'Small (1 block) to Medium (4-5 blocks)',
    },
    distribution: 'Moderate, ~1.5% density',
  },
};

// Get information about plant species for documentation
export function getPlantSpeciesInfo(biome) {
  switch (biome) {
    case BIOMES.FOREST:
      return PlantSpecies.flower;
    case BIOMES.DESERT:
      return PlantSpecies.cactus;
    case BIOMES.TUNDRA:
      return PlantSpecies.shrub;
    default:
      return null;
  }
}
