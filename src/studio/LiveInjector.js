export class LiveInjector {
  constructor(scene, avatar, echoParticles) {
    this.scene = scene;
    this.avatar = avatar;
    this.echoParticles = echoParticles;
    this.previewWindow = null;
    this.lastInjected = '';
    this.setupPreview();
  }

  setupPreview() {
    this.iframe = document.getElementById('preview-frame');
  }

  inject(code) {
    const { html, css, js } = code;
    const fullCode = `
<!DOCTYPE html>
<html>
<head>
<style>${css}</style>
</head>
<body>
${html}
<script>
try {
  ${js}
} catch(e) {
  console.error('EchoRealm Code Error:', e);
  document.body.innerHTML += '<div style="position:fixed;bottom:0;left:0;right:0;background:#ff4444;color:white;padding:8px;font-family:monospace;font-size:14px">Error: ' + e.message + '</div>';
}
</script>
</body>
</html>`;

    if (this.iframe) {
      const blob = new Blob([fullCode], { type: 'text/html' });
      this.iframe.src = URL.createObjectURL(blob);
    }

    this.lastInjected = fullCode;
    window.__lastInjectedCode = fullCode;

    this.injectIntoSandbox(js);
  }

  injectIntoSandbox(jsCode) {
    try {
      const three = window.THREE;
      if (!three || !this.scene) return;

      const lines = [
        '(function(scene, avatar, THREE) {',
        '  try {',
        jsCode,
        '  } catch(e) { console.error("World injection error:", e); }',
        '})(window.__scene, window.__avatar, window.THREE);',
      ];
      const fn = new Function(lines.join('\n'));
      fn();
    } catch (e) {
      console.warn('Sandbox injection skipped (no Three.js context):', e.message);
    }
  }

  injectToWorld(code, position) {
    const { html, css } = code;
    const pos = position || (this.avatar ? this.avatar.getPosition() : new window.THREE.Vector3(0, 0, 0));

    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;

    const renderCode = `
      <html>
      <head><style>body{margin:0;overflow:hidden;width:512px;height:512px}${css}</style></head>
      <body>${html}</body>
      </html>
    `;

    const blob = new Blob([renderCode], { type: 'text/html' });
    const url = URL.createObjectURL(blob);

    if (window.THREE && this.scene) {
      const video = document.createElement('video');
      video.width = 512;
      video.height = 512;
      video.muted = true;
      video.autoplay = true;
      video.loop = true;
      video.src = url;

      const tex = new window.THREE.VideoTexture(video);
      const mat = new window.THREE.MeshBasicMaterial({ map: tex, side: window.THREE.DoubleSide });
      const geo = new window.THREE.PlaneGeometry(3, 3);
      const mesh = new window.THREE.Mesh(geo, mat);
      mesh.position.set(pos.x + 2, 1.5, pos.z);
      mesh.name = 'user-creation';

      this.scene.add(mesh);
      video.play();

      if (this.echoParticles) {
        this.echoParticles.burst(mesh.position, 0x6bcbff);
      }

      return { mesh, video, tex };
    }
    return null;
  }

  getLastInjected() {
    return this.lastInjected;
  }
}
