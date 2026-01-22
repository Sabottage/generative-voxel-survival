// Generative Animal System
// Grade 10 Requirement: Procedural creatures with variation
// Creates animals with varied size, speed, health, color, and temperament

import { positionRNG, SeededRandom } from '../utils/Random.js';
import { ANIMAL_CONFIG, BIOMES } from '../config.js';
import { getBiome } from '../world/BiomeGenerator.js';
import { getTerrainHeight } from '../world/TerrainGenerator.js';
import { MeshBuilder, StandardMaterial, Color3, Mesh, Vector3 } from '@babylonjs/core';

let noa = null;
let worldSeed = null;
let spawnedAnimals = new Map(); // Track spawned animals by chunk

export function initAnimalSystem(noaInstance, seed) {
  noa = noaInstance;
  worldSeed = seed;
  console.log('Animal system initialized');
}

// Spawn animals in a chunk
export function spawnAnimalsInChunk(chunkX, chunkZ, chunkSize, seed) {
  if (!noa) return;

  const chunkKey = `${chunkX},${chunkZ}`;

  // Don't spawn twice in same chunk
  if (spawnedAnimals.has(chunkKey)) return;

  const rng = positionRNG(seed, chunkX, 0, chunkZ);

  // Determine number of animals for this chunk
  const count = rng.bool(ANIMAL_CONFIG.spawnChance * 100)
    ? rng.int(1, ANIMAL_CONFIG.maxPerChunk + 1)
    : 0;

  const animals = [];

  for (let i = 0; i < count; i++) {
    // Random position within chunk
    const x = chunkX + rng.int(2, chunkSize - 2);
    const z = chunkZ + rng.int(2, chunkSize - 2);
    const biome = getBiome(x, z);
    const y = getTerrainHeight(x, z) + 1;

    // Generate animal for this biome
    const animal = generateAnimal(x, y, z, biome, seed + i);
    if (animal) {
      animals.push(animal);
      spawnAnimalEntity(animal);
    }
  }

  spawnedAnimals.set(chunkKey, animals);
}

// Generate a procedural animal
export function generateAnimal(x, y, z, biome, seed) {
  const rng = new SeededRandom(seed);

  // Get valid animal types for this biome
  const validTypes = ANIMAL_CONFIG.types[biome];
  if (!validTypes || validTypes.length === 0) return null;

  // Select animal type
  const type = rng.pick(validTypes);
  const baseAttrs = ANIMAL_CONFIG.attributes[type];

  // Generate varied attributes
  const animal = {
    type,
    position: { x, y, z },
    seed,

    // Varied size (±50% from base)
    size: baseAttrs.baseSize * rng.range(0.5, 1.5),

    // Varied speed (±30% from base)
    speed: baseAttrs.baseSpeed * rng.range(0.7, 1.3),

    // Varied health (±40% from base)
    health: Math.round(baseAttrs.baseHealth * rng.range(0.6, 1.4)),
    maxHealth: 0, // Set below

    // Procedural color
    color: generateAnimalColor(type, rng),

    // Temperament can flip with small probability
    temperament: rng.bool(0.9)
      ? baseAttrs.temperament
      : (baseAttrs.temperament === 'passive' ? 'aggressive' : 'passive'),

    // Behavior state
    state: 'idle',
    targetPos: null,
    lastUpdate: Date.now(),
  };

  animal.maxHealth = animal.health;

  return animal;
}

// Generate procedural color for an animal
function generateAnimalColor(type, rng) {
  // Base colors per animal type
  const baseColors = {
    deer: { r: 139, g: 90, b: 43 },    // Brown
    wolf: { r: 105, g: 105, b: 105 },  // Gray
    lizard: { r: 85, g: 107, b: 47 },  // Olive
    bear: { r: 101, g: 67, b: 33 },    // Dark brown
  };

  const base = baseColors[type] || { r: 128, g: 128, b: 128 };

  // Add variation (±30 per channel)
  const r = Math.max(0, Math.min(255, base.r + rng.int(-30, 31)));
  const g = Math.max(0, Math.min(255, base.g + rng.int(-30, 31)));
  const b = Math.max(0, Math.min(255, base.b + rng.int(-30, 31)));

  return { r, g, b };
}

// Spawn an animal entity in the game
function spawnAnimalEntity(animal) {
  if (!noa) return;

  try {
    // Create entity
    const eid = noa.entities.add(
      [animal.position.x, animal.position.y, animal.position.z],
      animal.size, // width
      animal.size * 1.5, // height
      null, // mesh (created below)
      [0, 0, 0], // mesh offset
      false, // collide terrain
      true // collide entities
    );

    // Create complex mesh for the animal
    const scene = noa.rendering.getScene();
    
    // Main body
    const body = MeshBuilder.CreateBox(
      `animal_body_${eid}`,
      {
        width: animal.size * 0.8,
        height: animal.size * 0.6,
        depth: animal.size * 1.2,
      },
      scene
    );
    
    // Head
    const head = MeshBuilder.CreateBox(
      `animal_head_${eid}`,
      {
        size: animal.size * 0.5,
      },
      scene
    );
    head.position.z = animal.size * 0.7;
    head.position.y = animal.size * 0.3;
    
    // Legs
    const legSize = animal.size * 0.2;
    const legHeight = animal.size * 0.4;
    const legPositions = [
      { x: 0.3, z: 0.4 }, { x: -0.3, z: 0.4 },
      { x: 0.3, z: -0.4 }, { x: -0.3, z: -0.4 }
    ];
    
    const legs = legPositions.map((pos, i) => {
      const leg = MeshBuilder.CreateBox(`animal_leg_${eid}_${i}`, {
        width: legSize, height: legHeight, depth: legSize
      }, scene);
      leg.position.set(pos.x * animal.size, -animal.size * 0.4, pos.z * animal.size);
      return leg;
    });

    // Merge all parts into one mesh
    const animalMesh = Mesh.MergeMeshes([body, head, ...legs], true, true, undefined, false, true);

    // Apply color
    const mat = new StandardMaterial(`animal_mat_${eid}`, scene);
    const color = new Color3(
      animal.color.r / 255,
      animal.color.g / 255,
      animal.color.b / 255
    );
    mat.diffuseColor = color;
    mat.specularColor = new Color3(0, 0, 0); // Matte finish
    mat.emissiveColor = color.scale(0.4); // Slight self-illumination to prevent pitch blackness
    
    animalMesh.material = mat;

    // Add mesh to entity
    noa.entities.addComponent(eid, noa.entities.names.mesh, {
      mesh: animalMesh,
      offset: [0, animal.size * 0.6, 0],
    });

    // Store animal data on entity
    animal.entityId = eid;

    // Start behavior loop
    startBehaviorLoop(animal);

  } catch (e) {
    console.warn('Could not spawn animal entity:', e.message);
  }
}

// Simple behavior loop for animals
function startBehaviorLoop(animal) {
  // Faster updates for smoother movement
  const updateInterval = 100; 

  console.log(`Started behavior loop for animal ${animal.entityId} (${animal.type})`);

  const update = () => {
    if (!noa || !animal.entityId) return;

    try {
      const pos = noa.entities.getPosition(animal.entityId);
      if (!pos) return;

      const playerPos = noa.entities.getPosition(noa.playerEntity);
      if (!playerPos) return;

      const dx = playerPos[0] - pos[0];
      const dz = playerPos[2] - pos[2];
      const distToPlayer = Math.sqrt(dx * dx + dz * dz);

      // Behavior based on temperament
      if (animal.temperament === 'passive') {
        // Flee if player is close
        if (distToPlayer < 5) {
          animal.state = 'fleeing';
          moveAway(animal, playerPos);
        } else if (animal.state === 'fleeing' && distToPlayer > 10) {
          animal.state = 'idle';
        } else {
          // Increase wander probability
          if (Math.random() < 0.2) { 
            wander(animal, pos);
          }
        }
      } else {
        // Aggressive - move toward player if close
        if (distToPlayer < 10 && distToPlayer > 2) {
          animal.state = 'chasing';
          moveToward(animal, playerPos);
        } else if (distToPlayer >= 10) {
          animal.state = 'idle';
          if (Math.random() < 0.2) {
            wander(animal, pos);
          }
        }
      }

    } catch (e) {
      // Entity might have been removed
      return;
    }

    setTimeout(update, updateInterval);
  };

  setTimeout(update, updateInterval);
}

// Movement helpers
function moveToward(animal, targetPos) {
  if (!noa || !animal.entityId) return;

  try {
    const pos = noa.entities.getPosition(animal.entityId);
    const dx = targetPos[0] - pos[0];
    const dz = targetPos[2] - pos[2];
    const dist = Math.sqrt(dx * dx + dz * dz);

    if (dist > 0.5) {
      // Significantly increased speed multiplier
      const speed = animal.speed * 0.05; 
      const vx = (dx / dist) * speed;
      const vz = (dz / dist) * speed;

      // Simple collision check could go here, for now just move
      const newX = pos[0] + vx;
      const newZ = pos[2] + vz;
      
      // Keep them on the ground
      const newY = getTerrainHeight(Math.floor(newX), Math.floor(newZ)) + 1;

      noa.entities.setPosition(animal.entityId, [newX, newY, newZ]);

      // Look at target (Y-axis rotation only to prevent tilting)
      const mesh = noa.entities.getMeshData(animal.entityId).mesh;
      if (mesh) {
        const dx = targetPos[0] - newX;
        const dz = targetPos[2] - newZ;
        mesh.rotation.y = Math.atan2(dx, dz);
        mesh.rotation.x = 0;
        mesh.rotation.z = 0;
      }
    }
  } catch (e) {}
}

function moveAway(animal, targetPos) {
  if (!noa || !animal.entityId) return;

  try {
    const pos = noa.entities.getPosition(animal.entityId);
    const dx = pos[0] - targetPos[0];
    const dz = pos[2] - targetPos[2];
    const dist = Math.sqrt(dx * dx + dz * dz);

    if (dist > 0.1) {
      const speed = animal.speed * 0.06;
      const vx = (dx / dist) * speed;
      const vz = (dz / dist) * speed;

      const newX = pos[0] + vx;
      const newZ = pos[2] + vz;
      const newY = getTerrainHeight(Math.floor(newX), Math.floor(newZ)) + 1;

      noa.entities.setPosition(animal.entityId, [newX, newY, newZ]);

      // Look away (Y-axis rotation only to prevent tilting)
      const mesh = noa.entities.getMeshData(animal.entityId).mesh;
      if (mesh) {
        const awayX = 2 * pos[0] - targetPos[0];
        const awayZ = 2 * pos[2] - targetPos[2];
        const dx = awayX - newX;
        const dz = awayZ - newZ;
        mesh.rotation.y = Math.atan2(dx, dz);
        mesh.rotation.x = 0;
        mesh.rotation.z = 0;
      }
    }
  } catch (e) {}
}

function wander(animal, currentPos) {
  if (!noa || !animal.entityId) return;

  try {
    const angle = Math.random() * Math.PI * 2;
    const dist = animal.speed * 0.1; // Larger wander steps

    const newX = currentPos[0] + Math.cos(angle) * dist;
    const newZ = currentPos[2] + Math.sin(angle) * dist;
    const newY = getTerrainHeight(Math.floor(newX), Math.floor(newZ)) + 1;

    noa.entities.setPosition(animal.entityId, [newX, newY, newZ]);

    // Rotate mesh to face movement direction (Y-axis only to prevent tilting)
    const mesh = noa.entities.getMeshData(animal.entityId).mesh;
    if (mesh) {
      // Use the angle directly since we already calculated it
      mesh.rotation.y = angle;
      mesh.rotation.x = 0;
      mesh.rotation.z = 0;
    }

  } catch (e) {}
}

// Get animal info for documentation
export function getAnimalSystemInfo() {
  return {
    description: 'Procedural creature generation with runtime variation',
    attributes: {
      size: '±50% from base (affects collision and visual)',
      speed: '±30% from base (affects movement rate)',
      health: '±40% from base (affects durability)',
      color: '±30 RGB per channel from base color',
      temperament: '10% chance to flip (passive↔aggressive)',
    },
    behaviors: {
      passive: ['idle', 'wander', 'flee from player'],
      aggressive: ['idle', 'wander', 'chase player'],
    },
    biomeAnimals: ANIMAL_CONFIG.types,
  };
}
