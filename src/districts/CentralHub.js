import * as THREE from 'three';
import { BaseDistrict } from './BaseDistrict.js';

export class CentralHub extends BaseDistrict {
  constructor() {
    super('central_hub', 'Central Hub', {
      centerX: 0,
      centerZ: 0,
      radius: 35,
      color: '#6c5ce7',
    });
  }

  load(scene, collision, particles) {
    super.load(scene, collision, particles);
    this._build();
  }

  _build() {
    // Entrance arches
    const archPositions = [
      { x: 0, z: -22, rot: 0 },
      { x: 0, z: 22, rot: 0 },
      { x: -22, z: 0, rot: Math.PI / 2 },
      { x: 22, z: 0, rot: Math.PI / 2 },
    ];

    for (const arch of archPositions) {
      const pillarMat = new THREE.MeshStandardMaterial({
        color: 0x00cec9,
        roughness: 0.4,
        metalness: 0.3,
      });
      const beamMat = new THREE.MeshStandardMaterial({
        color: 0x6c5ce7,
        roughness: 0.4,
        metalness: 0.3,
      });

      const pillar1 = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.25, 2.5, 6), pillarMat);
      pillar1.position.set(arch.x - 1.2, 1.25, arch.z);
      pillar1.castShadow = true;
      this.scene.add(pillar1);
      this._objects.push(pillar1);

      const pillar2 = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.25, 2.5, 6), pillarMat);
      pillar2.position.set(arch.x + 1.2, 1.25, arch.z);
      pillar2.castShadow = true;
      this.scene.add(pillar2);
      this._objects.push(pillar2);

      const beam = new THREE.Mesh(new THREE.BoxGeometry(3, 0.3, 0.3), beamMat);
      beam.position.set(arch.x, 2.6, arch.z);
      beam.castShadow = true;
      this.scene.add(beam);
      this._objects.push(beam);

      // Directional labels
      const dirMap = {
        'north': 'Virtual Academy →',
        'south': 'Career Hub →',
        'east': 'KidSafe District →',
        'west': 'Faith District →',
      };
      const dir = arch.z < 0 ? 'north' : arch.z > 0 ? 'south' : arch.x > 0 ? 'east' : 'west';
    }

    // Info kiosks around the plaza
    for (let i = 0; i < 4; i++) {
      const angle = (i / 4) * Math.PI * 2;
      const r = 12;
      const kiosk = new THREE.Mesh(
        new THREE.BoxGeometry(1, 1.5, 0.3),
        new THREE.MeshStandardMaterial({
          color: 0xfdcb6e,
          emissive: 0xfdcb6e,
          emissiveIntensity: 0.1,
        })
      );
      kiosk.position.set(Math.sin(angle) * r, 0.75, Math.cos(angle) * r);
      kiosk.lookAt(0, 0.75, 0);
      kiosk.castShadow = true;
      this.scene.add(kiosk);
      this._objects.push(kiosk);
    }

    // Ambient glow ring
    const glowRing = new THREE.Mesh(
      new THREE.RingGeometry(18, 20, 48),
      new THREE.MeshBasicMaterial({
        color: 0x6c5ce7,
        transparent: true,
        opacity: 0.08,
        side: THREE.DoubleSide,
      })
    );
    glowRing.rotation.x = -Math.PI / 2;
    glowRing.position.y = 0.05;
    this.scene.add(glowRing);
    this._objects.push(glowRing);
  }
}
