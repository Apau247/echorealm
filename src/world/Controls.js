import * as THREE from 'three';
import { WORLD } from '../utils/Constants.js';

export class Controls {
  constructor(camera, avatar, collisionSystem) {
    this.camera = camera;
    this.avatar = avatar;
    this.collision = collisionSystem;

    this.keys = { w: false, a: false, s: false, d: false, shift: false, space: false };
    this.isPointerLocked = false;
    this.yaw = 0;
    this.pitch = -0.2;
    this.velocity = new THREE.Vector3();
    this.moveDir = new THREE.Vector3();
    this._onGround = false;
    this._jumpTimer = 0;

    this._bindEvents();
  }

  _bindEvents() {
    document.addEventListener('keydown', e => this._onKey(e, true));
    document.addEventListener('keyup', e => this._onKey(e, false));

    document.addEventListener('mousemove', e => {
      if (!this.isPointerLocked) return;
      this.yaw -= e.movementX * 0.002;
      this.pitch -= e.movementY * 0.002;
      this.pitch = Math.max(-Math.PI / 2.5, Math.min(Math.PI / 2.5, this.pitch));
    });

    document.addEventListener('pointerlockchange', () => {
      this.isPointerLocked = document.pointerLockElement !== null;
    });

    document.addEventListener('click', () => {
      if (!this.isPointerLocked && !this._isInputFocused()) {
        document.body.requestPointerLock();
      }
    });
  }

  _isInputFocused() {
    const el = document.activeElement;
    return el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.hasAttribute('contenteditable'));
  }

  _onKey(e, pressed) {
    const k = e.key.toLowerCase();
    if (k === 'w' || k === 'a' || k === 's' || k === 'd') {
      this.keys[k] = pressed;
    }
    if (k === 'shift') this.keys.shift = pressed;
    if (k === ' ') {
      this.keys.space = pressed;
      e.preventDefault();
    }
  }

  update(dt) {
    if (!this.isPointerLocked) {
      if (this.avatar) this.avatar.animate(dt, false);
      return;
    }

    const forward = new THREE.Vector3(0, 0, -1).applyAxisAngle(new THREE.Vector3(0, 1, 0), this.yaw);
    const right = new THREE.Vector3(1, 0, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), this.yaw);

    this.moveDir.set(0, 0, 0);
    if (this.keys.w) this.moveDir.add(forward);
    if (this.keys.s) this.moveDir.sub(forward);
    if (this.keys.a) this.moveDir.sub(right);
    if (this.keys.d) this.moveDir.add(right);

    const moving = this.moveDir.lengthSq() > 0;
    if (moving) {
      this.moveDir.normalize();
      const speed = this.keys.shift ? WORLD.RUN_SPEED : WORLD.WALK_SPEED;
      this.velocity.x = this.moveDir.x * speed;
      this.velocity.z = this.moveDir.z * speed;
    } else {
      this.velocity.x *= 0.85;
      this.velocity.z *= 0.85;
    }

    this.velocity.y += WORLD.GRAVITY * dt;

    if (this.keys.space && this._onGround) {
      this.velocity.y = WORLD.JUMP_FORCE;
      this._onGround = false;
    }

    const pos = this.avatar.getPosition();
    pos.x += this.velocity.x * dt;
    pos.y += this.velocity.y * dt;
    pos.z += this.velocity.z * dt;

    if (pos.y <= 0) {
      pos.y = 0;
      this.velocity.y = 0;
      this._onGround = true;
    }

    const clamped = this.collision.checkMove(pos);
    this.avatar.setPosition(clamped.x, clamped.y, clamped.z);
    this.avatar.group.rotation.y = this.yaw;
    this.avatar.animate(dt, moving);

    const camTarget = new THREE.Vector3(
      Math.sin(this.yaw) * Math.cos(this.pitch),
      Math.sin(this.pitch),
      Math.cos(this.yaw) * Math.cos(this.pitch)
    ).multiplyScalar(WORLD.CAMERA_DISTANCE);

    const idealPos = new THREE.Vector3().copy(pos).add(camTarget);
    idealPos.y = Math.max(idealPos.y, 0.5);

    this.camera.position.lerp(idealPos, WORLD.CAMERA_SMOOTH);
    this.camera.lookAt(pos.x, pos.y + WORLD.CAMERA_HEIGHT, pos.z);
  }

  getPosition() {
    return this.avatar.getPosition();
  }

  dispose() {
    document.removeEventListener('keydown', this._onKey);
    document.removeEventListener('keyup', this._onKey);
    document.removeEventListener('mousemove', this._onMouse);
  }
}
