export class BaseDistrict {
  constructor(id, name, config = {}) {
    this.id = id;
    this.name = name;
    this.centerX = config.centerX || 0;
    this.centerZ = config.centerZ || 0;
    this.radius = config.radius || 30;
    this.color = config.color || '#6c5ce7';
    this._objects = [];
  }

  load(scene, collision, particleSystem) {
    this.scene = scene;
    this.collision = collision;
    this.particles = particleSystem;
  }

  unload() {
    for (const obj of this._objects) {
      this.scene?.remove(obj);
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) obj.material.dispose();
    }
    this._objects = [];
  }

  isInside(x, z) {
    const dx = x - this.centerX;
    const dz = z - this.centerZ;
    return Math.sqrt(dx * dx + dz * dz) < this.radius;
  }

  getInfo() {
    return { id: this.id, name: this.name, center: [this.centerX, this.centerZ], radius: this.radius };
  }
}
