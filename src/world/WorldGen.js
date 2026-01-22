// World Generation Orchestrator
// Handles chunk generation, block placement, and vegetation

import { WORLD_CONFIG, BLOCKS, BIOMES } from '../config.js';
import { initBiomeGenerator, getBiome, getBiomeName } from './BiomeGenerator.js';
import { initTerrainGenerator, getTerrainHeight, canPlaceTree } from './TerrainGenerator.js';
import { initCaveGenerator, isCave } from './CaveGenerator.js';
import { positionRNG, randomAtPosition } from '../utils/Random.js';
import { generateTree } from '../vegetation/LSystemTree.js';
import { generatePlant } from '../vegetation/PlantGenerator.js';
import { spawnAnimalsInChunk } from '../creatures/AnimalGenerator.js';

let worldSeed = null;
let noa = null;

// Debug stats
const DEBUG = {
  chunksGenerated: 0,
  totalBlocksPlaced: 0,
  airBlocks: 0,
  solidBlocks: 0,
  terrainHeights: [],
  biomeCounts: { forest: 0, desert: 0, tundra: 0 },
  lastLogTime: 0,
};

export function setupWorldGeneration(noaInstance, seed) {
  worldSeed = seed;
  noa = noaInstance;

  // Initialize all generators
  initBiomeGenerator(seed);
  initTerrainGenerator(seed);
  initCaveGenerator(seed);

  // Set up chunk generation callback
  noa.world.on('worldDataNeeded', handleChunkRequest);

  // Log stats every 2 seconds
  setInterval(logDebugStats, 2000);

  console.log('=== WORLD GEN INITIALIZED ===');
  console.log(`Seed: ${seed}`);
  console.log(`Chunk size: ${WORLD_CONFIG.chunkSize}`);
  console.log(`Base terrain height: ${WORLD_CONFIG.baseTerrainHeight}`);
  console.log(`Terrain amplitude: ${WORLD_CONFIG.terrainAmplitude}`);
  console.log(`Sea level: ${WORLD_CONFIG.seaLevel}`);
}

function logDebugStats() {
  if (DEBUG.chunksGenerated === 0) return;

  const avgHeight = DEBUG.terrainHeights.length > 0
    ? (DEBUG.terrainHeights.reduce((a, b) => a + b, 0) / DEBUG.terrainHeights.length).toFixed(1)
    : 'N/A';
  const minHeight = DEBUG.terrainHeights.length > 0 ? Math.min(...DEBUG.terrainHeights) : 'N/A';
  const maxHeight = DEBUG.terrainHeights.length > 0 ? Math.max(...DEBUG.terrainHeights) : 'N/A';

  console.log('=== WORLD STATS ===');
  console.log(`Chunks generated: ${DEBUG.chunksGenerated}`);
  console.log(`Total blocks set: ${DEBUG.totalBlocksPlaced} (Solid: ${DEBUG.solidBlocks}, Air: ${DEBUG.airBlocks})`);
  console.log(`Terrain height - Min: ${minHeight}, Max: ${maxHeight}, Avg: ${avgHeight}`);
  console.log(`Biomes - Forest: ${DEBUG.biomeCounts.forest}, Desert: ${DEBUG.biomeCounts.desert}, Tundra: ${DEBUG.biomeCounts.tundra}`);

  // Reset height samples to avoid memory growth
  if (DEBUG.terrainHeights.length > 1000) {
    DEBUG.terrainHeights = DEBUG.terrainHeights.slice(-100);
  }
}

function handleChunkRequest(requestID, data, x, y, z) {
  // Log actual chunk dimensions on first chunk (CRITICAL DEBUG)
  if (DEBUG.chunksGenerated === 0) {
    console.log('=== FIRST CHUNK DEBUG ===');
    console.log(`Chunk origin: (${x}, ${y}, ${z})`);
    console.log(`data.shape: [${data.shape[0]}, ${data.shape[1]}, ${data.shape[2]}]`);
    console.log(`Our chunkSize config: ${WORLD_CONFIG.chunkSize}`);
  }

  // Generate chunk data using ACTUAL array dimensions, NOT config
  const sizeX = data.shape[0];
  const sizeY = data.shape[1];
  const sizeZ = data.shape[2];

  generateChunk(data, x, y, z, sizeX, sizeY, sizeZ);

  // Signal that chunk is ready
  noa.world.setChunkData(requestID, data);

  DEBUG.chunksGenerated++;
}

function generateChunk(data, worldX, worldY, worldZ, sizeX, sizeY, sizeZ) {
  const vegetationPositions = [];
  let chunkSolid = 0;
  let chunkAir = 0;

  // MINECRAFT-STYLE TERRAIN GENERATION
  // For each column (x, z), fill SOLIDLY from y=0 up to terrainHeight

  for (let i = 0; i < sizeX; i++) {
    for (let k = 0; k < sizeZ; k++) {
      const wx = worldX + i;
      const wz = worldZ + k;

      // Get biome and terrain height for this column
      const biome = getBiome(wx, wz);
      const terrainHeight = getTerrainHeight(wx, wz);

      // Track stats (sample every 8th column to reduce overhead)
      if (i % 8 === 0 && k % 8 === 0) {
        DEBUG.terrainHeights.push(terrainHeight);
        if (biome === BIOMES.FOREST) DEBUG.biomeCounts.forest++;
        else if (biome === BIOMES.DESERT) DEBUG.biomeCounts.desert++;
        else if (biome === BIOMES.TUNDRA) DEBUG.biomeCounts.tundra++;
      }

      // Get blocks for this biome
      const { surface, subsurface, deep } = getBiomeBlocks(biome);

      for (let j = 0; j < sizeY; j++) {
        const wy = worldY + j;
        let blockType = BLOCKS.AIR;

        // LAYER 1: Bedrock (y = 0)
        if (wy === 0) {
          blockType = BLOCKS.STONE;
        }
        // LAYER 2: Deep stone layer (y = 1 to terrainHeight - 5)
        else if (wy > 0 && wy <= terrainHeight - 5) {
          blockType = deep;

          // Add ores in deep layer
          const ore = getOreType(wx, wy, wz);
          if (ore !== null) {
            blockType = ore;
          }

          // Carve caves only in deep layer (not near surface)
          if (wy > 3 && wy < terrainHeight - 8 && isCave(wx, wy, wz)) {
            blockType = BLOCKS.AIR;
          }
        }
        // LAYER 3: Subsurface/dirt layer (terrainHeight - 4 to terrainHeight - 1)
        else if (wy > terrainHeight - 5 && wy < terrainHeight) {
          blockType = subsurface;
        }
        // LAYER 4: Surface block (exactly at terrainHeight)
        else if (wy === terrainHeight) {
          blockType = surface;
          vegetationPositions.push({ x: wx, y: wy + 1, z: wz, biome });
        }
        // LAYER 5: Water (above terrain but below sea level)
        else if (wy > terrainHeight && wy <= WORLD_CONFIG.seaLevel) {
          blockType = BLOCKS.WATER;
        }
        // LAYER 6: Air (above everything)
        // blockType stays BLOCKS.AIR

        data.set(i, j, k, blockType);

        // Track block counts
        if (blockType === BLOCKS.AIR) {
          chunkAir++;
        } else {
          chunkSolid++;
        }
      }
    }
  }

  // Update global stats
  DEBUG.totalBlocksPlaced += (chunkSolid + chunkAir);
  DEBUG.solidBlocks += chunkSolid;
  DEBUG.airBlocks += chunkAir;

  // Add vegetation after terrain
  addVegetation(data, vegetationPositions, worldX, worldY, worldZ, sizeX, sizeY, sizeZ);

  // Queue animal spawns
  queueAnimalSpawns(worldX, worldZ, sizeX);

  // Update biome display
  updateBiomeDisplay(worldX + sizeX / 2, worldZ + sizeZ / 2);
}

// Get the three geological blocks for a biome
function getBiomeBlocks(biome) {
  switch (biome) {
    case BIOMES.FOREST:
      return {
        surface: BLOCKS.GRASS,
        subsurface: BLOCKS.DIRT,
        deep: BLOCKS.STONE,
      };
    case BIOMES.DESERT:
      return {
        surface: BLOCKS.SAND,
        subsurface: BLOCKS.SANDSTONE,
        deep: BLOCKS.RED_STONE,
      };
    case BIOMES.TUNDRA:
      return {
        surface: BLOCKS.SNOW,
        subsurface: BLOCKS.FROZEN_DIRT,
        deep: BLOCKS.PERMAFROST,
      };
    default:
      return {
        surface: BLOCKS.GRASS,
        subsurface: BLOCKS.DIRT,
        deep: BLOCKS.STONE,
      };
  }
}

// Determine if an ore should spawn at this position
function getOreType(x, y, z) {
  const rng = positionRNG(worldSeed, x, y, z);
  const r = rng.next();

  // Ore spawning rules based on depth
  const depth = WORLD_CONFIG.baseTerrainHeight - y;

  // Diamond: very rare, only deep
  if (depth > 20 && r < 0.002) {
    return BLOCKS.DIAMOND_ORE;
  }

  // Gold: rare, medium-deep
  if (depth > 15 && r < 0.005) {
    return BLOCKS.GOLD_ORE;
  }

  // Iron: uncommon, any depth
  if (depth > 5 && r < 0.015) {
    return BLOCKS.IRON_ORE;
  }

  // Coal: common, near surface
  if (depth > 2 && r < 0.03) {
    return BLOCKS.COAL_ORE;
  }

  return null;
}

// Add vegetation to the chunk
function addVegetation(data, positions, worldX, worldY, worldZ, sizeX, sizeY, sizeZ) {
  for (const pos of positions) {
    // Skip if outside this chunk's Y range
    if (pos.y < worldY || pos.y >= worldY + sizeY) continue;

    const rng = positionRNG(worldSeed, pos.x, pos.y, pos.z);
    const r = rng.next();

    // Tree generation
    if (r < 0.005 && canPlaceTree(pos.x, pos.z)) {
      if (pos.biome === BIOMES.FOREST) {
        // Forest trees
        const treeBlocks = generateTree(pos.x, pos.y, pos.z, 'forest', worldSeed);
        placeBlocks(data, treeBlocks, worldX, worldY, worldZ, sizeX, sizeY, sizeZ);
      } else if (pos.biome === BIOMES.TUNDRA && r < 0.003) {
        // Sparse tundra trees
        const treeBlocks = generateTree(pos.x, pos.y, pos.z, 'tundra', worldSeed);
        placeBlocks(data, treeBlocks, worldX, worldY, worldZ, sizeX, sizeY, sizeZ);
      }
    }
    // Plant generation
    else if (r < 0.03) {
      const plant = generatePlant(pos.x, pos.y, pos.z, pos.biome, worldSeed);
      if (plant) {
        placeBlocks(data, plant, worldX, worldY, worldZ, sizeX, sizeY, sizeZ);
      }
    }
  }
}

// Place blocks from vegetation into chunk data
function placeBlocks(data, blocks, worldX, worldY, worldZ, sizeX, sizeY, sizeZ) {
  for (const block of blocks) {
    // Convert world coords to local chunk coords
    const lx = block.x - worldX;
    const ly = block.y - worldY;
    const lz = block.z - worldZ;

    // Check bounds
    if (lx >= 0 && lx < sizeX && ly >= 0 && ly < sizeY && lz >= 0 && lz < sizeZ) {
      // Only place if air (use ndarray get/set)
      if (data.get(lx, ly, lz) === BLOCKS.AIR) {
        data.set(lx, ly, lz, block.block);
      }
    }
  }
}

// Queue animal spawns for chunk
function queueAnimalSpawns(worldX, worldZ, size) {
  // Defer to animal system
  setTimeout(() => {
    spawnAnimalsInChunk(worldX, worldZ, size, worldSeed);
  }, 100);
}

// Update the biome display in the UI
function updateBiomeDisplay(x, z) {
  const biome = getBiome(x, z);
  const biomeElement = document.getElementById('biome');
  if (biomeElement) {
    biomeElement.textContent = getBiomeName(biome);
  }
}
