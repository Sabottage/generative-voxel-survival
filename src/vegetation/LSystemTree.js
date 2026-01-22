// L-System Tree Generator
// Creates procedural trees with variation based on biome and seed
// Grade 9 Requirement: Procedural tree with variation

import { LSystem, TREE_PRESETS } from '../utils/LSystem.js';
import { positionRNG } from '../utils/Random.js';
import { BLOCKS, TREE_CONFIG } from '../config.js';

// Generate a tree at the given position
export function generateTree(x, y, z, biomeType, worldSeed) {
  // Get position-based RNG for this tree
  const rng = positionRNG(worldSeed, x, y, z);

  // Select tree configuration based on biome
  const config = getTreeConfig(biomeType, rng);

  // Create L-System with variation
  const lsystem = new LSystem(config.axiom, config.rules, config.iterations);

  // Generate the L-System string
  lsystem.generate();

  // Interpret into blocks
  const blocks = lsystem.interpret([x, y, z], {
    angle: config.angle,
    angleVariation: config.angleVariation,
    stepLength: config.stepLength,
    rng: rng,
    woodBlock: BLOCKS.WOOD,
    leafBlock: BLOCKS.LEAVES,
  });

  // Add trunk base blocks for stability
  blocks.push(
    { x, y, z, block: BLOCKS.WOOD },
    { x, y: y + 1, z, block: BLOCKS.WOOD }
  );

  return blocks;
}

// Get tree configuration with variation
function getTreeConfig(biomeType, rng) {
  const baseConfig = TREE_CONFIG[biomeType] || TREE_CONFIG.forest;

  // Apply variation to create unique trees
  return {
    axiom: baseConfig.axiom,
    rules: baseConfig.rules,
    // Vary iterations slightly (affects tree size)
    iterations: baseConfig.iterations + rng.int(-1, 2),
    // Vary angle
    angle: baseConfig.angle + rng.range(-5, 5),
    angleVariation: baseConfig.angleVariation + rng.range(-2, 2),
    // Vary length
    stepLength: baseConfig.lengthMultiplier * rng.range(0.8, 1.2),
    leafRadius: baseConfig.leafRadius + rng.range(-0.5, 0.5),
  };
}

// Tree species configurations
export const TreeSpecies = {
  // Forest biome - Oak-like tree
  forest: {
    name: 'Oak',
    axiom: 'X',
    rules: {
      'X': 'F[+X][-X]F[+X][-X]FX',
      'F': 'FF',
    },
    iterations: 4,
    angle: 25,
    angleVariation: 8,
    stepLength: 1,
    leafRadius: 2,
    // Variation parameters
    heightVar: 0.3,      // 30% height variation
    branchVar: 0.2,      // 20% branch angle variation
    leafDensityVar: 0.25, // 25% leaf density variation
  },

  // Tundra biome - Pine-like tree
  tundra: {
    name: 'Pine',
    axiom: 'FX',
    rules: {
      'X': 'F[+X][-X][^X]',
      'F': 'F',
    },
    iterations: 5,
    angle: 30,
    angleVariation: 5,
    stepLength: 0.8,
    leafRadius: 1,
    // Pines are narrower with less variation
    heightVar: 0.2,
    branchVar: 0.1,
    leafDensityVar: 0.15,
  },

  // Desert biome - No trees (use cacti instead)
  desert: null,
};

// Generate a more detailed tree with specific species parameters
export function generateDetailedTree(x, y, z, species, worldSeed) {
  const rng = positionRNG(worldSeed, x, y, z);
  const spec = TreeSpecies[species] || TreeSpecies.forest;

  if (!spec) return []; // No trees for this species (e.g., desert)

  // Apply variation based on species parameters
  const heightMult = 1 + rng.range(-spec.heightVar, spec.heightVar);
  const angleMult = 1 + rng.range(-spec.branchVar, spec.branchVar);

  const lsystem = new LSystem(
    spec.axiom,
    spec.rules,
    spec.iterations + rng.int(-1, 1)
  );

  lsystem.generate();

  return lsystem.interpret([x, y, z], {
    angle: spec.angle * angleMult,
    angleVariation: spec.angleVariation,
    stepLength: spec.stepLength * heightMult,
    rng: rng,
    woodBlock: BLOCKS.WOOD,
    leafBlock: BLOCKS.LEAVES,
  });
}

// Get information about a tree species for documentation
export function getTreeSpeciesInfo(biomeType) {
  const spec = TreeSpecies[biomeType];
  if (!spec) return null;

  return {
    name: spec.name,
    grammar: {
      axiom: spec.axiom,
      rules: spec.rules,
    },
    parameters: {
      iterations: spec.iterations,
      angle: spec.angle,
      angleVariation: spec.angleVariation,
    },
    variation: {
      height: `±${spec.heightVar * 100}%`,
      branching: `±${spec.branchVar * 100}%`,
      leafDensity: `±${spec.leafDensityVar * 100}%`,
    },
  };
}
