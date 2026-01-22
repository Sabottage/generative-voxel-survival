import { Engine } from 'noa-engine';
import { WORLD_CONFIG, PLAYER_CONFIG, BLOCKS } from './config.js';
import { registerAllBlocks } from './blocks/BlockRegistry.js';
import { setupWorldGeneration } from './world/WorldGen.js';
import { setupPlayer } from './player/PlayerSetup.js';
import { setupInputHandler } from './player/InputHandler.js';
import { initCraftingSystem } from './crafting/CraftingSystem.js';
import { initAnimalSystem } from './creatures/AnimalGenerator.js';
import { SeededRandom } from './utils/Random.js';

let noa = null;
let gameSeed = null;
let rng = null;

// Initialize the game
async function initGame(seed) {
  gameSeed = seed || Date.now();
  rng = new SeededRandom(gameSeed);

  console.log(`Initializing game with seed: ${gameSeed}`);

  // Create NOA engine instance
  // NOA will create and append its own canvas to document.body
  noa = new Engine({
    debug: true,
    showFPS: true,
    inverseY: false,
    inverseX: false,
    chunkSize: WORLD_CONFIG.chunkSize,
    blockTestDistance: PLAYER_CONFIG.reach,
    texturePath: '',
    playerHeight: PLAYER_CONFIG.height,
    playerWidth: PLAYER_CONFIG.width,
    playerStart: [0, 30, 0],  // Start at y=30, will fall to terrain at y~20
    playerAutoStep: 1,
    gravity: [0, -10, 0],
    bindings: {
      forward: 'KeyW',
      backward: 'KeyS',
      left: 'KeyA',
      right: 'KeyD',
      jump: 'Space',
      sprint: 'ShiftLeft',
    },
  });

  console.log('=== NOA CONFIG ===');
  console.log(`Chunk size (config): ${WORLD_CONFIG.chunkSize}`);

  // CRITICAL: Register blocks FIRST (before world gen needs them)
  registerAllBlocks(noa, gameSeed);

  // CRITICAL: Setup world generation listener IMMEDIATELY after blocks
  // This MUST happen before NOA starts requesting chunks!
  setupWorldGeneration(noa, gameSeed);

  // NOW set chunk distances (after listener is ready)
  noa.world.setAddRemoveDistance(4, 5);
  console.log('Chunk distances set: add=4, remove=5');

  // Setup player mesh and controls
  setupPlayer(noa);
  setupInputHandler(noa);

  // Initialize Grade 10 systems
  initCraftingSystem(gameSeed);
  initAnimalSystem(noa, gameSeed);

  // Update UI
  document.getElementById('seed-display').textContent = gameSeed;

  // Start render loop
  startRenderLoop();

  console.log('Game initialized successfully!');
}

function startRenderLoop() {
  let lastTime = performance.now();
  let frameCount = 0;
  let fpsUpdateTime = 0;
  let statsLogTime = 0;

  function update() {
    if (!noa) return;

    const now = performance.now();
    const dt = now - lastTime;
    lastTime = now;

    // Update FPS counter
    frameCount++;
    fpsUpdateTime += dt;
    if (fpsUpdateTime >= 1000) {
      document.getElementById('fps').textContent = frameCount;
      frameCount = 0;
      fpsUpdateTime = 0;
    }

    // Log NOA engine stats every 3 seconds
    statsLogTime += dt;
    if (statsLogTime >= 3000) {
      logNoaStats();
      statsLogTime = 0;
    }

    // Update position display
    const pos = noa.entities.getPosition(noa.playerEntity);
    if (pos) {
      document.getElementById('position').textContent =
        `${pos[0].toFixed(1)}, ${pos[1].toFixed(1)}, ${pos[2].toFixed(1)}`;
    }

    requestAnimationFrame(update);
  }

  update();
}

function logNoaStats() {
  if (!noa) return;

  const pos = noa.entities.getPosition(noa.playerEntity);

  console.log('=== NOA ENGINE STATS ===');
  console.log(`Player position: [${pos[0].toFixed(1)}, ${pos[1].toFixed(1)}, ${pos[2].toFixed(1)}]`);

  // Rendering stats
  const scene = noa.rendering.getScene();
  if (scene) {
    console.log(`Active meshes: ${scene.meshes.length}`);
    console.log(`Active materials: ${scene.materials.length}`);
  }
}

// DOM event handlers
document.addEventListener('DOMContentLoaded', () => {
  const startScreen = document.getElementById('start-screen');
  const startBtn = document.getElementById('start-btn');
  const seedInput = document.getElementById('seed-input');

  startBtn.addEventListener('click', async () => {
    // Get seed from input or generate random
    let seed = seedInput.value.trim();
    if (seed === '') {
      seed = Math.floor(Math.random() * 1000000);
    } else if (!isNaN(parseInt(seed))) {
      seed = parseInt(seed);
    } else {
      // Convert string seed to number using hash
      seed = hashString(seed);
    }

    // Hide start screen and activate game UI
    startScreen.style.display = 'none';
    document.getElementById('ui-overlay').classList.add('game-active');

    // Initialize game (pointer lock will be handled by InputHandler on first click)
    await initGame(seed);
  });

  // Allow Enter key to start
  seedInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      startBtn.click();
    }
  });
});

// Simple string hash function
function hashString(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash);
}

export { noa, gameSeed, rng };
