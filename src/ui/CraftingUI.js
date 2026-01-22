import { getRecipes, getRecipe, canCraft, craft } from '../crafting/CraftingSystem.js';
import { getInventory, addToInventory, hasBlock } from '../player/PlayerSetup.js';
import { getBlockName } from '../blocks/BlockRegistry.js';

let isVisible = false;
let selectedRecipeId = null;

export function initCraftingUI() {
  const craftBtn = document.getElementById('craft-btn');
  if (craftBtn) {
    craftBtn.addEventListener('click', handleCraftButtonClick);
  }

  // Prevent interactions with the menu from locking the pointer
  const menu = document.getElementById('crafting-menu');
  if (menu) {
    ['mousedown', 'mouseup', 'click', 'wheel'].forEach(evt => {
      menu.addEventListener(evt, (e) => {
        e.stopPropagation();
      });
    });
  }
}

export function toggleCraftingUI(noa) {
  const menu = document.getElementById('crafting-menu');
  if (!menu) return;

  isVisible = !isVisible;

  if (isVisible) {
    menu.classList.add('visible');
    // Release pointer lock so user can click
    noa.container.setPointerLock(false);
    refreshRecipeList();
    updateDetails();
  } else {
    menu.classList.remove('visible');
    // Re-engage pointer lock
    noa.container.setPointerLock(true);
  }
}

export function isCraftingOpen() {
  return isVisible;
}

function refreshRecipeList() {
  const list = document.getElementById('recipe-list');
  if (!list) return;

  list.innerHTML = '';
  const recipes = getRecipes();

  recipes.forEach(recipe => {
    const el = document.createElement('div');
    el.className = 'recipe-item';
    if (recipe.id === selectedRecipeId) el.classList.add('selected');
    el.textContent = recipe.name;
    el.onclick = () => selectRecipe(recipe.id);
    list.appendChild(el);
  });
}

function selectRecipe(id) {
  selectedRecipeId = id;
  refreshRecipeList();
  updateDetails();
}

function updateDetails() {
  const nameEl = document.getElementById('recipe-name');
  const descEl = document.getElementById('recipe-desc');
  const iconEl = document.getElementById('recipe-icon');
  const ingredientsList = document.getElementById('ingredients-list');
  const craftBtn = document.getElementById('craft-btn');

  if (!selectedRecipeId) {
    nameEl.textContent = 'Select a Recipe';
    descEl.textContent = '';
    ingredientsList.innerHTML = '';
    craftBtn.disabled = true;
    return;
  }

  const recipe = getRecipe(selectedRecipeId);
  if (!recipe) return;

  nameEl.textContent = recipe.name;
  descEl.textContent = `Type: ${recipe.output.type}`;
  
  // Icon logic (simplified)
  iconEl.textContent = recipe.output.name.charAt(0);

  // Ingredients
  ingredientsList.innerHTML = '';
  const inventory = getInventory().blocks;
  let canCraftRecipe = true;

  recipe.inputs.forEach(input => {
    const el = document.createElement('div');
    const playerHas = inventory[input.block] || 0;
    const required = input.count;
    const blockName = getBlockName(input.block);

    el.className = 'ingredient';
    if (playerHas < required) {
      el.classList.add('missing');
      canCraftRecipe = false;
    }

    el.innerHTML = `<span>${blockName}</span> <span>${playerHas}/${required}</span>`;
    ingredientsList.appendChild(el);
  });

  craftBtn.disabled = !canCraftRecipe;
}

function handleCraftButtonClick() {
  if (!selectedRecipeId) return;

  const inventory = getInventory().blocks;
  
  // Perform craft logic
  const result = craft(selectedRecipeId, inventory);
  
  if (result) {
    // Add output to inventory
    // Note: If result.type is 'block', it has a block ID. If 'item', we might need logic.
    // For now, assuming result.block exists for blocks.
    if (result.type === 'block' && result.block) {
      addToInventory(result.block, result.count);
    } else {
      console.log('Crafted item:', result.name);
      // For items (tools), we might not support them in inventory yet
      // Just log it for now or assume they are 'virtual'
      alert(`Crafted ${result.name}! (Items not fully supported in inventory yet)`);
    }

    // Refresh UI
    updateDetails();
    refreshRecipeList(); // To update styles if needed
  }
}
