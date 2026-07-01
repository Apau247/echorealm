import { bus } from '../utils/EventBus.js';

/**
 * LiveInjector — provides the `world` API to user code.
 * User-written JavaScript can call methods on `world` to
 * modify the Three.js scene in real time.
 */
export class LiveInjector {
  constructor(worldScene) {
    this.scene = worldScene;
    this.api = null;
    this._buildAPI();
  }

  _buildAPI() {
    let objectCounter = 0;

    this.api = {
      createBox: (x, y, z, w, h, d, color = '#6c5ce7') => {
        const THREE = window.THREE;
        const geo = new THREE.BoxGeometry(w, h, d);
        const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.5, metalness: 0.2 });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.set(x, y, z);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.userData.id = `user_obj_${++objectCounter}`;
        this.scene.addUserObject(mesh);
        bus.emit('code:object-created', mesh);
        return mesh.userData.id;
      },

      createSphere: (x, y, z, radius, color = '#fd79a8') => {
        const THREE = window.THREE;
        const geo = new THREE.SphereGeometry(radius, 16, 16);
        const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.3, metalness: 0.4 });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.set(x, y, z);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.userData.id = `user_obj_${++objectCounter}`;
        this.scene.addUserObject(mesh);
        bus.emit('code:object-created', mesh);
        return mesh.userData.id;
      },

      createBuilding: (x, z, w, h, d, color = '#00cec9') => {
        return this.api.createBox(x, h / 2, z, w, h, d, color);
      },

      modifyColor: (id, color) => {
        for (const obj of this.scene.userObjects) {
          if (obj.userData.id === id) {
            obj.material.color.set(color);
            bus.emit('code:object-modified', obj);
            return true;
          }
        }
        return false;
      },

      addLight: (x, y, z, color = '#ffffff', intensity = 1) => {
        const THREE = window.THREE;
        const light = new THREE.PointLight(color, intensity, 20);
        light.position.set(x, y, z);
        light.userData.id = `user_light_${++objectCounter}`;
        light.userData.isUserCreated = true;
        this.scene.scene.add(light);
        this.scene.userObjects.push(light);
        bus.emit('code:object-created', light);
        return light.userData.id;
      },

      createTree: (x, z) => {
        const THREE = window.THREE;
        const trunk = new THREE.Mesh(
          new THREE.CylinderGeometry(0.15, 0.2, 1.2, 6),
          new THREE.MeshStandardMaterial({ color: 0x8B4513, roughness: 0.9 })
        );
        trunk.position.set(x, 0.6, z);
        trunk.castShadow = true;
        trunk.userData.id = `user_obj_${++objectCounter}`;
        this.scene.addUserObject(trunk);

        const foliage = new THREE.Mesh(
          new THREE.SphereGeometry(0.8, 6, 6),
          new THREE.MeshStandardMaterial({ color: 0x55efc4, roughness: 0.8 })
        );
        foliage.position.set(x, 1.6, z);
        foliage.castShadow = true;
        foliage.userData.id = `user_obj_${++objectCounter}`;
        this.scene.addUserObject(foliage);

        bus.emit('code:object-created', trunk);
        bus.emit('code:object-created', foliage);
        return `tree_at_${x}_${z}`;
      },

      clear: () => {
        this.scene.clearUserObjects();
        bus.emit('code:cleared');
      },

      log: (...args) => {
        const text = args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' ');
        bus.emit('code:log', text);
      },

      getPosition: () => {
        const p = this.scene.avatar?.getPosition();
        return p ? { x: p.x, y: p.y, z: p.z } : { x: 0, y: 0, z: 0 };
      },

      teleport: (x, z) => {
        this.scene.avatar?.setPosition(x, 0, z);
        bus.emit('code:log', `Teleported to (${x}, ${z})`);
      },

      version: 'EchoRealm World API v0.1.0',
    };
  }

  /**
   * Execute user JavaScript code with the `world` API in scope.
   * Uses `new Function` for scoped evaluation (not `eval`).
   */
  execute(jsCode) {
    try {
      const fn = new Function('world', jsCode);
      const result = fn(this.api);
      bus.emit('code:executed', { success: true, result });
      return { success: true, result };
    } catch (err) {
      bus.emit('code:error', err.message);
      return { success: false, error: err.message };
    }
  }

  /**
   * Inject CSS styles into the page
   */
  injectCSS(cssCode) {
    try {
      let styleEl = document.getElementById('echorealm-user-css');
      if (!styleEl) {
        styleEl = document.createElement('style');
        styleEl.id = 'echorealm-user-css';
        document.head.appendChild(styleEl);
      }
      styleEl.textContent = cssCode;
      bus.emit('code:executed', { success: true, type: 'css' });
      return { success: true };
    } catch (err) {
      bus.emit('code:error', err.message);
      return { success: false, error: err.message };
    }
  }

  /**
   * Inject HTML into an overlay
   */
  injectHTML(htmlCode) {
    try {
      let overlay = document.getElementById('echorealm-user-html');
      if (!overlay) {
        overlay = document.createElement('div');
        overlay.id = 'echorealm-user-html';
        overlay.style.cssText = `
          position: fixed; top: 0; left: 0; width: 100%; height: 100%;
          pointer-events: none; z-index: 50;
        `;
        document.body.appendChild(overlay);
      }
      overlay.innerHTML = htmlCode;
      bus.emit('code:executed', { success: true, type: 'html' });
      return { success: true };
    } catch (err) {
      bus.emit('code:error', err.message);
      return { success: false, error: err.message };
    }
  }
}
