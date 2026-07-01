import { bus } from '../utils/EventBus.js';
import { LiveInjector } from './LiveInjector.js';
import { ProjectManager } from './ProjectManager.js';

const DEFAULT_CODE = {
  html: `<!-- EchoRealm — Build the World -->
<div style="
  position: fixed;
  bottom: 80px;
  left: 50%;
  transform: translateX(-50%);
  background: rgba(0,0,0,0.6);
  color: #00cec9;
  padding: 12px 24px;
  border-radius: 12px;
  font-family: monospace;
  font-size: 18px;
  z-index: 500;
  pointer-events: none;
  text-align: center;
">
  🌀 Welcome to EchoRealm!<br>
  <span style="font-size: 14px; color: #8888aa;">
    Edit this HTML, CSS, or JS — changes appear instantly!
  </span>
</div>`,

  css: `/* EchoRealm — Style the World */
/* Try changing colors, adding glow effects, or styling buildings! */

body {
  /* Change the background overlay */
}

#hud {
  /* Style the HUD elements */
}

.echo-label {
  color: #fd79a8;
  font-size: 24px;
  text-shadow: 0 0 20px rgba(253, 121, 168, 0.5);
}

/* Add a custom class and use it in HTML */
.my-creation {
  background: linear-gradient(90deg, #6c5ce7, #00cec9);
  padding: 20px;
  border-radius: 20px;
  color: white;
  font-size: 20px;
  text-align: center;
  animation: pulse 2s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.05); }
}`,

  javascript: `// EchoRealm — Build in 3D with the World API
//
// Available API:
//   world.createBox(x, y, z, w, h, d, color)
//   world.createSphere(x, y, z, radius, color)
//   world.createBuilding(x, z, w, h, d, color)
//   world.createTree(x, z)
//   world.modifyColor(id, newColor)
//   world.addLight(x, y, z, color, intensity)
//   world.clear()
//   world.log(...)
//   world.getPosition()
//   world.teleport(x, z)

// Example: Build a colorful archway
world.log('Building Echo Archway...');

const archColor = '#6c5ce7';
const pillarColor = '#00cec9';

// Left pillar
world.createBox(-2, 1.5, 0, 0.5, 3, 0.5, pillarColor);
// Right pillar
world.createBox(2, 1.5, 0, 0.5, 3, 0.5, pillarColor);
// Top beam
world.createBox(0, 3.25, 0, 4.5, 0.5, 0.5, archColor);

// Add a glowing sphere on top
world.createSphere(0, 4.5, 0, 0.4, '#fd79a8');

world.log('✅ Archway created! Try modifying colors or adding more objects.');`,
};

export class IDE {
  constructor(worldScene) {
    this.worldScene = worldScene;
    this.injector = new LiveInjector(worldScene);
    this.projects = new ProjectManager();
    this.editor = null;
    this.currentLang = 'javascript';
    this._visible = false;
    this._models = {};
  }

  async init() {
    await this._loadMonaco();
    this._setupEditor();
    this._bindUI();
    this._bindEvents();

    if (!this.projects.currentProject) {
      this._restoreOrSetDefault();
    }
  }

  async _loadMonaco() {
    return new Promise((resolve) => {
      if (window.monaco) {
        resolve();
        return;
      }

      const loader = document.createElement('script');
      loader.src = 'https://cdn.jsdelivr.net/npm/monaco-editor@0.45.0/min/vs/loader.js';
      loader.onload = () => {
        window.require.config({
          paths: { vs: 'https://cdn.jsdelivr.net/npm/monaco-editor@0.45.0/min/vs' },
        });
        window.require(['vs/editor/editor.main'], () => {
          resolve();
        });
      };
      document.head.appendChild(loader);
    });
  }

  _setupEditor() {
    const container = document.getElementById('monaco-container');
    if (!container) return;

    this.editor = window.monaco.editor.create(container, {
      value: '',
      language: 'javascript',
      theme: 'vs-dark',
      fontSize: 14,
      fontFamily: "'Cascadia Code', 'Fira Code', 'JetBrains Mono', monospace",
      minimap: { enabled: false },
      scrollBeyondLastLine: false,
      lineNumbers: 'on',
      tabSize: 2,
      automaticLayout: true,
      renderWhitespace: 'selection',
      padding: { top: 8, bottom: 8 },
      bracketPairColorization: { enabled: true },
    });

    // Ctrl+Enter to run
    this.editor.addAction({
      id: 'run-code',
      label: 'Run Code',
      keybindings: [window.monaco.KeyMod.CtrlCmd | window.monaco.KeyCode.Enter],
      run: () => this._runCurrent(),
    });
  }

  _bindUI() {
    document.querySelectorAll('.ide-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        const lang = btn.dataset.lang;
        this._switchTab(lang);
      });
    });

    document.getElementById('btn-run')?.addEventListener('click', () => this._runCurrent());
    document.getElementById('btn-save')?.addEventListener('click', () => this._saveProject());
    document.getElementById('btn-load')?.addEventListener('click', () => this._loadProject());
    document.getElementById('btn-clear')?.addEventListener('click', () => {
      this.injector.api.clear();
      this._setOutput('Cleared user objects', '#e17055');
    });
    document.getElementById('btn-toggle-ide')?.addEventListener('click', () => this.toggle());

    // Tab key to toggle IDE
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Tab' && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        this.toggle();
      }
    });
  }

  _bindEvents() {
    bus.on('code:executed', ({ type } = {}) => {
      this._setOutput(type === 'css' ? 'CSS injected' : type === 'html' ? 'HTML injected' : 'Code executed successfully', '#00b894');
      this.worldScene.particles.spawnEchoBurst(
        this.worldScene.avatar?.getPosition() || { x: 0, y: 1, z: 0 },
        20, 0x00cec9
      );
    });

    bus.on('code:error', (msg) => {
      this._setOutput(`Error: ${msg}`, '#e17055');
    });

    bus.on('code:log', (msg) => {
      this._setOutput(msg, '#8888aa');
    });

    bus.on('code:cleared', () => {
      this._setOutput('All user objects cleared', '#fdcb6e');
    });
  }

  _switchTab(lang) {
    this._saveCurrentTab();
    this.currentLang = lang;

    document.querySelectorAll('.ide-tab').forEach(b => b.classList.toggle('active', b.dataset.lang === lang));

    const modelUri = window.monaco.Uri.parse(`file:///echorealm/${lang}`);
    let model = window.monaco.editor.getModel(modelUri);

    if (!model) {
      model = window.monaco.editor.createModel(
        DEFAULT_CODE[lang] || '',
        lang === 'javascript' ? 'javascript' : lang,
        modelUri
      );
    }

    this.editor.setModel(model);

    // Focus and remember cursor position per model
    this.editor.focus();
  }

  _saveCurrentTab() {
    const model = this.editor.getModel();
    if (model) {
      const lang = model.uri.path.split('/').pop();
      DEFAULT_CODE[lang] = model.getValue();
    }
  }

  _runCurrent() {
    const code = this.editor.getValue();

    switch (this.currentLang) {
      case 'javascript':
        this.injector.execute(code);
        break;
      case 'css':
        this.injector.injectCSS(code);
        break;
      case 'html':
        this.injector.injectHTML(code);
        break;
    }

    this.projects.saveCurrent(code, this.currentLang);
  }

  _saveProject() {
    const code = this.editor.getValue();
    const name = prompt('Save project as:', this.projects.currentProject || 'MyProject');
    if (name) {
      this.projects.save(name, code, this.currentLang);
      this._setOutput(`Saved "${name}"`, '#00b894');
    }
  }

  _loadProject() {
    const list = this.projects.list();
    if (list.length === 0) {
      this._setOutput('No saved projects found', '#fdcb6e');
      return;
    }

    const names = list.map(p => p.name);
    const name = prompt(`Load project:\n${names.join('\n')}`, list[0].name);
    if (name) {
      const data = this.projects.load(name);
      if (data) {
        for (const [lang, code] of Object.entries(data)) {
          const uri = window.monaco.Uri.parse(`file:///echorealm/${lang}`);
          let model = window.monaco.editor.getModel(uri);
          if (!model) {
            model = window.monaco.editor.createModel(code, lang === 'javascript' ? 'javascript' : lang, uri);
          } else {
            model.setValue(code);
          }
          DEFAULT_CODE[lang] = code;
        }
        // Switch to first available tab
        const langs = Object.keys(data);
        if (langs.length > 0) {
          this._switchTab(langs[0]);
        }
        this._setOutput(`Loaded "${name}"`, '#00b894');
      } else {
        this._setOutput(`Could not load "${name}"`, '#e17055');
      }
    }
  }

  _restoreOrSetDefault() {
    const defaultLang = 'javascript';
    this.currentLang = defaultLang;
    const uri = window.monaco.Uri.parse(`file:///echorealm/${defaultLang}`);
    let model = window.monaco.editor.getModel(uri);
    if (!model) {
      model = window.monaco.editor.createModel(
        DEFAULT_CODE[defaultLang],
        'javascript',
        uri
      );
    }
    this.editor.setModel(model);
    this.editor.focus();

    document.querySelectorAll('.ide-tab').forEach(b =>
      b.classList.toggle('active', b.dataset.lang === defaultLang)
    );
  }

  toggle() {
    const panel = document.getElementById('ide-panel');
    if (!panel) return;
    this._visible = !this._visible;
    panel.classList.toggle('hidden', !this._visible);
    if (this._visible && this.editor) {
      this.editor.layout();
      this.editor.focus();
    }
  }

  show() {
    this._visible = true;
    document.getElementById('ide-panel')?.classList.remove('hidden');
    if (this.editor) {
      this.editor.layout();
      this.editor.focus();
    }
  }

  hide() {
    this._visible = false;
    document.getElementById('ide-panel')?.classList.add('hidden');
  }

  _setOutput(text, color = '#8888aa') {
    const el = document.getElementById('ide-output-text');
    if (el) {
      el.textContent = text;
      el.style.color = color;
    }
  }

  dispose() {
    this.editor?.dispose();
  }
}
