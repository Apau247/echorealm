import * as THREE from 'three';
import { CONFIG } from '../config.js';

export class Avatar {
  constructor(scene, color = 0xff6b9d, name = 'Player') {
    this.scene = scene;
    this.color = color;
    this.playerName = name;

    this.position = new THREE.Vector3(0, 0, 0);
    this.velocity = new THREE.Vector3();
    this.yaw = 0;
    this.pitch = 0;
    this.onGround = false;
    this.isMoving = false;

    this.keys = { w: false, a: false, s: false, d: false, shift: false };
    this.mouseX = 0;
    this.mouseY = 0;
    this.isLocked = false;

    this.buildModel();
    this.setupControls();
  }

  buildModel() {
    this.group = new THREE.Group();

    const bodyGeo = new THREE.CapsuleGeometry(0.4, 0.6, 4, 8);
    const bodyMat = new THREE.MeshStandardMaterial({
      color: this.color,
      roughness: 0.3,
      metalness: 0.1,
      emissive: this.color,
      emissiveIntensity: 0.05,
    });
    this.body = new THREE.Mesh(bodyGeo, bodyMat);
    this.body.position.y = 0.8;
    this.body.castShadow = true;
    this.group.add(this.body);

    const headGeo = new THREE.SphereGeometry(0.35, 8, 8);
    const headMat = new THREE.MeshStandardMaterial({
      color: 0xffe0bd,
      roughness: 0.5,
    });
    this.head = new THREE.Mesh(headGeo, headMat);
    this.head.position.y = 1.65;
    this.head.castShadow = true;
    this.group.add(this.head);

    const eyeGeo = new THREE.SphereGeometry(0.08, 6, 6);
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x222222 });
    this.leftEye = new THREE.Mesh(eyeGeo, eyeMat);
    this.leftEye.position.set(-0.15, 1.72, -0.3);
    this.group.add(this.leftEye);
    this.rightEye = new THREE.Mesh(eyeGeo, eyeMat);
    this.rightEye.position.set(0.15, 1.72, -0.3);
    this.group.add(this.rightEye);

    this.nameLabel = this.createNameLabel();
    this.group.add(this.nameLabel);

    this.group.position.copy(this.position);
    this.scene.add(this.group);
  }

  createNameLabel() {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.roundRect(0, 0, 256, 64, 16);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 28px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(this.playerName, 128, 42);

    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false });
    const sprite = new THREE.Sprite(mat);
    sprite.position.y = 2.3;
    sprite.scale.set(1.2, 0.3, 1);
    return sprite;
  }

  setupControls() {
    document.addEventListener('keydown', (e) => {
      const key = e.key.toLowerCase();
      if (key in this.keys) this.keys[key] = true;
      if (key === 'e' && this.isLocked) {
        document.dispatchEvent(new CustomEvent('toggle-studio'));
      }
      if (key === 't' && this.isLocked) {
        document.getElementById('chat-input').focus();
      }
    });

    document.addEventListener('keyup', (e) => {
      const key = e.key.toLowerCase();
      if (key in this.keys) this.keys[key] = false;
    });

    document.addEventListener('mousemove', (e) => {
      if (!this.isLocked) return;
      this.mouseX += e.movementX * CONFIG.WORLD.MOUSE_SENSITIVITY;
      this.mouseY += e.movementY * CONFIG.WORLD.MOUSE_SENSITIVITY;
      this.mouseY = Math.max(-0.8, Math.min(0.8, this.mouseY));
    });

    document.addEventListener('pointerlockchange', () => {
      this.isLocked = document.pointerLockElement !== null;
    });

    this.container = document.getElementById('world-canvas');
    this.container.addEventListener('click', () => {
      if (!this.isLocked && !this.isInputFocused()) {
        this.container.requestPointerLock();
      }
    });
  }

  isInputFocused() {
    const active = document.activeElement;
    return active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA');
  }

  update(delta, worldObjects) {
    if (!delta) return;

    const speed = CONFIG.WORLD.PLAYER_SPEED * (this.keys.shift ? CONFIG.WORLD.SPRINT_MULTIPLIER : 1);
    const forward = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
    const right = new THREE.Vector3(forward.z, 0, -forward.x);

    const move = new THREE.Vector3();
    if (this.keys.w) move.add(forward);
    if (this.keys.s) move.sub(forward);
    if (this.keys.a) move.sub(right);
    if (this.keys.d) move.add(right);

    this.isMoving = move.length() > 0;
    if (this.isMoving) {
      move.normalize().multiplyScalar(speed * delta);
      this.position.x += move.x;
      this.position.z += move.z;
    }

    this.velocity.y += CONFIG.WORLD.GRAVITY * delta;
    this.position.y += this.velocity.y * delta;

    if (this.position.y <= 0) {
      this.position.y = 0;
      this.velocity.y = 0;
      this.onGround = true;
    }

    this.group.position.copy(this.position);

    if (this.isMoving) {
      const targetRot = Math.atan2(move.x, move.z);
      this.group.rotation.y = targetRot;
    }

    if (this.isMoving) {
      const bob = Math.sin(this.scene.time * 10) * 0.03;
      this.body.position.y = 0.8 + bob;
      this.head.position.y = 1.65 + bob * 0.5;
    }

    this.nameLabel.position.y = 2.3;
  }

  getPosition() {
    return this.position.clone();
  }

  setPosition(x, y, z) {
    this.position.set(x, y, z);
    this.group.position.copy(this.position);
  }

  updateRemotePosition(pos, rot) {
    this.group.position.set(pos.x, pos.y, pos.z);
    this.group.rotation.y = rot || 0;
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
