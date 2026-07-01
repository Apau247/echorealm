import { bus } from '../utils/EventBus.js';

const MISSIONS = [
  {
    id: 'first_arch',
    title: 'Style Heist 🎨',
    description: 'Use the Gaming Studio IDE (Tab) to build a colorful archway in the plaza!',
    hint: 'Try: world.createBox(), world.createSphere()',
    check: (stats) => stats.objectsCreated >= 2,
    reward: 'Echo Creator Badge',
  },
  {
    id: 'color_master',
    title: 'Color Master 🌈',
    description: 'Modify the color of an object you created.',
    hint: 'Use world.modifyColor(id, "red")',
    check: (stats) => stats.objectsModified >= 1,
    reward: 'Chromatic Shard',
  },
  {
    id: 'light_bringer',
    title: 'Light Bringer ✨',
    description: 'Add a light source to the world using code.',
    hint: 'Try: world.addLight(x, y, z, "gold", 2)',
    check: (stats) => stats.lightsCreated >= 1,
    reward: 'Radiant Aura',
  },
  {
    id: 'first_chat',
    title: 'Social Butterfly 🦋',
    description: 'Say hello in the chat!',
    hint: 'Press Enter to chat',
    check: (stats) => stats.messagesSent >= 3,
    reward: 'Friendly Voice',
  },
  {
    id: 'explorer',
    title: 'Explorer 🗺️',
    description: 'Visit the edges of the Central Hub and back!',
    hint: 'Walk to the outer buildings and return to center',
    check: (stats) => stats.distanceTraveled >= 50,
    reward: 'Wanderer\'s Compass',
  },
];

export class MissionSystem {
  constructor() {
    this.missions = MISSIONS.map(m => ({ ...m, completed: false }));
    this.stats = {
      objectsCreated: 0,
      objectsModified: 0,
      lightsCreated: 0,
      messagesSent: 0,
      distanceTraveled: 0,
      lastPos: null,
    };
    this._toastTimeout = null;
  }

  init() {
    bus.on('code:object-created', (obj) => {
      this.stats.objectsCreated++;
      if (obj.type === 'PointLight') this.stats.lightsCreated++;
      this._checkAll();
    });

    bus.on('code:object-modified', () => {
      this.stats.objectsModified++;
      this._checkAll();
    });

    bus.on('code:log', () => {
      // Creative action
    });

    this._startPositionTracking();
  }

  _startPositionTracking() {
    let lastCheck = { x: 0, z: 0 };

    bus.on('player:position', (pos) => {
      if (this.stats.lastPos) {
        const dx = pos.x - this.stats.lastPos.x;
        const dz = pos.z - this.stats.lastPos.z;
        this.stats.distanceTraveled += Math.sqrt(dx * dx + dz * dz);
      }
      this.stats.lastPos = { x: pos.x, z: pos.z };
      this._checkAll();
    });
  }

  trackMessage() {
    this.stats.messagesSent++;
    this._checkAll();
  }

  _checkAll() {
    for (const mission of this.missions) {
      if (mission.completed) continue;
      if (mission.check(this.stats)) {
        mission.completed = true;
        this._notify(mission);
      }
    }
  }

  _notify(mission) {
    const msg = `🏆 Mission Complete: ${mission.title}\n${mission.reward ? `Reward: ${mission.reward}` : ''}`;
    const toast = document.getElementById('mission-toast');
    if (toast) {
      toast.textContent = msg;
      toast.classList.add('show');
      clearTimeout(this._toastTimeout);
      this._toastTimeout = setTimeout(() => toast.classList.remove('show'), 5000);
    }
    bus.emit('mission:complete', mission);
  }

  getProgress() {
    const completed = this.missions.filter(m => m.completed).length;
    return { completed, total: this.missions.length, missions: this.missions };
  }

  getActiveMissions() {
    return this.missions.filter(m => !m.completed);
  }
}
