// Player Setup
// Creates Minecraft-style player mesh and initializes player entity

import { PLAYER_CONFIG, BLOCKS } from '../config.js';
import { MeshBuilder, StandardMaterial, Color3, Vector3 } from '@babylonjs/core';

let noaRef = null;
let playerMeshes = null;
let animationTime = 0;

export function getPlayerMeshRoot() {
  return playerMeshes ? playerMeshes.body : null;
}

export function setupPlayer(noa) {
  noaRef = noa;
  const scene = noa.rendering.getScene();

  // Minecraft Steve proportions (1 block = 1 unit, Steve is ~1.8 blocks tall)
  // Head: 8x8x8 pixels = 0.5x0.5x0.5 units
  // Body: 8x12x4 pixels = 0.5x0.75x0.25 units
  // Arms: 4x12x4 pixels = 0.25x0.75x0.25 units
  // Legs: 4x12x4 pixels = 0.25x0.75x0.25 units
  const headSize = 0.5;
  const bodyW = 0.5, bodyH = 0.75, bodyD = 0.25;
  const armW = 0.25, armH = 0.75, armD = 0.25;
  const legW = 0.25, legH = 0.75, legD = 0.25;

  // === MATERIALS ===
  const skinMat = new StandardMaterial('skin', scene);
  skinMat.diffuseColor = new Color3(0.85, 0.7, 0.55);
  skinMat.emissiveColor = new Color3(0.2, 0.15, 0.1);
  skinMat.specularColor = new Color3(0.1, 0.1, 0.1);

  const shirtMat = new StandardMaterial('shirt', scene);
  shirtMat.diffuseColor = new Color3(0.0, 0.7, 0.7);
  shirtMat.emissiveColor = new Color3(0.0, 0.2, 0.2);
  shirtMat.specularColor = new Color3(0.1, 0.1, 0.1);

  const pantsMat = new StandardMaterial('pants', scene);
  pantsMat.diffuseColor = new Color3(0.15, 0.15, 0.5);
  pantsMat.emissiveColor = new Color3(0.05, 0.05, 0.15);
  pantsMat.specularColor = new Color3(0.1, 0.1, 0.1);

  // Create body (torso)
  const body = MeshBuilder.CreateBox('steve-body', { width: bodyW, height: bodyH, depth: bodyD }, scene);
  body.material = shirtMat;
  body.isPickable = false;

  // Create head
  const head = MeshBuilder.CreateBox('steve-head', { width: headSize, height: headSize, depth: headSize }, scene);
  head.material = skinMat;
  head.isPickable = false;

  // Create arms - pivot at shoulder (top of arm)
  const rightArm = MeshBuilder.CreateBox('steve-rarm', { width: armW, height: armH, depth: armD }, scene);
  rightArm.material = skinMat;
  rightArm.isPickable = false;
  rightArm.setPivotPoint(new Vector3(0, armH / 2, 0)); // Pivot at shoulder

  const leftArm = MeshBuilder.CreateBox('steve-larm', { width: armW, height: armH, depth: armD }, scene);
  leftArm.material = skinMat;
  leftArm.isPickable = false;
  leftArm.setPivotPoint(new Vector3(0, armH / 2, 0)); // Pivot at shoulder

  // Create legs - pivot at hip (top of leg)
  const rightLeg = MeshBuilder.CreateBox('steve-rleg', { width: legW, height: legH, depth: legD }, scene);
  rightLeg.material = pantsMat;
  rightLeg.isPickable = false;
  rightLeg.setPivotPoint(new Vector3(0, legH / 2, 0)); // Pivot at hip

  const leftLeg = MeshBuilder.CreateBox('steve-lleg', { width: legW, height: legH, depth: legD }, scene);
  leftLeg.material = pantsMat;
  leftLeg.isPickable = false;
  leftLeg.setPivotPoint(new Vector3(0, legH / 2, 0)); // Pivot at hip

  // Register all meshes with NOA's rendering system
  const allMeshes = [body, head, rightArm, leftArm, rightLeg, leftLeg];
  const playerPos = noa.entities.getPosition(noa.playerEntity);
  allMeshes.forEach(mesh => {
    mesh.alwaysSelectAsActiveMesh = true;
    mesh.isVisible = true;
    mesh.setEnabled(true);
    noa.rendering.addMeshToScene(mesh, false, playerPos);
  });

  // Store mesh references and dimension info
  playerMeshes = {
    body, head, rightArm, leftArm, rightLeg, leftLeg,
    // Offsets for positioning
    headOffsetY: bodyH / 2 + headSize / 2,
    armOffsetX: bodyW / 2 + armW / 2,
    armOffsetY: bodyH / 2 - armH / 2, // Arms hang from shoulders
    legOffsetX: legW / 2 + 0.02, // Small gap between legs
    legOffsetY: -bodyH / 2, // Legs attach at bottom of body
  };

  // Start hidden (first-person mode)
  setPlayerVisible(false);

  // Setup render loop to position all body parts
  scene.registerBeforeRender(() => {
    updatePlayerModel();
  });

  // Configure player movement
  const movement = noa.entities.getMovement(noa.playerEntity);
  if (movement) {
    movement.maxSpeed = PLAYER_CONFIG.speed;
    movement.moveForce = PLAYER_CONFIG.speed * 15;
    movement.airMoveForce = PLAYER_CONFIG.speed * 5;
    movement.jumpImpulse = PLAYER_CONFIG.jumpForce;
  }

  // Initialize systems
  initInventory(noa);
  initHotbar();

  console.log('Player setup complete');
}

// Update all body parts to follow the player entity
function updatePlayerModel() {
  if (!playerMeshes || !noaRef) return;

  const { body, head, rightArm, leftArm, rightLeg, leftLeg } = playerMeshes;
  const { headOffsetY, armOffsetX, armOffsetY, legOffsetX, legOffsetY } = playerMeshes;

  // Get player's LOCAL render position (already converted by NOA)
  const posDat = noaRef.entities.getPositionData(noaRef.playerEntity);
  if (!posDat || !posDat._renderPosition) return;

  const rpos = posDat._renderPosition;
  const px = rpos[0];
  const py = rpos[1];
  const pz = rpos[2];

  // Get camera heading (horizontal rotation) to rotate body
  const heading = noaRef.camera.heading; // Radians, 0 = +Z, increases counter-clockwise

  // Body center Y position (feet at py, body center above)
  const legH = 0.75;
  const bodyH = 0.75;
  const feetY = py;
  const bodyCenterY = feetY + legH + bodyH / 2;

  // Position body at center
  body.position.set(px, bodyCenterY, pz);
  body.rotation.y = heading;

  // Position head on top of body
  head.position.set(px, bodyCenterY + headOffsetY, pz);
  head.rotation.y = heading;

  // Calculate arm and leg positions with rotation
  // Arms attach at shoulders (sides of body, top)
  const cosH = Math.cos(heading);
  const sinH = Math.sin(heading);

  // Right arm position (offset to the right side, rotated by heading)
  const rArmX = px + armOffsetX * cosH;
  const rArmZ = pz - armOffsetX * sinH;
  rightArm.position.set(rArmX, bodyCenterY + armOffsetY, rArmZ);
  rightArm.rotation.y = heading;

  // Left arm position
  const lArmX = px - armOffsetX * cosH;
  const lArmZ = pz + armOffsetX * sinH;
  leftArm.position.set(lArmX, bodyCenterY + armOffsetY, lArmZ);
  leftArm.rotation.y = heading;

  // Right leg position
  const rLegX = px + legOffsetX * cosH;
  const rLegZ = pz - legOffsetX * sinH;
  rightLeg.position.set(rLegX, bodyCenterY + legOffsetY, rLegZ);
  rightLeg.rotation.y = heading;

  // Left leg position
  const lLegX = px - legOffsetX * cosH;
  const lLegZ = pz + legOffsetX * sinH;
  leftLeg.position.set(lLegX, bodyCenterY + legOffsetY, lLegZ);
  leftLeg.rotation.y = heading;

  // Walk animation - rotate limbs around X axis (forward/back swing)
  const physBody = noaRef.entities.getPhysicsBody(noaRef.playerEntity);
  if (physBody) {
    const vel = physBody.velocity;
    const speed = Math.sqrt(vel[0] * vel[0] + vel[2] * vel[2]);

    if (speed > 0.3) {
      // Animation speed scales with movement speed
      animationTime += speed * 0.12;

      // Swing angle (in radians) - about 45 degrees max swing
      const swingAngle = Math.sin(animationTime) * 0.7;

      // Arms and legs swing opposite (like walking)
      rightArm.rotation.x = swingAngle;
      leftArm.rotation.x = -swingAngle;
      rightLeg.rotation.x = -swingAngle;
      leftLeg.rotation.x = swingAngle;
    } else {
      // Smoothly return to neutral when stopped
      animationTime *= 0.85;
      const decaySwing = Math.sin(animationTime) * 0.7;
      rightArm.rotation.x = decaySwing * 0.3;
      leftArm.rotation.x = -decaySwing * 0.3;
      rightLeg.rotation.x = -decaySwing * 0.3;
      leftLeg.rotation.x = decaySwing * 0.3;
    }
  }
}

// Toggle player body visibility (for first/third person modes)
export function setPlayerVisible(visible) {
  if (!playerMeshes) return;
  const v = visible ? 1 : 0;
  playerMeshes.body.visibility = v;
  playerMeshes.head.visibility = v;
  playerMeshes.rightArm.visibility = v;
  playerMeshes.leftArm.visibility = v;
  playerMeshes.rightLeg.visibility = v;
  playerMeshes.leftLeg.visibility = v;
}

// Player inventory
const inventory = {
  blocks: {},
  selectedSlot: 0,
  hotbar: [
    BLOCKS.GRASS, BLOCKS.DIRT, BLOCKS.STONE, BLOCKS.SAND,
    BLOCKS.WOOD, BLOCKS.LEAVES, BLOCKS.SNOW, BLOCKS.CACTUS, BLOCKS.COBBLESTONE,
  ],
};

function initInventory() {
  inventory.blocks[BLOCKS.GRASS] = 64;
  inventory.blocks[BLOCKS.DIRT] = 64;
  inventory.blocks[BLOCKS.STONE] = 64;
  inventory.blocks[BLOCKS.SAND] = 32;
  inventory.blocks[BLOCKS.WOOD] = 32;
  inventory.blocks[BLOCKS.LEAVES] = 32;
  inventory.blocks[BLOCKS.SNOW] = 32;
  inventory.blocks[BLOCKS.CACTUS] = 16;
  inventory.blocks[BLOCKS.COBBLESTONE] = 32;
}

function initHotbar() {
  const hotbarElement = document.getElementById('hotbar');
  if (!hotbarElement) return;
  hotbarElement.innerHTML = '';

  for (let i = 0; i < 9; i++) {
    const slot = document.createElement('div');
    slot.className = 'hotbar-slot' + (i === inventory.selectedSlot ? ' selected' : '');
    slot.dataset.slot = i;
    const blockId = inventory.hotbar[i];
    const count = inventory.blocks[blockId] || 0;
    slot.innerHTML = `<span class="slot-num">${i + 1}</span><span class="slot-count">${count > 0 ? count : ''}</span>`;
    hotbarElement.appendChild(slot);
  }
}

export function updateHotbar() {
  const slots = document.querySelectorAll('.hotbar-slot');
  slots.forEach((slot, i) => {
    slot.classList.toggle('selected', i === inventory.selectedSlot);
    const blockId = inventory.hotbar[i];
    const count = inventory.blocks[blockId] || 0;
    const countSpan = slot.querySelector('.slot-count');
    if (countSpan) countSpan.textContent = count > 0 ? count : '';
  });
}

export function getSelectedBlock() { return inventory.hotbar[inventory.selectedSlot]; }
export function selectSlot(slot) { if (slot >= 0 && slot < 9) { inventory.selectedSlot = slot; updateHotbar(); } }
export function addToInventory(blockId, count = 1) { inventory.blocks[blockId] = (inventory.blocks[blockId] || 0) + count; updateHotbar(); }
export function removeFromInventory(blockId, count = 1) { if ((inventory.blocks[blockId] || 0) >= count) { inventory.blocks[blockId] -= count; updateHotbar(); return true; } return false; }
export function hasBlock(blockId, count = 1) { return (inventory.blocks[blockId] || 0) >= count; }
export function getInventory() { return inventory; }
