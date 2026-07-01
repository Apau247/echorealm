import * as THREE from 'three';

export class PlayerSync {
  constructor(scene) {
    this.scene = scene;
    this.remotePlayers = new Map();
  }

  addPlayer(id, username, color) {
    if (this.remotePlayers.has(id)) return;

    const group = new THREE.Group();
    const c = new THREE.Color(color || '#ff6b9d');

    const body = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.4, 0.6, 4, 8),
      new THREE.MeshStandardMaterial({ color: c, roughness: 0.3, metalness: 0.1, emissive: c, emissiveIntensity: 0.05 }),
    );
    body.position.y = 0.8;
    body.castShadow = true;
    group.add(body);

    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.35, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0xffe0bd, roughness: 0.5 }),
    );
    head.position.y = 1.65;
    head.castShadow = true;
    group.add(head);

    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.roundRect(0, 0, 256, 64, 16);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 24px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(username, 128, 40);
    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    const label = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
    label.position.y = 2.3;
    label.scale.set(1.2, 0.3, 1);
    group.add(label);

    this.scene.add(group);
    this.remotePlayers.set(id, { group, username, targetPos: new THREE.Vector3(), currentPos: new THREE.Vector3(), rotation: 0 });
  }

  updatePosition(id, x, y, z, rotation) {
    const player = this.remotePlayers.get(id);
    if (!player) return;
    player.targetPos.set(x, y, z);
    player.rotation = rotation || 0;
  }

  removePlayer(id) {
    const player = this.remotePlayers.get(id);
    if (!player) return;
    this.scene.remove(player.group);
    this.remotePlayers.delete(id);
  }

  update(delta) {
    this.remotePlayers.forEach((player) => {
      player.currentPos.lerp(player.targetPos, 0.1);
      player.group.position.copy(player.currentPos);
      player.group.rotation.y += (player.rotation - player.group.rotation.y) * 0.1;
    });
  }

  getPlayerCount() {
    return this.remotePlayers.size;
  }

  clear() {
    this.remotePlayers.forEach((p) => this.scene.remove(p.group));
    this.remotePlayers.clear();
  }
}

if (!CanvasRenderingContext2D.prototype.roundRect) {
  CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) {
    if (r > w / 2) r = w / 2;
    if (r > h / 2) r = h / 2;
    this.moveTo(x + r, y);
    this.arcTo(x + w, y, x + w, y + h, r);
    this.arcTo(x + w, y + h, x, y + h, r);
    this.arcTo(x, y + h, x, y, r);
    this.arcTo(x, y, x + w, y, r);
    return this;
  };
}
