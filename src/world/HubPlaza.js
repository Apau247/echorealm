import * as THREE from 'three';
import { CONFIG } from '../config.js';

export class HubPlaza {
  constructor(scene) {
    this.scene = scene;
    this.build();
  }

  build() {
    this.buildGround();
    this.buildFountain();
    this.buildBuildings();
    this.buildTrees();
    this.buildPaths();
    this.buildDistrictPortals();
    this.buildSkydome();
  }

  buildGround() {
    const groundGeo = new THREE.PlaneGeometry(120, 120);
    const groundMat = new THREE.MeshStandardMaterial({
      color: 0x1a1a3a,
      roughness: 0.8,
      metalness: 0.0,
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    this.scene.add(ground);

    const gridHelper = new THREE.GridHelper(120, 60, 0x4444aa, 0x222255);
    gridHelper.position.y = 0.02;
    gridHelper.material.transparent = true;
    gridHelper.material.opacity = 0.3;
    this.scene.add(gridHelper);
  }

  buildFountain() {
    const group = new THREE.Group();
    group.position.set(0, 0, 0);
    group.name = 'fountain';

    const baseGeo = new THREE.CylinderGeometry(3, 3.5, 0.5, 24);
    const baseMat = new THREE.MeshStandardMaterial({
      color: 0x667799,
      roughness: 0.4,
      metalness: 0.3,
    });
    const base = new THREE.Mesh(baseGeo, baseMat);
    base.position.y = 0.25;
    base.receiveShadow = true;
    base.castShadow = true;
    group.add(base);

    const pillarGeo = new THREE.CylinderGeometry(0.4, 0.5, 2, 12);
    const pillarMat = new THREE.MeshStandardMaterial({
      color: 0x88aacc,
      roughness: 0.3,
      metalness: 0.4,
      emissive: 0x4488ff,
      emissiveIntensity: 0.1,
    });
    const pillar = new THREE.Mesh(pillarGeo, pillarMat);
    pillar.position.y = 1.25;
    pillar.castShadow = true;
    group.add(pillar);

    const bowlGeo = new THREE.SphereGeometry(0.8, 12, 12, 0, Math.PI * 2, 0, Math.PI / 2);
    const bowlMat = new THREE.MeshStandardMaterial({
      color: 0x88aacc,
      roughness: 0.2,
      metalness: 0.5,
      emissive: 0x4488ff,
      emissiveIntensity: 0.15,
    });
    const bowl = new THREE.Mesh(bowlGeo, bowlMat);
    bowl.position.y = 2.3;
    bowl.scale.y = 0.5;
    bowl.castShadow = true;
    group.add(bowl);

    const glowGeo = new THREE.SphereGeometry(0.5, 12, 12);
    const glowMat = new THREE.MeshBasicMaterial({
      color: 0x4488ff,
      transparent: true,
      opacity: 0.4,
    });
    this.fountainGlow = new THREE.Mesh(glowGeo, glowMat);
    this.fountainGlow.position.y = 2.5;
    group.add(this.fountainGlow);

    this.scene.add(group);
    this.fountainGroup = group;
  }

  buildBuildings() {
    const buildings = [
      { x: -18, z: -18, w: 6, h: 6, d: 6, color: 0x6644aa },
      { x: 18, z: -18, w: 6, h: 8, d: 6, color: 0xaa4466 },
      { x: -18, z: 18, w: 6, h: 5, d: 6, color: 0x44aa66 },
      { x: 18, z: 18, w: 6, h: 7, d: 6, color: 0xaa8844 },
    ];

    buildings.forEach((b) => {
      const geo = new THREE.BoxGeometry(b.w, b.h, b.d);
      const mat = new THREE.MeshStandardMaterial({
        color: b.color,
        roughness: 0.5,
        metalness: 0.1,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(b.x, b.h / 2, b.z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      this.scene.add(mesh);

      const glowMat = new THREE.MeshBasicMaterial({
        color: b.color,
        transparent: true,
        opacity: 0.1,
      });
      const glow = new THREE.Mesh(geo.clone(), glowMat);
      glow.position.set(b.x, b.h / 2, b.z);
      glow.scale.set(1.1, 1.1, 1.1);
      this.scene.add(glow);

      const edgeGeo = new THREE.EdgesGeometry(geo);
      const edgeMat = new THREE.LineBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.1,
      });
      const edges = new THREE.LineSegments(edgeGeo, edgeMat);
      edges.position.copy(mesh.position);
      this.scene.add(edges);
    });
  }

  buildTrees() {
    const positions = [
      { x: -10, z: -10 }, { x: 10, z: -10 },
      { x: -10, z: 10 }, { x: 10, z: 10 },
      { x: -25, z: 0 }, { x: 25, z: 0 },
      { x: 0, z: -25 }, { x: 0, z: 25 },
    ];

    positions.forEach((pos) => {
      const trunkGeo = new THREE.CylinderGeometry(0.15, 0.2, 1.5, 6);
      const trunkMat = new THREE.MeshStandardMaterial({ color: 0x886644, roughness: 0.9 });
      const trunk = new THREE.Mesh(trunkGeo, trunkMat);
      trunk.position.set(pos.x, 0.75, pos.z);
      trunk.castShadow = true;
      this.scene.add(trunk);

      const foliageGeo = new THREE.SphereGeometry(1, 7, 7);
      const foliageMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color().setHSL(0.3 + Math.random() * 0.1, 0.6, 0.4 + Math.random() * 0.2),
        roughness: 0.8,
      });
      const foliage = new THREE.Mesh(foliageGeo, foliageMat);
      foliage.position.set(pos.x, 2.0 + Math.random() * 0.5, pos.z);
      foliage.castShadow = true;
      this.scene.add(foliage);

      const glowFoliage = new THREE.Mesh(foliageGeo.clone(), new THREE.MeshBasicMaterial({
        color: foliageMat.color,
        transparent: true,
        opacity: 0.1,
      }));
      glowFoliage.position.copy(foliage.position);
      glowFoliage.scale.set(1.2, 1.2, 1.2);
      this.scene.add(glowFoliage);
    });
  }

  buildPaths() {
    const pathMat = new THREE.MeshStandardMaterial({
      color: 0x333366,
      roughness: 0.9,
      metalness: 0.0,
      transparent: true,
      opacity: 0.5,
    });

    const directions = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    directions.forEach(([dx, dz]) => {
      const path = new THREE.Mesh(new THREE.PlaneGeometry(3, 20), pathMat);
      path.rotation.x = -Math.PI / 2;
      path.position.set(dx * 12, 0.05, dz * 12);
      this.scene.add(path);
    });
  }

  buildDistrictPortals() {
    const portals = [
      { id: 'kid_safe', x: 60, z: 0, label: 'KidSafe Zone', color: 0xff88aa },
      { id: 'career_hub', x: -60, z: 0, label: 'Career Hub', color: 0x88ffaa },
      { id: 'faith_district', x: 0, z: 60, label: 'Faith District', color: 0xffcc44 },
      { id: 'virtual_academy', x: 0, z: -60, label: 'Virtual Academy', color: 0xaa88ff },
    ];

    this.portals = [];
    portals.forEach((p) => {
      const group = new THREE.Group();
      group.position.set(p.x, 0, p.z);

      const archGeo = new THREE.TorusGeometry(2, 0.3, 8, 16, Math.PI);
      const archMat = new THREE.MeshStandardMaterial({
        color: p.color,
        emissive: p.color,
        emissiveIntensity: 0.3,
        roughness: 0.3,
        metalness: 0.5,
      });
      const arch = new THREE.Mesh(archGeo, archMat);
      arch.rotation.x = Math.PI / 2;
      arch.position.y = 2.5;
      group.add(arch);

      const arch2 = arch.clone();
      arch2.position.y = 1.5;
      group.add(arch2);

      const pillarMat = new THREE.MeshStandardMaterial({
        color: p.color,
        emissive: p.color,
        emissiveIntensity: 0.1,
      });
      [-1.8, 1.8].forEach((offset) => {
        const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.2, 4, 6), pillarMat);
        pillar.position.set(offset, 2, 0);
        group.add(pillar);
      });

      const canvas = document.createElement('canvas');
      canvas.width = 256;
      canvas.height = 64;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = 'rgba(0,0,0,0.6)';
      ctx.roundRect(0, 0, 256, 64, 16);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 20px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(p.label, 128, 38);

      const tex = new THREE.CanvasTexture(canvas);
      tex.needsUpdate = true;
      const labelMat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false });
      const label = new THREE.Sprite(labelMat);
      label.position.y = 4.5;
      label.scale.set(2, 0.5, 1);
      group.add(label);

      this.scene.add(group);
      this.portals.push(group);
    });
  }

  buildSkydome() {
    const geo = new THREE.SphereGeometry(90, 32, 32);
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    const gradient = ctx.createLinearGradient(0, 0, 0, 512);
    gradient.addColorStop(0, '#0a0a2e');
    gradient.addColorStop(0.3, '#1a1a4e');
    gradient.addColorStop(0.6, '#2a2a5e');
    gradient.addColorStop(1, '#0a0a1a');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 512, 512);

    for (let i = 0; i < 200; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 256;
      const r = Math.random() * 2 + 0.5;
      const alpha = Math.random() * 0.8 + 0.2;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,255,255,${alpha})`;
      ctx.fill();
    }

    const tex = new THREE.CanvasTexture(canvas);
    const mat = new THREE.MeshBasicMaterial({
      map: tex,
      side: THREE.BackSide,
    });
    const sky = new THREE.Mesh(geo, mat);
    this.scene.add(sky);
  }

  update(time) {
    if (this.fountainGlow) {
      this.fountainGlow.scale.setScalar(1 + Math.sin(time * 2) * 0.2);
      this.fountainGlow.material.opacity = 0.3 + Math.sin(time * 3) * 0.15;
    }
    if (this.portals) {
      this.portals.forEach((p, i) => {
        p.children.forEach((child, j) => {
          if (child.isMesh) {
            child.rotation.y += 0.005 * (i + 1);
          }
        });
        p.position.y = Math.sin(time * 0.5 + i) * 0.15;
      });
    }
  }
}
