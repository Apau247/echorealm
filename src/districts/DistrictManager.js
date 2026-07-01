import * as THREE from 'three';
import { CONFIG } from '../config.js';

export class DistrictManager {
  constructor(scene) {
    this.scene = scene;
    this.currentDistrict = 'central_hub';
    this.districts = {};
    this.boundaries = [];

    this.buildDistrictBoundaries();
  }

  buildDistrictBoundaries() {
    const districts = [
      { id: 'central_hub', x: 0, z: 0, radius: 30, color: 0x88ccff },
    ];

    districts.forEach((d) => {
      const ringGeo = new THREE.RingGeometry(d.radius - 0.5, d.radius, 48);
      const ringMat = new THREE.MeshBasicMaterial({
        color: d.color,
        transparent: true,
        opacity: 0.15,
        side: THREE.DoubleSide,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.1;
      ring.userData.districtId = d.id;
      this.scene.add(ring);
      this.boundaries.push(ring);
    });
  }

  getDistrictAtPosition(x, z) {
    const districts = CONFIG.DISTRICTS;
    for (const [id, d] of Object.entries(districts)) {
      if (id === 'central_hub') continue;
      const dx = x - d.spawn.x;
      const dz = z - d.spawn.z;
      if (Math.sqrt(dx * dx + dz * dz) < 12) {
        return id;
      }
    }
    return 'central_hub';
  }

  switchDistrict(districtId) {
    if (districtId === this.currentDistrict) return;
    this.currentDistrict = districtId;
    document.getElementById('district-label').textContent = CONFIG.DISTRICTS[districtId]?.label || districtId;
    document.dispatchEvent(new CustomEvent('district-changed', { detail: { district: districtId } }));
    return true;
  }

  update(avatarPosition) {
    const district = this.getDistrictAtPosition(avatarPosition.x, avatarPosition.z);
    if (district !== this.currentDistrict) {
      this.switchDistrict(district);
    }
  }

  getCurrentDistrict() {
    return this.currentDistrict;
  }
}
