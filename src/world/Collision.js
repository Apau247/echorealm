import * as THREE from 'three';
import { WORLD } from '../utils/Constants.js';

export class CollisionSystem {
  constructor(scene) {
    this.scene = scene;
    this.obstacles = [];
  }

  addBox(x, y, z, w, h, d) {
    const half = new THREE.Vector3(w / 2, h / 2, d / 2);
    const center = new THREE.Vector3(x, y + h / 2, z);
    this.obstacles.push({ center, half });
  }

  checkMove(pos, radius = WORLD.PLAYER_RADIUS) {
    const p = { x: pos.x, y: pos.y, z: pos.z };
    for (const obs of this.obstacles) {
      const dx = p.x - obs.center.x;
      const dz = p.z - obs.center.z;
      const overlapX = obs.half.x + radius - Math.abs(dx);
      const overlapZ = obs.half.z + radius - Math.abs(dz);
      if (overlapX > 0 && overlapZ > 0) {
        if (overlapX < overlapZ) {
          p.x += dx > 0 ? overlapX : -overlapX;
        } else {
          p.z += dz > 0 ? overlapZ : -overlapZ;
        }
      }
    }
    return new THREE.Vector3(p.x, p.y, p.z);
  }

  clear() {
    this.obstacles = [];
  }
}
