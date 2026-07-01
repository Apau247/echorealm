import * as THREE from 'three';
import { CONFIG } from '../config.js';

export class WorldScene {
  constructor(container) {
    this.container = container;
    this.objects = [];
    this.worldObjects = [];

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.2;
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x0a0a2e, 0.008);

    this.camera = new THREE.PerspectiveCamera(60, container.clientWidth / container.clientHeight, 0.1, 200);
    this.camera.position.set(0, 8, 12);

    this.clock = new THREE.Clock();
    this.time = 0;

    this.setupLights();
    this.setupResize();
  }

  setupLights() {
    const ambient = new THREE.AmbientLight(0x445577, 0.5);
    this.scene.add(ambient);

    this.sunLight = new THREE.DirectionalLight(0xffeedd, 1.8);
    this.sunLight.position.set(30, 40, 20);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.width = 2048;
    this.sunLight.shadow.mapSize.height = 2048;
    this.sunLight.shadow.camera.near = 0.5;
    this.sunLight.shadow.camera.far = 80;
    this.sunLight.shadow.camera.left = -40;
    this.sunLight.shadow.camera.right = 40;
    this.sunLight.shadow.camera.top = 40;
    this.sunLight.shadow.camera.bottom = -40;
    this.scene.add(this.sunLight);

    const fill = new THREE.DirectionalLight(0x8888ff, 0.3);
    fill.position.set(-20, 10, -20);
    this.scene.add(fill);

    const hemi = new THREE.HemisphereLight(0x88ccff, 0x442288, 0.4);
    this.scene.add(hemi);
  }

  setupResize() {
    window.addEventListener('resize', () => {
      const w = this.container.clientWidth;
      const h = this.container.clientHeight;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    });
  }

  addObject(obj) {
    this.scene.add(obj);
    this.objects.push(obj);
    return obj;
  }

  removeObject(obj) {
    this.scene.remove(obj);
    const idx = this.objects.indexOf(obj);
    if (idx > -1) this.objects.splice(idx, 1);
  }

  addWorldObject(obj) {
    this.scene.add(obj);
    this.worldObjects.push(obj);
    window.__worldObjects = this.worldObjects;
    return obj;
  }

  clearWorldObjects() {
    this.worldObjects.forEach(obj => this.scene.remove(obj));
    this.worldObjects = [];
    window.__worldObjects = this.worldObjects;
  }

  update(delta) {
    this.time += delta;
  }

  render() {
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.renderer.dispose();
    this.container.removeChild(this.renderer.domElement);
  }
}
