// Crafting System with Generative Recipes
// Grade 10 Requirement: Auto-generate 5-10 crafting recipes from material properties

import { BLOCKS, BLOCK_PROPERTIES } from '../config.js';
import { SeededRandom } from '../utils/Random.js';

let generatedRecipes = [];
let worldSeed = null;

export function initCraftingSystem(seed) {
  worldSeed = seed;
  generatedRecipes = generateRecipes(seed);
  console.log(`Crafting system initialized with ${generatedRecipes.length} generated recipes`);
}

// Generate recipes based on material properties
function generateRecipes(seed) {
  const rng = new SeededRandom(seed);
  const recipes = [];

  // Get all craftable materials
  const materials = Object.entries(BLOCK_PROPERTIES).map(([id, props]) => ({
    id: parseInt(id),
    ...props,
  }));

  // Rule 1: Tools from hard materials
  // Harder materials + stick = better tools
  for (const mat of materials) {
    if (mat.hardness >= 3 && mat.type !== 'organic') {
      // Pickaxe: good for mining
      recipes.push({
        id: `${mat.name.toLowerCase()}_pickaxe`,
        name: `${mat.name} Pickaxe`,
        inputs: [
          { block: mat.id, count: 3 },
          { block: BLOCKS.WOOD, count: 2 },
        ],
        output: {
          type: 'tool',
          name: `${mat.name} Pickaxe`,
          durability: mat.hardness * 50,
          miningSpeed: mat.hardness * 0.5,
        },
        generationRule: 'hard_material_tool',
      });

      // Sword: damage based on hardness
      if (mat.hardness >= 5) {
        recipes.push({
          id: `${mat.name.toLowerCase()}_sword`,
          name: `${mat.name} Sword`,
          inputs: [
            { block: mat.id, count: 2 },
            { block: BLOCKS.WOOD, count: 1 },
          ],
          output: {
            type: 'weapon',
            name: `${mat.name} Sword`,
            damage: mat.hardness * 2,
            durability: mat.hardness * 40,
          },
          generationRule: 'hard_material_weapon',
        });
      }
    }
  }

  // Rule 2: Processed materials
  // Raw materials can be processed into refined versions
  recipes.push({
    id: 'planks',
    name: 'Wooden Planks',
    inputs: [{ block: BLOCKS.WOOD, count: 1 }],
    output: {
      type: 'block',
      block: BLOCKS.PLANKS,
      count: 4,
    },
    generationRule: 'processing',
  });

  recipes.push({
    id: 'cobblestone',
    name: 'Cobblestone',
    inputs: [{ block: BLOCKS.STONE, count: 1 }],
    output: {
      type: 'block',
      block: BLOCKS.COBBLESTONE,
      count: 1,
    },
    generationRule: 'processing',
  });

  // Rule 3: Composite materials
  // Combining different material types
  const organics = materials.filter(m => m.type === 'organic');
  const minerals = materials.filter(m => m.type === 'mineral');

  if (organics.length > 0 && minerals.length > 0) {
    const organic = rng.pick(organics);
    const mineral = rng.pick(minerals);

    recipes.push({
      id: 'composite_block',
      name: 'Reinforced Block',
      inputs: [
        { block: organic.id, count: 2 },
        { block: mineral.id, count: 2 },
      ],
      output: {
        type: 'block',
        block: BLOCKS.STONE, // Placeholder
        count: 2,
        properties: {
          hardness: (organic.hardness + mineral.hardness) * 0.75,
        },
      },
      generationRule: 'composite',
    });
  }

  // Rule 4: Rarity-based special items
  // Rarer materials create special items
  const rareMetals = materials.filter(m => m.type === 'metal' && m.rarity >= 3);

  for (const metal of rareMetals) {
    recipes.push({
      id: `${metal.name.toLowerCase()}_ingot`,
      name: `${metal.name} Ingot`,
      inputs: [{ block: metal.id, count: 1 }],
      output: {
        type: 'item',
        name: `${metal.name} Ingot`,
        value: metal.rarity * 10,
      },
      generationRule: 'smelting',
    });
  }

  // Rule 5: Crystal items (highest tier)
  const crystals = materials.filter(m => m.type === 'crystal');

  for (const crystal of crystals) {
    recipes.push({
      id: `${crystal.name.toLowerCase()}_gem`,
      name: `${crystal.name} Gem`,
      inputs: [{ block: crystal.id, count: 1 }],
      output: {
        type: 'item',
        name: `${crystal.name} Gem`,
        value: crystal.rarity * 20,
        properties: {
          magical: true,
        },
      },
      generationRule: 'gem_cutting',
    });
  }

  return recipes;
}

// Get all generated recipes
export function getRecipes() {
  return [...generatedRecipes];
}

// Get recipe by ID
export function getRecipe(recipeId) {
  return generatedRecipes.find(r => r.id === recipeId);
}

// Check if player can craft a recipe (given inventory)
export function canCraft(recipeId, inventory) {
  const recipe = getRecipe(recipeId);
  if (!recipe) return false;

  for (const input of recipe.inputs) {
    const count = inventory[input.block] || 0;
    if (count < input.count) return false;
  }

  return true;
}

// Perform crafting (consumes inputs, returns output)
export function craft(recipeId, inventory) {
  const recipe = getRecipe(recipeId);
  if (!recipe || !canCraft(recipeId, inventory)) {
    return null;
  }

  // Consume inputs
  for (const input of recipe.inputs) {
    inventory[input.block] -= input.count;
  }

  return recipe.output;
}

// Get crafting system info for documentation
export function getCraftingSystemInfo() {
  return {
    description: 'Procedural recipe generation based on material properties',
    rules: [
      {
        name: 'Hard Material Tools',
        condition: 'hardness >= 3 && type != organic',
        output: 'Pickaxe with durability = hardness * 50',
      },
      {
        name: 'Hard Material Weapons',
        condition: 'hardness >= 5 && type != organic',
        output: 'Sword with damage = hardness * 2',
      },
      {
        name: 'Material Processing',
        condition: 'raw material',
        output: 'Refined version (e.g., Wood → Planks)',
      },
      {
        name: 'Composite Materials',
        condition: 'organic + mineral',
        output: 'Reinforced block with combined properties',
      },
      {
        name: 'Rare Metal Smelting',
        condition: 'type == metal && rarity >= 3',
        output: 'Ingot with value = rarity * 10',
      },
      {
        name: 'Gem Cutting',
        condition: 'type == crystal',
        output: 'Gem with magical properties',
      },
    ],
    materialProperties: BLOCK_PROPERTIES,
    totalRecipes: generatedRecipes.length,
    recipes: generatedRecipes.map(r => ({
      name: r.name,
      rule: r.generationRule,
    })),
  };
}
