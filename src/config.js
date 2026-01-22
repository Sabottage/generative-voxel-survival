// Game Configuration
// All constants and block IDs in one place for easy tuning

export const WORLD_CONFIG = {
  chunkSize: 32,
  chunkLoadDistance: 4,    // Load more chunks
  chunkUnloadDistance: 5,
  worldHeight: 64,
  seaLevel: 15,            // Lower sea level
  baseTerrainHeight: 20,   // Base terrain height
  terrainAmplitude: 8,     // Less extreme height variation (±8 blocks)
};

export const BIOMES = {
  FOREST: 'forest',
  DESERT: 'desert',
  TUNDRA: 'tundra',
};

// Block IDs - must be unique integers
export const BLOCKS = {
  AIR: 0,
  // Forest biome blocks
  GRASS: 1,
  DIRT: 2,
  STONE: 3,
  // Desert biome blocks
  SAND: 4,
  SANDSTONE: 5,
  RED_STONE: 6,
  // Tundra biome blocks
  SNOW: 7,
  FROZEN_DIRT: 8,
  PERMAFROST: 9,
  // Vegetation blocks
  WOOD: 10,
  LEAVES: 11,
  CACTUS: 12,
  FLOWER_RED: 13,
  FLOWER_YELLOW: 14,
  SHRUB: 15,
  // Ore blocks
  COAL_ORE: 16,
  IRON_ORE: 17,
  GOLD_ORE: 18,
  DIAMOND_ORE: 19,
  // Water
  WATER: 20,
  // Crafted items
  PLANKS: 21,
  COBBLESTONE: 22,
};

// Block properties for crafting system
export const BLOCK_PROPERTIES = {
  [BLOCKS.WOOD]: { type: 'organic', hardness: 2, rarity: 1, name: 'Wood' },
  [BLOCKS.STONE]: { type: 'mineral', hardness: 5, rarity: 1, name: 'Stone' },
  [BLOCKS.COAL_ORE]: { type: 'mineral', hardness: 4, rarity: 2, name: 'Coal' },
  [BLOCKS.IRON_ORE]: { type: 'metal', hardness: 6, rarity: 3, name: 'Iron' },
  [BLOCKS.GOLD_ORE]: { type: 'metal', hardness: 3, rarity: 5, name: 'Gold' },
  [BLOCKS.DIAMOND_ORE]: { type: 'crystal', hardness: 10, rarity: 8, name: 'Diamond' },
  [BLOCKS.SAND]: { type: 'mineral', hardness: 1, rarity: 1, name: 'Sand' },
  [BLOCKS.DIRT]: { type: 'organic', hardness: 1, rarity: 1, name: 'Dirt' },
};

// Noise configuration for terrain generation
export const NOISE_CONFIG = {
  terrain: {
    scale: 0.01,        // Lower = smoother, larger terrain features
    octaves: 4,
    persistence: 0.5,
    lacunarity: 2.0,
  },
  biome: {
    temperatureScale: 0.0008,  // MUCH lower = MUCH larger biomes (~1200 blocks)
    humidityScale: 0.0006,     // MUCH lower = MUCH larger biomes
  },
  cave: {
    scale: 0.04,
    threshold: 0.75,    // Higher = fewer caves (only generate when noise > 0.75)
  },
};

// Biome thresholds based on temperature and humidity
export const BIOME_THRESHOLDS = {
  temperature: {
    cold: 0.33,
    warm: 0.66,
  },
  humidity: {
    dry: 0.4,
  },
};

// L-System tree configuration
export const TREE_CONFIG = {
  forest: {
    axiom: 'X',
    rules: {
      X: 'F[+X][-X]FX',
      F: 'FF',
    },
    iterations: 4,
    angle: 25,
    angleVariation: 5,
    lengthMultiplier: 1.0,
    leafRadius: 2,
  },
  tundra: {
    axiom: 'X',
    rules: {
      X: 'F[+X][-X]',
      F: 'F',
    },
    iterations: 3,
    angle: 15,
    angleVariation: 3,
    lengthMultiplier: 0.8,
    leafRadius: 1,
  },
};

// Plant configuration
export const PLANT_CONFIG = {
  flower: {
    minHeight: 1,
    maxHeight: 2,
    spawnChance: 0.02,
  },
  cactus: {
    minHeight: 1,
    maxHeight: 4,
    spawnChance: 0.01,
    armChance: 0.3,
  },
  shrub: {
    minScale: 0.7,
    maxScale: 1.3,
    spawnChance: 0.015,
  },
};

// Animal configuration
export const ANIMAL_CONFIG = {
  spawnChance: 0.005,
  maxPerChunk: 2,
  types: {
    forest: ['deer', 'wolf'],
    desert: ['lizard'],
    tundra: ['bear'],
  },
  attributes: {
    deer: { baseSize: 0.8, baseSpeed: 2.0, baseHealth: 10, temperament: 'passive' },
    wolf: { baseSize: 0.6, baseSpeed: 2.5, baseHealth: 15, temperament: 'aggressive' },
    lizard: { baseSize: 0.3, baseSpeed: 3.0, baseHealth: 5, temperament: 'passive' },
    bear: { baseSize: 1.2, baseSpeed: 1.5, baseHealth: 25, temperament: 'aggressive' },
  },
};

// Player configuration
export const PLAYER_CONFIG = {
  height: 1.8,
  width: 0.6,
  speed: 6,
  jumpForce: 8,
  reach: 5,
};
