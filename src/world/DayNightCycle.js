import * as THREE from 'three';

export class DayNightCycle {
  constructor(scene, sunLight) {
    this.scene = scene;
    this.sunLight = sunLight;
    this.time = 0;
    this.dayDuration = 120;
  }

  update(delta) {
    this.time += delta / this.dayDuration;
    const angle = this.time * Math.PI * 2;
    const sunX = Math.cos(angle) * 50;
    const sunY = Math.sin(angle) * 40 + 10;

    if (this.sunLight) {
      this.sunLight.position.set(sunX, sunY, 20);
    }

    const dayFactor = Math.max(0, Math.min(1, (Math.sin(angle) + 1) / 2));
    const intensity = 0.4 + dayFactor * 1.4;
    if (this.sunLight) {
      this.sunLight.intensity = intensity;
    }

    this.scene.background = new THREE.Color().setHSL(0.65, 0.3, 0.05 + dayFactor * 0.15);
    this.scene.fog.color.copy(this.scene.background);
  }
}
