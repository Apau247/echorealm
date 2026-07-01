import * as THREE from 'three';

export class EchoParticles {
  constructor(scene) {
    this.scene = scene;
    this.particles = [];
    this.maxParticles = 500;

    const count = 200;
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 80;
      positions[i * 3 + 1] = Math.random() * 20 + 2;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 80;
      const c = new THREE.Color().setHSL(0.6 + Math.random() * 0.3, 0.8, 0.5 + Math.random() * 0.3);
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
      sizes[i] = Math.random() * 0.15 + 0.05;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

    const mat = new THREE.PointsMaterial({
      size: 0.15,
      vertexColors: true,
      transparent: true,
      opacity: 0.6,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    });

    this.system = new THREE.Points(geo, mat);
    this.scene.add(this.system);
  }

  burst(position, color = 0xff6b9d, count = 20) {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const velocities = [];
    const c = new THREE.Color(color);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = position.x;
      positions[i * 3 + 1] = position.y;
      positions[i * 3 + 2] = position.z;
      colors[i * 3] = c.r * (0.5 + Math.random() * 0.5);
      colors[i * 3 + 1] = c.g * (0.5 + Math.random() * 0.5);
      colors[i * 3 + 2] = c.b * (0.5 + Math.random() * 0.5);
      velocities.push(new THREE.Vector3(
        (Math.random() - 0.5) * 8,
        Math.random() * 6 + 2,
        (Math.random() - 0.5) * 8,
      ));
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.PointsMaterial({
      size: 0.2,
      vertexColors: true,
      transparent: true,
      opacity: 1,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    });

    const burst = new THREE.Points(geo, mat);
    this.scene.add(burst);
    this.particles.push({ mesh: burst, velocities, life: 1.5 });

    if (this.particles.length > this.maxParticles) {
      const old = this.particles.shift();
      this.scene.remove(old.mesh);
    }
  }

  update(delta) {
    if (this.system) {
      const positions = this.system.geometry.attributes.position.array;
      for (let i = 0; i < positions.length / 3; i++) {
        positions[i * 3] += Math.sin(Date.now() * 0.0005 + i) * delta * 0.2;
        positions[i * 3 + 1] += Math.sin(Date.now() * 0.0003 + i * 1.3) * delta * 0.1;
        positions[i * 3 + 2] += Math.cos(Date.now() * 0.0004 + i * 0.7) * delta * 0.2;
        if (positions[i * 3 + 1] < 0) positions[i * 3 + 1] = 20;
        if (positions[i * 3 + 1] > 22) positions[i * 3 + 1] = 2;
      }
      this.system.geometry.attributes.position.needsUpdate = true;
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= delta;
      if (p.life <= 0) {
        this.scene.remove(p.mesh);
        this.particles.splice(i, 1);
        continue;
      }
      const positions = p.mesh.geometry.attributes.position.array;
      for (let j = 0; j < positions.length / 3; j++) {
        positions[j * 3] += p.velocities[j].x * delta;
        positions[j * 3 + 1] += p.velocities[j].y * delta;
        positions[j * 3 + 2] += p.velocities[j].z * delta;
        p.velocities[j].y -= 9.8 * delta;
      }
      p.mesh.geometry.attributes.position.needsUpdate = true;
      p.mesh.material.opacity = Math.max(0, p.life / 1.5);
    }
  }
}
