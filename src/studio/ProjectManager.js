const STORAGE_KEY = 'echorealm_projects';

export class ProjectManager {
  constructor(ide) {
    this.ide = ide;
    this.currentProject = null;
  }

  save(name) {
    const code = this.ide.getCode();
    const project = {
      id: Date.now().toString(36),
      name: name || `Project ${new Date().toLocaleDateString()}`,
      html: code.html,
      css: code.css,
      js: code.js,
      savedAt: new Date().toISOString(),
    };

    const projects = this.getAll();
    const existing = projects.findIndex((p) => p.id === project.id);
    if (existing > -1) {
      projects[existing] = project;
    } else {
      projects.push(project);
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
    this.currentProject = project;
    return project;
  }

  load(id) {
    const projects = this.getAll();
    const project = projects.find((p) => p.id === id);
    if (project) {
      this.ide.setCode({
        html: project.html,
        css: project.css,
        js: project.js,
      });
      this.currentProject = project;
      return project;
    }
    return null;
  }

  delete(id) {
    const projects = this.getAll().filter((p) => p.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
  }

  getAll() {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  showLoadDialog() {
    const projects = this.getAll();
    if (projects.length === 0) {
      document.dispatchEvent(new CustomEvent('notification', {
        detail: { message: 'No saved projects found. Create something first!', type: 'info' },
      }));
      return;
    }

    const list = projects.map(
      (p, i) => `<div class="mission-card" data-id="${p.id}" style="cursor:pointer">
        <div class="mission-title">${p.name}</div>
        <div class="mission-desc">Saved ${new Date(p.savedAt).toLocaleString()}</div>
      </div>`
    ).join('');

    const overlay = document.createElement('div');
    overlay.className = 'modal';
    overlay.innerHTML = `
      <div class="modal-content">
        <h2>📂 Load Project</h2>
        <div style="margin-top:16px;max-height:300px;overflow-y:auto">${list}</div>
        <button class="btn-secondary" style="margin-top:16px" id="close-load">Cancel</button>
      </div>
    `;
    document.body.appendChild(overlay);

    overlay.querySelectorAll('.mission-card').forEach((card) => {
      card.addEventListener('click', () => {
        this.load(card.dataset.id);
        overlay.remove();
        document.dispatchEvent(new CustomEvent('notification', {
          detail: { message: `Loaded: ${card.querySelector('.mission-title').textContent}`, type: 'success' },
        }));
      });
    });
    overlay.querySelector('#close-load').addEventListener('click', () => overlay.remove());
  }
}
