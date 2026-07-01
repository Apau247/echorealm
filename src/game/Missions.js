import { CONFIG } from '../config.js';

const STORAGE_KEY = 'echorealm_missions';

export class Missions {
  constructor() {
    this.missions = CONFIG.MISSIONS.map((m) => ({
      ...m,
      completed: this.isCompleted(m.id),
      revealed: false,
    }));
    this.setupPanel();
    this.setupListeners();
  }

  setupPanel() {
    this.container = document.getElementById('missions-list');
    document.getElementById('btn-missions').addEventListener('click', () => this.togglePanel());
    document.getElementById('btn-close-missions').addEventListener('click', () => this.hidePanel());
    this.render();
  }

  setupListeners() {
    document.addEventListener('check-missions', () => this.checkAll());
  }

  togglePanel() {
    const panel = document.getElementById('missions-panel');
    panel.classList.toggle('hidden');
    this.render();
  }

  hidePanel() {
    document.getElementById('missions-panel').classList.add('hidden');
  }

  checkAll() {
    this.missions.forEach((m) => {
      if (!m.completed && m.check && m.check()) {
        this.complete(m.id);
      }
    });
  }

  complete(id) {
    const mission = this.missions.find((m) => m.id === id);
    if (!mission || mission.completed) return;
    mission.completed = true;
    this.saveCompleted(id);
    this.render();

    document.dispatchEvent(new CustomEvent('notification', {
      detail: {
        message: `✦ Mission Complete: ${mission.title}! ${mission.reward}`,
        type: 'success',
      },
    }));

    if (window.__echoParticles) {
      window.__echoParticles.burst(
        new THREE.Vector3(0, 2, 0),
        0xffd700,
        40,
      );
    }
  }

  isCompleted(id) {
    try {
      const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      return data.includes(id);
    } catch {
      return false;
    }
  }

  saveCompleted(id) {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    if (!data.includes(id)) data.push(id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }

  revealHint(id) {
    const mission = this.missions.find((m) => m.id === id);
    if (mission) mission.revealed = !mission.revealed;
    this.render();
  }

  render() {
    if (!this.container) return;
    this.container.innerHTML = this.missions
      .map(
        (m) => `
        <div class="mission-card ${m.completed ? 'completed' : ''}">
          <div class="mission-title">${m.title}</div>
          <div class="mission-desc">${m.description}</div>
          ${m.revealed ? `<div class="mission-hint">💡 ${m.hint}</div>` : ''}
          <div class="mission-reward">🏆 ${m.reward}</div>
          <button class="mission-reveal-btn" data-id="${m.id}">
            ${m.revealed ? 'Hide Hint' : '💡 Hint'}
          </button>
        </div>`
      )
      .join('');

    this.container.querySelectorAll('.mission-reveal-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.revealHint(btn.dataset.id);
      });
    });
  }
}
