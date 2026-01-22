// Block Registry - Register all blocks with NOA engine
// Uses procedurally generated textures (NO PNGs!)

import { BLOCKS } from '../config.js';
import { generateAllTextures } from './TextureGen.js';
import { MeshBuilder, StandardMaterial, Mesh, Vector3, Texture, Color3 } from '@babylonjs/core';

let textures = null;

export function registerAllBlocks(noa, seed) {
  // Generate all textures from seed
  textures = generateAllTextures(seed);

  console.log('Registering blocks with procedural textures...');

  // Register materials first (textures)
  registerMaterials(noa);

  // Then register blocks that use those materials
  registerBlocks(noa);

  console.log('All blocks registered successfully!');
}

function registerMaterials(noa) {
  const scene = noa.rendering.getScene();

  // Forest biome materials
  noa.registry.registerMaterial('grass', {
    textureURL: textures.grass,
  });
  noa.registry.registerMaterial('grass_side', {
    textureURL: textures.grass,
  });
  noa.registry.registerMaterial('dirt', {
    textureURL: textures.dirt,
  });
  noa.registry.registerMaterial('stone', {
    textureURL: textures.stone,
  });

  // ... (keep other registrations as is but ensure alpha is handled)
  
  // Desert biome materials
  noa.registry.registerMaterial('sand', {
    textureURL: textures.sand,
  });
  noa.registry.registerMaterial('sandstone', {
    textureURL: textures.sandstone,
  });
  noa.registry.registerMaterial('redstone', {
    textureURL: textures.redStone,
  });

  // Tundra biome materials
  noa.registry.registerMaterial('snow', {
    textureURL: textures.snow,
  });
  noa.registry.registerMaterial('frozen_dirt', {
    textureURL: textures.frozenDirt,
  });
  noa.registry.registerMaterial('permafrost', {
    textureURL: textures.permafrost,
  });

  // Vegetation materials
  noa.registry.registerMaterial('wood', {
    textureURL: textures.wood,
  });
  noa.registry.registerMaterial('leaves', {
    textureURL: textures.leaves,
    alphaTest: 0.1,
  });
  noa.registry.registerMaterial('cactus', {
    textureURL: textures.cactus,
  });
  
  // Special handling for flowers to ensure transparency
  noa.registry.registerMaterial('flower_red', {
    textureURL: textures.flowerRed,
    alphaTest: 0.1,
  });
  noa.registry.registerMaterial('flower_yellow', {
    textureURL: textures.flowerYellow,
    alphaTest: 0.1,
  });

  // Ore materials
  noa.registry.registerMaterial('coal_ore', {
    textureURL: textures.coalOre,
  });
  noa.registry.registerMaterial('iron_ore', {
    textureURL: textures.ironOre,
  });
  noa.registry.registerMaterial('gold_ore', {
    textureURL: textures.goldOre,
  });
  noa.registry.registerMaterial('diamond_ore', {
    textureURL: textures.diamondOre,
  });

  // Water material
  noa.registry.registerMaterial('water', {
    textureURL: textures.water,
    alpha: 0.7,
  });
}

// Helper to create a crossed-plane mesh for plants
function createPlantMesh(noa, materialName, name) {
  const scene = noa.rendering.getScene();
  const mesh = new Mesh(name, scene);
  
  // Create two planes crossing each other
  const p1 = MeshBuilder.CreatePlane('p1', { size: 1, sideOrientation: Mesh.DOUBLESIDE }, scene);
  const p2 = MeshBuilder.CreatePlane('p2', { size: 1, sideOrientation: Mesh.DOUBLESIDE }, scene);
  
  // Position so they sit on the ground (bottom at 0)
  p1.position.y = 0.5;
  p2.position.y = 0.5;
  
  // Rotate second plane
  p2.rotation.y = Math.PI / 2;
  
  // Merge them
  const merged = Mesh.MergeMeshes([p1, p2], true);
  
  // Map material name to texture key (snake_case -> camelCase)
  const textureMap = {
    'flower_red': 'flowerRed',
    'flower_yellow': 'flowerYellow',
    'leaves': 'leaves' // shrub uses leaves texture
  };
  
  const textureKey = textureMap[materialName];
  const textureUrl = textures[textureKey];

  if (textureUrl) {
    const mat = new StandardMaterial(name + '_mat', scene);
    // CRITICAL: Disable backface culling so it's visible from all sides
    mat.backFaceCulling = false;

    // CRITICAL: Handle transparency correctly (Alpha Test mode = 2)
    mat.transparencyMode = 2; // Material.MATERIAL_ALPHATEST
    mat.alphaCutOff = 0.4;

    mat.diffuseTexture = new Texture(textureUrl, scene);
    mat.diffuseTexture.hasAlpha = true;
    mat.useAlphaFromDiffuseTexture = true;

    mat.specularColor = new Color3(0, 0, 0); // No shine
    mat.emissiveColor = new Color3(0.6, 0.6, 0.6); // Ambient light for plants

    merged.material = mat;
  } else {
    console.warn(`Texture not found for ${materialName} (key: ${textureKey})`);
  }
  
  // NOA needs a mesh that it can use as a template
  return merged;
}

function registerBlocks(noa) {
  // AIR (ID 0) is automatically registered by NOA

  // GRASS - Forest surface block
  noa.registry.registerBlock(BLOCKS.GRASS, {
    material: ['grass', 'dirt', 'grass_side', 'grass_side', 'grass_side', 'grass_side'],
    opaque: true,
    solid: true,
  });

  // DIRT - Forest subsurface
  noa.registry.registerBlock(BLOCKS.DIRT, {
    material: ['dirt', 'dirt', 'dirt', 'dirt', 'dirt', 'dirt'],
    opaque: true,
    solid: true,
  });

  // STONE - Forest deep / universal
  noa.registry.registerBlock(BLOCKS.STONE, {
    material: 'stone',
    opaque: true,
    solid: true,
  });

  // SAND - Desert surface
  noa.registry.registerBlock(BLOCKS.SAND, {
    material: 'sand',
    opaque: true,
    solid: true,
  });

  // SANDSTONE - Desert subsurface
  noa.registry.registerBlock(BLOCKS.SANDSTONE, {
    material: 'sandstone',
    opaque: true,
    solid: true,
  });

  // RED_STONE - Desert deep
  noa.registry.registerBlock(BLOCKS.RED_STONE, {
    material: 'redstone',
    opaque: true,
    solid: true,
  });

  // SNOW - Tundra surface
  noa.registry.registerBlock(BLOCKS.SNOW, {
    material: 'snow',
    opaque: true,
    solid: true,
  });

  // FROZEN_DIRT - Tundra subsurface
  noa.registry.registerBlock(BLOCKS.FROZEN_DIRT, {
    material: 'frozen_dirt',
    opaque: true,
    solid: true,
  });

  // PERMAFROST - Tundra deep
  noa.registry.registerBlock(BLOCKS.PERMAFROST, {
    material: 'permafrost',
    opaque: true,
    solid: true,
  });

  // WOOD - Tree trunks
  noa.registry.registerBlock(BLOCKS.WOOD, {
    material: 'wood',
    opaque: true,
    solid: true,
  });

  // LEAVES - Tree foliage
  noa.registry.registerBlock(BLOCKS.LEAVES, {
    material: 'leaves',
    opaque: false,
    solid: true,
  });

  // CACTUS - Desert plant
  noa.registry.registerBlock(BLOCKS.CACTUS, {
    material: 'cactus',
    opaque: true,
    solid: true,
  });

  // Create meshes for plants
  const redFlowerMesh = createPlantMesh(noa, 'flower_red', 'red_flower_mesh');
  const yellowFlowerMesh = createPlantMesh(noa, 'flower_yellow', 'yellow_flower_mesh');
  const shrubMesh = createPlantMesh(noa, 'leaves', 'shrub_mesh');

  // FLOWER_RED
  noa.registry.registerBlock(BLOCKS.FLOWER_RED, {
    blockMesh: redFlowerMesh,
    opaque: false,
    solid: false,
  });

  // FLOWER_YELLOW
  noa.registry.registerBlock(BLOCKS.FLOWER_YELLOW, {
    blockMesh: yellowFlowerMesh,
    opaque: false,
    solid: false,
  });

  // SHRUB
  noa.registry.registerBlock(BLOCKS.SHRUB, {
    blockMesh: shrubMesh,
    opaque: false,
    solid: false,
  });

  // ORE BLOCKS
  noa.registry.registerBlock(BLOCKS.COAL_ORE, {
    material: 'coal_ore',
    opaque: true,
    solid: true,
  });

  noa.registry.registerBlock(BLOCKS.IRON_ORE, {
    material: 'iron_ore',
    opaque: true,
    solid: true,
  });

  noa.registry.registerBlock(BLOCKS.GOLD_ORE, {
    material: 'gold_ore',
    opaque: true,
    solid: true,
  });

  noa.registry.registerBlock(BLOCKS.DIAMOND_ORE, {
    material: 'diamond_ore',
    opaque: true,
    solid: true,
  });

  // WATER - Semi-transparent liquid
  noa.registry.registerBlock(BLOCKS.WATER, {
    material: 'water',
    opaque: false,
    solid: false,
    fluid: true,
  });

  // PLANKS - Crafted wood
  noa.registry.registerBlock(BLOCKS.PLANKS, {
    material: 'wood', // Reuse wood texture
    opaque: true,
    solid: true,
  });

  // COBBLESTONE - Broken stone
  noa.registry.registerBlock(BLOCKS.COBBLESTONE, {
    material: 'stone', // Reuse stone texture
    opaque: true,
    solid: true,
  });
}

// Get block name for UI
export function getBlockName(blockId) {
  const names = {
    [BLOCKS.AIR]: 'Air',
    [BLOCKS.GRASS]: 'Grass',
    [BLOCKS.DIRT]: 'Dirt',
    [BLOCKS.STONE]: 'Stone',
    [BLOCKS.SAND]: 'Sand',
    [BLOCKS.SANDSTONE]: 'Sandstone',
    [BLOCKS.RED_STONE]: 'Red Stone',
    [BLOCKS.SNOW]: 'Snow',
    [BLOCKS.FROZEN_DIRT]: 'Frozen Dirt',
    [BLOCKS.PERMAFROST]: 'Permafrost',
    [BLOCKS.WOOD]: 'Wood',
    [BLOCKS.LEAVES]: 'Leaves',
    [BLOCKS.CACTUS]: 'Cactus',
    [BLOCKS.FLOWER_RED]: 'Red Flower',
    [BLOCKS.FLOWER_YELLOW]: 'Yellow Flower',
    [BLOCKS.SHRUB]: 'Shrub',
    [BLOCKS.COAL_ORE]: 'Coal Ore',
    [BLOCKS.IRON_ORE]: 'Iron Ore',
    [BLOCKS.GOLD_ORE]: 'Gold Ore',
    [BLOCKS.DIAMOND_ORE]: 'Diamond Ore',
    [BLOCKS.WATER]: 'Water',
    [BLOCKS.PLANKS]: 'Planks',
    [BLOCKS.COBBLESTONE]: 'Cobblestone',
  };
  return names[blockId] || 'Unknown';
}
