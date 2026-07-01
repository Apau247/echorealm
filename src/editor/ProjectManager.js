const STORAGE_KEY = 'echorealm_projects';

export class ProjectManager {
  constructor() {
    this.currentProject = null;
    this._projects = this._loadAll();
  }

  _loadAll() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
    } catch {
      return {};
    }
  }

  _saveAll() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this._projects));
  }

  list() {
    return Object.entries(this._projects).map(([name, p]) => ({
      name,
      updated: p.updated,
      tabs: Object.keys(p.tabs || {}),
    }));
  }

  save(name, code, lang) {
    if (!this._projects[name]) {
      this._projects[name] = { tabs: {}, created: Date.now() };
    }
    this._projects[name].tabs[lang] = code;
    this._projects[name].updated = Date.now();
    this._saveAll();
    this.currentProject = name;
    return true;
  }

  load(name) {
    const project = this._projects[name];
    if (!project) return null;
    this.currentProject = name;
    return { ...project.tabs };
  }

  delete(name) {
    delete this._projects[name];
    if (this.currentProject === name) this.currentProject = null;
    this._saveAll();
  }

  saveCurrent(code, lang) {
    if (!this.currentProject) {
      const name = `Project_${Date.now().toString(36)}`;
      this.currentProject = name;
    }
    this.save(this.currentProject, code, lang);
  }
}
