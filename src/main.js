import * as THREE from 'three';
import { CONFIG } from './config.js';
import { WorldScene } from './world/Scene.js';
import { Avatar } from './world/Avatar.js';
import { HubPlaza } from './world/HubPlaza.js';
import { DayNightCycle } from './world/DayNightCycle.js';
import { EchoParticles } from './world/Particles.js';
import { IDE } from './studio/IDE.js';
import { LiveInjector } from './studio/LiveInjector.js';
import { ProjectManager } from './studio/ProjectManager.js';
import { SupabaseClient } from './multiplayer/SupabaseClient.js';
import { PlayerSync } from './multiplayer/PlayerSync.js';
import { Chat } from './multiplayer/Chat.js';
import { DistrictManager } from './districts/DistrictManager.js';
import { Missions } from './game/Missions.js';

class EchoRealm {
  constructor() {
    this.initialized = false;
    this.playerData = null;
  }

  async init() {
    this.setupLogin();
  }

  setupLogin() {
    const form = document.getElementById('login-form');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const username = document.getElementById('username-input').value.trim() || 'Explorer';
      const color = document.getElementById('color-input').value;
      this.startGame(username, color);
    });
  }

  async startGame(username, color) {
    this.removeLoginScreen();
    this.showLoading('Building the Central Hub...');

    await this.sleep(200);

    this.world = new WorldScene(document.getElementById('world-canvas'));
    this.avatar = new Avatar(this.world.scene, new THREE.Color(color).getHex(), username);
    this.hubPlaza = new HubPlaza(this.world.scene);
    this.dayNight = new DayNightCycle(this.world.scene, this.world.sunLight);
    this.echoParticles = new EchoParticles(this.world.scene);
    this.districtManager = new DistrictManager(this.world.scene);
    this.playerSync = new PlayerSync(this.world.scene);
    this.missions = new Missions();

    this.supabase = new SupabaseClient();
    const connected = this.supabase.connect(username, color);

    this.chat = new Chat(this.supabase);
    if (connected) {
      this.chat.addSystemMessage('Connected to EchoRealm!');
    } else {
      this.chat.addSystemMessage('Offline mode — exploring solo.');
    }

    this.injector = new LiveInjector(this.world.scene, this.avatar, this.echoParticles);

    await this.sleep(500);
    this.setupStudio();

    this.setupEventListeners();
    this.setupUI();

    window.__scene = this.world.scene;
    window.__avatar = this.avatar;
    window.THREE = THREE;
    window.__echoParticles = this.echoParticles;
    window.__worldObjects = this.world.worldObjects;

    this.hideLoading();
    this.chat.show();

    this.world.camera.position.set(
      this.avatar.position.x,
      CONFIG.WORLD.CAMERA_HEIGHT,
      this.avatar.position.z + CONFIG.WORLD.CAMERA_DISTANCE,
    );

    this.initialized = true;
    this.lastPosUpdate = 0;
    this.gameLoop();
  }

  setupStudio() {
    const editorContainer = document.getElementById('studio-editor');
    this.ide = new IDE(editorContainer);
    this.projectManager = new ProjectManager(this.ide);

    document.getElementById('btn-inject').addEventListener('click', () => this.handleInject());
    document.getElementById('btn-save').addEventListener('click', () => this.handleSave());
    document.getElementById('btn-load').addEventListener('click', () => this.projectManager.showLoadDialog());
    document.getElementById('btn-close-studio').addEventListener('click', () => this.closeStudio());
    document.getElementById('btn-studio').addEventListener('click', () => this.toggleStudio());

    document.addEventListener('toggle-studio', () => this.toggleStudio());

    document.addEventListener('keydown', (e) => {
      if (e.ctrlKey && e.key === 'e') {
        e.preventDefault();
        this.toggleStudio();
      }
      if (e.ctrlKey && e.key === 'Enter') {
        e.preventDefault();
        this.handleInject();
      }
      if (e.ctrlKey && e.key === 's') {
        e.preventDefault();
        this.handleSave();
      }
    });
  }

  handleInject() {
    const code = this.ide.getCode();
    this.injector.inject(code);
    this.echoParticles.burst(this.avatar.getPosition().clone().add(new THREE.Vector3(0, 1, 0)), 0x6bcbff, 30);
    document.dispatchEvent(new CustomEvent('check-missions'));
    document.dispatchEvent(new CustomEvent('notification', {
      detail: { message: '✦ Code injected into the world!', type: 'success' },
    }));
  }

  handleSave() {
    const name = prompt('Project name:', this.projectManager.currentProject?.name || 'My Echo Creation');
    if (name) {
      const project = this.projectManager.save(name);
      document.dispatchEvent(new CustomEvent('notification', {
        detail: { message: `💾 Saved: ${project.name}`, type: 'info' },
      }));
    }
  }

  toggleStudio() {
    const panel = document.getElementById('studio-panel');
    const isOpen = panel.classList.toggle('open');
    if (isOpen) {
      this.ide.editors[this.ide.currentTab]?.layout();
      this.ide.editors[this.ide.currentTab]?.focus();
    }
  }

  closeStudio() {
    document.getElementById('studio-panel').classList.remove('open');
  }

  setupEventListeners() {
    document.addEventListener('players-update', (e) => {
      const count = e.detail.length;
      document.getElementById('player-count').textContent = `👤 ${count} online`;
    });

    document.addEventListener('player-joined', (e) => {
      const p = e.detail;
      this.playerSync.addPlayer(p.id, p.username, p.color);
      this.chat.addSystemMessage(`${p.username} joined the realm`);
    });

    document.addEventListener('player-left', (e) => {
      const p = e.detail;
      this.playerSync.removePlayer(p.id);
      this.chat.addSystemMessage(`${p.username} left the realm`);
    });

    document.addEventListener('remote-position', (e) => {
      const p = e.detail;
      this.playerSync.updatePosition(p.id, p.x, p.y, p.z, p.rotation);
    });

    document.addEventListener('notification', (e) => {
      this.showNotification(e.detail.message, e.detail.type || 'info');
    });
  }

  setupUI() {
    document.getElementById('chat-container').classList.add('collapsed');
  }

  showNotification(message, type = 'info') {
    const area = document.getElementById('notification-area');
    const el = document.createElement('div');
    el.className = `notification ${type}`;
    el.textContent = message;
    area.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.5s';
      setTimeout(() => el.remove(), 500);
    }, 4000);
  }

  gameLoop() {
    if (!this.initialized) return;

    const delta = Math.min(this.world.clock.getDelta(), 0.05);
    const time = this.world.time;

    this.avatar.update(delta, this.world.worldObjects);
    this.world.update(delta);
    this.dayNight.update(delta);
    this.echoParticles.update(delta);
    this.playerSync.update(delta);

    this.updateCamera();
    this.districtManager.update(this.avatar.position);

    const pos = this.avatar.getPosition();
    if (Date.now() - this.lastPosUpdate > 100) {
      this.supabase.updatePosition(pos.x, pos.y, pos.z, this.avatar.yaw, this.districtManager.getCurrentDistrict());
      this.lastPosUpdate = Date.now();
    }

    this.hubPlaza.update(time);

    this.world.render();
    requestAnimationFrame(() => this.gameLoop());
  }

  updateCamera() {
    const pos = this.avatar.getPosition();
    const target = new THREE.Vector3(
      pos.x + Math.sin(this.avatar.yaw) * CONFIG.WORLD.CAMERA_DISTANCE * -1,
      pos.y + CONFIG.WORLD.CAMERA_HEIGHT + this.avatar.mouseY * 2,
      pos.z + Math.cos(this.avatar.yaw) * CONFIG.WORLD.CAMERA_DISTANCE * -1,
    );
    this.world.camera.position.lerp(target, CONFIG.WORLD.CAMERA_LERP);
    this.world.camera.lookAt(pos.x, pos.y + 1.5, pos.z);
  }

  removeLoginScreen() {
    const modal = document.getElementById('login-modal');
    modal.style.transition = 'opacity 0.5s';
    modal.style.opacity = '0';
    setTimeout(() => modal.remove(), 500);
  }

  showLoading(text) {
    const screen = document.getElementById('loading-screen');
    const tip = document.getElementById('loading-tip');
    if (screen) screen.classList.remove('hidden');
    if (tip) tip.textContent = text;
  }

  hideLoading() {
    const screen = document.getElementById('loading-screen');
    screen.classList.add('hidden');
    setTimeout(() => screen.remove(), 800);
  }

  sleep(ms) {
    return new Promise((r) => setTimeout(r, ms));
  }
}

const app = new EchoRealm();
app.init();
