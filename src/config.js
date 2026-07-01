export const CONFIG = {
  SUPABASE_URL: import.meta.env.VITE_SUPABASE_URL || 'https://your-project.supabase.co',
  SUPABASE_ANON_KEY: import.meta.env.VITE_SUPABASE_ANON_KEY || 'your-anon-key-here',

  WORLD: {
    GRAVITY: -20,
    PLAYER_SPEED: 8,
    SPRINT_MULTIPLIER: 1.8,
    MOUSE_SENSITIVITY: 0.002,
    CAMERA_HEIGHT: 2.5,
    CAMERA_DISTANCE: 8,
    CAMERA_LERP: 0.08,
  },

  DISTRICTS: {
    CENTRAL_HUB: { id: 'central_hub', label: 'Central Hub', color: 0x88ccff, spawn: { x: 0, z: 0 } },
    KID_SAFE: { id: 'kid_safe', label: 'KidSafe Zone', color: 0xff88aa, spawn: { x: 60, z: 0 } },
    CAREER_HUB: { id: 'career_hub', label: 'Career Hub', color: 0x88ffaa, spawn: { x: -60, z: 0 } },
    FAITH_DISTRICT: { id: 'faith_district', label: 'Faith District', color: 0xffcc44, spawn: { x: 0, z: 60 } },
    VIRTUAL_ACADEMY: { id: 'virtual_academy', label: 'Virtual Academy', color: 0xaa88ff, spawn: { x: 0, z: -60 } },
  },

  MISSIONS: [
    {
      id: 'style_heist',
      title: '🎨 Style Heist',
      description: 'Change the color of the central fountain using JS code!',
      hint: 'Use: scene.getObjectByName("fountain").material.color.setHex(0xYOUR_COLOR)',
      reward: 'Unlock the Rainbow Path',
      check: () => window.__lastInjectedCode && window.__lastInjectedCode.includes('fountain'),
    },
    {
      id: 'light_bringer',
      title: '✨ Light Bringer',
      description: 'Create a glowing sphere in the plaza.',
      hint: 'Try: new THREE.Mesh(new THREE.SphereGeometry(1,16,16), new THREE.MeshBasicMaterial({color:0xffff00}))',
      reward: 'Sun Emoji next to your name',
      check: () => window.__worldObjects && window.__worldObjects.length > 0,
    },
    {
      id: 'first_chat',
      title: '💬 First Hello',
      description: 'Say hello to someone in chat!',
      hint: 'Press T, type a greeting, press Enter.',
      reward: 'Social Butterfly badge',
      check: () => window.__hasSentChat,
    },
    {
      id: 'architect',
      title: '🏗️ Architect',
      description: 'Build a structure by injecting HTML with styled elements.',
      hint: 'Write HTML with inline CSS and inject it!',
      reward: 'Builder\'s Hat cosmetic',
      check: () => window.__lastInjectedCode && window.__lastInjectedCode.includes('<div'),
    },
  ],

  PROFANITY_LIST: [
    'badword1', 'badword2', 'badword3',
  ],
};
