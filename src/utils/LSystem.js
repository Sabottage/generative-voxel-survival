// L-System Implementation for Procedural Tree Generation
// Based on Lindenmayer System grammar

export class LSystem {
  constructor(axiom, rules, iterations = 4) {
    this.axiom = axiom;
    this.rules = rules;
    this.iterations = iterations;
    this.result = null;
  }

  // Generate the L-system string
  generate() {
    let current = this.axiom;

    for (let i = 0; i < this.iterations; i++) {
      let next = '';
      for (const char of current) {
        next += this.rules[char] || char;
      }
      current = next;
    }

    this.result = current;
    return this.result;
  }

  // Interpret the L-system string and place blocks
  interpret(startPos, options = {}) {
    const {
      angle = 25,
      angleVariation = 5,
      stepLength = 1,
      rng = null, // SeededRandom instance for variation
      woodBlock = 10,
      leafBlock = 11,
    } = options;

    if (!this.result) {
      this.generate();
    }

    const blocks = [];
    const stack = [];

    // Current state: position and direction
    let pos = [...startPos];
    let dir = [0, 1, 0]; // Start pointing up
    let right = [1, 0, 0];
    let forward = [0, 0, 1];

    for (const char of this.result) {
      switch (char) {
        case 'F': // Move forward and place wood
          blocks.push({
            x: Math.round(pos[0]),
            y: Math.round(pos[1]),
            z: Math.round(pos[2]),
            block: woodBlock
          });
          // Move in current direction
          pos[0] += dir[0] * stepLength;
          pos[1] += dir[1] * stepLength;
          pos[2] += dir[2] * stepLength;
          break;

        case '+': // Rotate right (positive yaw)
          {
            const a = degToRad(angle + (rng ? rng.range(-angleVariation, angleVariation) : 0));
            this.rotateYaw(dir, right, forward, a);
          }
          break;

        case '-': // Rotate left (negative yaw)
          {
            const a = degToRad(-(angle + (rng ? rng.range(-angleVariation, angleVariation) : 0)));
            this.rotateYaw(dir, right, forward, a);
          }
          break;

        case '^': // Pitch up
          {
            const a = degToRad(angle + (rng ? rng.range(-angleVariation, angleVariation) : 0));
            this.rotatePitch(dir, right, forward, a);
          }
          break;

        case '&': // Pitch down
          {
            const a = degToRad(-(angle + (rng ? rng.range(-angleVariation, angleVariation) : 0)));
            this.rotatePitch(dir, right, forward, a);
          }
          break;

        case '\\': // Roll right
          {
            const a = degToRad(angle);
            this.rotateRoll(dir, right, forward, a);
          }
          break;

        case '/': // Roll left
          {
            const a = degToRad(-angle);
            this.rotateRoll(dir, right, forward, a);
          }
          break;

        case '[': // Push state (start branch)
          stack.push({
            pos: [...pos],
            dir: [...dir],
            right: [...right],
            forward: [...forward]
          });
          break;

        case ']': // Pop state (end branch) and add leaves
          if (stack.length > 0) {
            // Add leaves at branch end
            blocks.push(...this.generateLeaves(pos, leafBlock, rng ? rng.range(1, 3) : 2));

            const state = stack.pop();
            pos = state.pos;
            dir = state.dir;
            right = state.right;
            forward = state.forward;
          }
          break;

        case 'X': // Placeholder - usually expanded by rules
          break;

        case 'L': // Place leaf
          blocks.push({
            x: Math.round(pos[0]),
            y: Math.round(pos[1]),
            z: Math.round(pos[2]),
            block: leafBlock
          });
          break;
      }
    }

    // Add leaves at the top if we ended without branches
    if (stack.length === 0) {
      blocks.push(...this.generateLeaves(pos, leafBlock, 2));
    }

    return blocks;
  }

  // Generate leaf cluster around a point
  generateLeaves(center, leafBlock, radius) {
    const leaves = [];
    const r = Math.ceil(radius);

    for (let dx = -r; dx <= r; dx++) {
      for (let dy = -r; dy <= r; dy++) {
        for (let dz = -r; dz <= r; dz++) {
          const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
          if (dist <= radius && (dx !== 0 || dy !== 0 || dz !== 0)) {
            leaves.push({
              x: Math.round(center[0]) + dx,
              y: Math.round(center[1]) + dy,
              z: Math.round(center[2]) + dz,
              block: leafBlock
            });
          }
        }
      }
    }

    return leaves;
  }

  // Rotation helpers
  rotateYaw(dir, right, forward, angle) {
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);

    const newDirX = dir[0] * cos + right[0] * sin;
    const newDirZ = dir[2] * cos + right[2] * sin;
    const newRightX = -dir[0] * sin + right[0] * cos;
    const newRightZ = -dir[2] * sin + right[2] * cos;

    dir[0] = newDirX;
    dir[2] = newDirZ;
    right[0] = newRightX;
    right[2] = newRightZ;
  }

  rotatePitch(dir, right, forward, angle) {
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);

    const newDirY = dir[1] * cos - forward[1] * sin;
    const newForwardY = dir[1] * sin + forward[1] * cos;

    // Simplified - mainly affects vertical component
    const len = Math.sqrt(dir[0] * dir[0] + dir[2] * dir[2]);
    if (len > 0.001) {
      const scale = Math.cos(angle);
      dir[0] *= scale;
      dir[2] *= scale;
    }
    dir[1] = dir[1] * cos + sin;

    // Normalize
    const dirLen = Math.sqrt(dir[0] * dir[0] + dir[1] * dir[1] + dir[2] * dir[2]);
    dir[0] /= dirLen;
    dir[1] /= dirLen;
    dir[2] /= dirLen;
  }

  rotateRoll(dir, right, forward, angle) {
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);

    const newRightX = right[0] * cos + forward[0] * sin;
    const newRightZ = right[2] * cos + forward[2] * sin;

    right[0] = newRightX;
    right[2] = newRightZ;
  }
}

function degToRad(deg) {
  return deg * Math.PI / 180;
}

// Predefined tree types
export const TREE_PRESETS = {
  oak: {
    axiom: 'X',
    rules: {
      'X': 'F[+X][-X]F[+X][-X]FX',
      'F': 'FF'
    },
    iterations: 4,
    angle: 25,
    angleVariation: 8
  },

  pine: {
    axiom: 'FX',
    rules: {
      'X': 'F[+X][-X][^X]',
      'F': 'F'
    },
    iterations: 5,
    angle: 30,
    angleVariation: 5
  },

  birch: {
    axiom: 'X',
    rules: {
      'X': 'FF[+X][-X]',
      'F': 'F'
    },
    iterations: 5,
    angle: 20,
    angleVariation: 10
  },

  bush: {
    axiom: 'X',
    rules: {
      'X': '[+FX][-FX][^FX]',
      'F': 'F'
    },
    iterations: 3,
    angle: 35,
    angleVariation: 15
  }
};
