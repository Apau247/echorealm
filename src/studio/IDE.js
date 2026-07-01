import * as monaco from 'monaco-editor';

import editorWorker from 'monaco-editor/esm/vs/editor/editor.worker?worker';
import tsWorker from 'monaco-editor/esm/vs/language/typescript/ts.worker?worker';
import cssWorker from 'monaco-editor/esm/vs/language/css/css.worker?worker';
import htmlWorker from 'monaco-editor/esm/vs/language/html/html.worker?worker';
import jsonWorker from 'monaco-editor/esm/vs/language/json/json.worker?worker';

self.MonacoEnvironment = {
  getWorker(_, label) {
    if (label === 'json') return new jsonWorker();
    if (label === 'css' || label === 'scss' || label === 'less') return new cssWorker();
    if (label === 'html' || label === 'handlebars' || label === 'razor') return new htmlWorker();
    if (label === 'typescript' || label === 'javascript') return new tsWorker();
    return new editorWorker();
  },
};

const defaultHTML = `<!-- EchoRealm Creative Canvas -->
<div style="
  display: flex; align-items: center; justify-content: center;
  height: 100%; font-family: system-ui;
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: white; font-size: 2rem; border-radius: 12px;
">
  <span>✦ Your Creation</span>
</div>`;

const defaultCSS = `/* Style your world */
.glass-card {
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(12px);
  border-radius: 16px;
  padding: 24px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: white;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
}`;

const defaultJS = `// EchoRealm Live Code — Three.js helpers available!
// const scene = window.__scene;       // Three.js scene
// const avatar = window.__avatar;     // Your avatar

// Example: Create a glowing cube
/*
const geo = new THREE.BoxGeometry(1, 1, 1);
const mat = new THREE.MeshStandardMaterial({
  color: 0xff6b9d,
  emissive: 0xff6b9d,
  emissiveIntensity: 0.3,
});
const cube = new THREE.Mesh(geo, mat);
cube.position.set(
  avatar.position.x + 3,
  1,
  avatar.position.z
);
scene.add(cube);
window.__worldObjects.push(cube);
*/

console.log('EchoRealm Studio ready!');
`;

export class IDE {
  constructor(container) {
    this.container = container;
    this.currentTab = 'html';
    this.editors = {};
    this.setup();
  }

  setup() {
    this.createEditor('html', defaultHTML);
    this.createEditor('css', defaultCSS);
    this.createEditor('js', defaultJS);

    this.tabBar = document.querySelector('.studio-tabs');
    this.tabBar.addEventListener('click', (e) => {
      const tab = e.target.closest('.studio-tab');
      if (!tab) return;
      this.switchTab(tab.dataset.tab);
    });

    window.addEventListener('resize', () => {
      Object.values(this.editors).forEach((ed) => ed.layout());
    });
  }

  createEditor(lang, value) {
    const langMap = { html: 'html', css: 'css', js: 'javascript' };
    const themes = {
      html: 'vs-dark',
      css: 'vs-dark',
      js: 'vs-dark',
    };

    const editor = monaco.editor.create(this.container, {
      value,
      language: langMap[lang],
      theme: 'vs-dark',
      fontSize: 14,
      fontFamily: "'JetBrains Mono', 'Fira Code', 'Consolas', monospace",
      minimap: { enabled: false },
      scrollBeyondLastLine: false,
      lineNumbers: 'on',
      roundedSelection: true,
      automaticLayout: true,
      wordWrap: 'on',
      bracketPairColorization: { enabled: true },
      padding: { top: 12 },
      smoothScrolling: true,
      cursorBlinking: 'smooth',
      renderWhitespace: 'selection',
    });

    editor.domElement.style.display = 'none';
    this.editors[lang] = editor;
    return editor;
  }

  switchTab(tab) {
    this.currentTab = tab;
    document.querySelectorAll('.studio-tab').forEach((t) => {
      t.classList.toggle('active', t.dataset.tab === tab);
    });

    const previewEl = document.getElementById('studio-preview');
    const editorEl = document.getElementById('studio-editor');

    if (tab === 'preview') {
      previewEl.classList.remove('hidden');
      editorEl.style.display = 'none';
      this.hideAllEditors();
      return;
    }

    previewEl.classList.add('hidden');
    editorEl.style.display = 'block';

    Object.entries(this.editors).forEach(([lang, ed]) => {
      ed.domElement.style.display = lang === tab ? 'block' : 'none';
    });
    this.editors[tab]?.layout();
    this.editors[tab]?.focus();
  }

  hideAllEditors() {
    Object.values(this.editors).forEach((ed) => {
      ed.domElement.style.display = 'none';
    });
  }

  getCode() {
    return {
      html: this.editors.html?.getValue() || defaultHTML,
      css: this.editors.css?.getValue() || defaultCSS,
      js: this.editors.js?.getValue() || defaultJS,
    };
  }

  setCode({ html, css, js }) {
    if (html !== undefined) this.editors.html?.setValue(html);
    if (css !== undefined) this.editors.css?.setValue(css);
    if (js !== undefined) this.editors.js?.setValue(js);
  }

  dispose() {
    Object.values(this.editors).forEach((ed) => ed.dispose());
  }
}
