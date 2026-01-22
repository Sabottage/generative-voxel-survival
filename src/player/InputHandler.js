// Input Handler
// Handles player input for block interaction and hotbar selection

import { BLOCKS, PLAYER_CONFIG } from '../config.js';
import {
  getSelectedBlock,
  selectSlot,
  addToInventory,
  removeFromInventory,
  hasBlock,
  getPlayerMeshRoot,
  setPlayerVisible,
} from './PlayerSetup.js';
import { initCraftingUI, toggleCraftingUI, isCraftingOpen } from '../ui/CraftingUI.js';

let noa = null;

// Camera mode: 0 = first-person, 1 = third-person
let cameraMode = 0;

export function setupInputHandler(noaInstance) {
  noa = noaInstance;

  // Initialize UI
  initCraftingUI();

  // Jump ground check
  setupJumpControl();

  // Block interaction
  setupBlockInteraction();

  // Hotbar selection
  setupHotbarControls();

  // Mouse controls
  setupMouseControls();

  // Camera perspective toggle
  setupCameraControls();

  // Crafting menu toggle
  setupCraftingControls();

  // Hide player in first-person mode initially
  setPlayerVisible(false);

  console.log('Input handler setup complete');
}

function setupCraftingControls() {
  noa.inputs.bind('crafting', 'KeyE');
  noa.inputs.down.on('crafting', () => {
    toggleCraftingUI(noa);
  });
}

function setupJumpControl() {
  // Prevent infinite jumping - only allow jump when on ground
  noa.inputs.down.on('jump', () => {
    const body = noa.entities.getPhysicsBody(noa.playerEntity);
    if (!body) return;
    // atRestY < 0 means resting on surface below (on ground)
    // If not on ground, cancel the jump
    if (body.atRestY >= 0) {
      body.velocity[1] = Math.max(0, body.velocity[1]);
    }
  });
}

function setupBlockInteraction() {
  // Left click - break block
  noa.inputs.down.on('fire', () => {
    if (isCraftingOpen()) return;
    if (!noa.container.hasPointerLock) return;

    const result = noa.targetedBlock;
    if (result) {
      const [x, y, z] = result.position;
      const blockId = noa.world.getBlockID(x, y, z);

      // Don't break bedrock or water
      if (blockId === BLOCKS.AIR || y === 0) return;

      // Break block
      noa.world.setBlockID(x, y, z, BLOCKS.AIR);

      // Add to inventory (if solid block)
      if (blockId !== BLOCKS.WATER) {
        addToInventory(blockId, 1);
      }
    }
  });

  // Right click - place block
  noa.inputs.down.on('alt-fire', () => {
    if (isCraftingOpen()) return;
    if (!noa.container.hasPointerLock) return;

    const result = noa.targetedBlock;
    if (result) {
      const [x, y, z] = result.adjacent;
      const blockToPlace = getSelectedBlock();

      // Check if we have the block
      if (!hasBlock(blockToPlace, 1)) return;

      // Check if position is valid (not inside player)
      const playerPos = noa.entities.getPosition(noa.playerEntity);
      const px = Math.floor(playerPos[0]);
      const py = Math.floor(playerPos[1]);
      const pz = Math.floor(playerPos[2]);

      // Don't place inside player
      if (x === px && z === pz && (y === py || y === py + 1)) {
        return;
      }

      // Place block
      noa.world.setBlockID(x, y, z, blockToPlace);
      removeFromInventory(blockToPlace, 1);
    }
  });

  // Bind fire buttons
  noa.inputs.bind('fire', 'mouse-left');
  noa.inputs.bind('alt-fire', 'mouse-right');
}

function setupHotbarControls() {
  // Number keys 1-9 for hotbar slots
  for (let i = 1; i <= 9; i++) {
    noa.inputs.bind(`slot${i}`, `Digit${i}`);
    noa.inputs.down.on(`slot${i}`, () => {
      selectSlot(i - 1);
    });
  }
}

function setupMouseControls() {
  // Mouse scroll for slot selection
  const container = document.getElementById('game-container');

  container.addEventListener('wheel', (e) => {
    if (!noa.container.hasPointerLock) return;

    e.preventDefault();

    let currentSlot = 0;
    const slots = document.querySelectorAll('.hotbar-slot');
    slots.forEach((slot, i) => {
      if (slot.classList.contains('selected')) {
        currentSlot = i;
      }
    });

    if (e.deltaY > 0) {
      // Scroll down - next slot
      selectSlot((currentSlot + 1) % 9);
    } else {
      // Scroll up - previous slot
      selectSlot((currentSlot + 8) % 9);
    }
  }, { passive: false });

  // Pointer lock handling - click to get control via NOA's API
  container.addEventListener('click', () => {
    if (!noa.container.hasPointerLock) {
      noa.container.setPointerLock(true);
    }
  });

  // Also listen on NOA's canvas element
  const noaCanvas = noa.container.canvas;
  if (noaCanvas) {
    noaCanvas.addEventListener('click', () => {
      if (!noa.container.hasPointerLock) {
        noa.container.setPointerLock(true);
      }
    });
  }

  document.addEventListener('pointerlockchange', () => {
    const crosshair = document.getElementById('crosshair');
    if (crosshair) {
      crosshair.style.display = document.pointerLockElement ? 'block' : 'none';
    }
  });
}

// Get block reach distance
export function getReachDistance() {
  return PLAYER_CONFIG.reach;
}

// Setup camera perspective controls
function setupCameraControls() {
  // F5 key to toggle camera perspective
  document.addEventListener('keydown', (e) => {
    if (e.code === 'F5') {
      e.preventDefault(); // Prevent browser refresh!

      cameraMode = (cameraMode + 1) % 2;

      if (cameraMode === 0) {
        // First-person
        noa.camera.zoomDistance = 0;
        setPlayerVisible(false);
        console.log('Camera: First-Person');
      } else {
        // Third-person
        noa.camera.zoomDistance = 8;
        setPlayerVisible(true);
        console.log('Camera: Third-Person');
      }
    }
  });
}

// Export camera mode for external use
export function getCameraMode() {
  return cameraMode;
}
