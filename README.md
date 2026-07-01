# ✦ EchoRealm — Create Together

**A browser-based creative metaverse where you explore, code, build, and socialize in real time.**

Blend GTA-style freedom + Roblox creativity + VS Code power — all in the browser.  
No downloads. No installs. Just you, a world of possibility, and your code.

---

## ✨ Vision

EchoRealm is a living digital city where anyone — kids learning to code, students building portfolios, professionals mentoring, communities gathering — can explore a 3D world and shape it with code. Every building, vehicle, and object can be created, styled, or animated with HTML/CSS/JS, instantly reflected in the world around you.

**"If you can imagine it, you can code it."**

---

## 🚀 Quick Start

```bash
# 1. Clone and enter the project
cd echorealm

# 2. Install dependencies
npm install

# 3. Start the dev server
npm run dev

# 4. Open http://localhost:3000 in your browser
```

### Setting up Supabase (for multiplayer)

1. Create a free account at [supabase.com](https://supabase.com)
2. Create a new project
3. Copy your project URL and anon key from Settings → API
4. Create a `.env` file in `echorealm/`:
```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```
5. No database tables needed! The MVP uses Supabase Realtime's built-in Presence and Broadcast features for player sync and chat.

> **Offline mode**: If you don't configure Supabase, EchoRealm runs in offline single-player mode with all features except remote multiplayer.

---

## 🎮 Controls

| Key | Action |
|-----|--------|
| WASD | Move around the world |
| Mouse (click) | Look around (pointer lock) |
| Shift | Sprint |
| E | Toggle Gaming Studio IDE |
| T | Focus chat |
| Ctrl + E | Toggle Studio (even with IDE open) |
| Ctrl + Enter | Inject code into world |
| Ctrl + S | Save your project |
| Enter (in chat) | Send message |
| Escape | Release pointer lock / blur input |

---

## 🏗️ Project Architecture

```
echorealm/
├── index.html              # Main HTML entry point
├── package.json            # Dependencies & scripts
├── vite.config.js          # Vite build config
├── .env.example            # Supabase env template
├── src/
│   ├── main.js             # App bootstrap & game loop
│   ├── styles.css          # All UI styles
│   ├── config.js           # Central configuration
│   ├── world/
│   │   ├── Scene.js        # Three.js renderer, camera, lighting
│   │   ├── Avatar.js       # Player movement, model, pointer lock
│   │   ├── HubPlaza.js     # Central Hub 3D environment
│   │   ├── DayNightCycle.js# Dynamic lighting cycle
│   │   └── Particles.js    # Ambient + burst particle effects
│   ├── studio/
│   │   ├── IDE.js          # Monaco Editor integration (HTML/CSS/JS)
│   │   ├── LiveInjector.js # Code → world injection system
│   │   └── ProjectManager.js # Save/load projects (localStorage)
│   ├── multiplayer/
│   │   ├── SupabaseClient.js # Supabase realtime channels
│   │   ├── PlayerSync.js   # Remote avatar visualization
│   │   └── Chat.js         # Chat UI + profanity filter
│   ├── districts/
│   │   └── DistrictManager.js # Zone detection & switching
│   └── game/
│       └── Missions.js     # Creative mission system
```

### Key Architecture Decisions

| Decision | Why |
|----------|-----|
| **Vite** | Fast HMR, native ESM, excellent Three.js & Monaco support |
| **Three.js** | Mature 3D library for the browser, huge ecosystem |
| **Monaco Editor** | Same editor as VS Code — full IntelliSense, syntax highlighting |
| **Supabase Realtime** | WebSocket-based presence & broadcast — simple, scales, free tier |
| **Modular classes** | Each system is a self-contained class with clear responsibilities |
| **localStorage** | Project persistence without a database for the MVP |

---

## 🎯 Core Features (MVP)

### 1. Central Hub Plaza
- **3D world** with glowing fountain, colorful buildings, trees, and portals
- **Third-person camera** with smooth WASD + mouse look
- **Dynamic day/night cycle** with real-time lighting changes
- **Ambient particles** floating through the world

### 2. Gaming Studio IDE  ⭐ (Killer Feature)
- **Full Monaco Editor** with HTML/CSS/JS tabs
- **Live code injection** — click "Inject to World" and your code renders in the preview pane and executes in the 3D world
- **Project save/load** — save your creations to localStorage
- Keyboard shortcuts: `Ctrl+Enter` to inject, `Ctrl+S` to save

### 3. Multiplayer & Social
- **Real-time player sync** via Supabase Realtime
- **See other players** as colorful avatars moving around
- **In-world chat** with profanity filter
- **Player presence** — see who's online

### 4. Safety-First Design
- Clean, colorful, family-friendly visual style
- Profanity filter for chat
- Age-appropriate moderation hooks
- All code runs in sandboxed preview iframe

### 5. Creative Missions
- **Style Heist** — Change the fountain color with JS
- **Light Bringer** — Create a glowing sphere in the plaza
- **First Hello** — Say hi in chat
- **Architect** — Build HTML structures
- Visual particle rewards on completion

### 6. Modular District System
- Central Hub is the starting zone
- District portals at (60,0), (-60,0), (0,60), (0,-60) for future zones
- Easy to add: KidSafe, Career Hub, Faith District, Virtual Academy

---

## 🗺️ Next-Step Roadmap

### Phase 1: Short Term (1–2 weeks)
- [ ] **Vehicles** — Drivable cars and hoverboards using Three.js
- [ ] **Building creator** — Click to place blocks, then edit their code
- [ ] **Code templates** — Starter projects for games, art, and UI
- [ ] **District content** — KidSafe playground, Career Hub job board

### Phase 2: Medium Term (1–2 months)
- [ ] **Voice chat** — WebRTC-based proximity voice
- [ ] **Collaborative editing** — Real-time multi-user code editing (OT/CRDT)
- [ ] **Asset marketplace** — Share and remix creations
- [ ] **Custom avatars** — Upload or code your own avatar
- [ ] **Quiz/learning system** — Interactive lessons in the Academy

### Phase 3: Long Term (3–6 months)
- [ ] **Mobile support** — Touch controls + responsive UI
- [ ] **WebXR** — VR/AR mode for immersive exploration
- [ ] **Server-authoritative physics** — Prevent cheating, enable large worlds
- [ ] **Economy system** — Earn "Echo Credits" by helping others
- [ ] **Events system** — Live concerts, hackathons, mentor hours
- [ ] **Plugin API** — Community-created district plugins

### Dream Features
- **AI Mentor** — An in-world AI that teaches you to code
- **World persistence** — Your buildings stay when you log off
- **Custom games** — Create mini-games using Phaser inside EchoRealm
- **Inter-realm portals** — Travel to community-created realms

---

## 🧭 Extending the District System

Adding a new district is simple. In `src/config.js`, add to `DISTRICTS`:

```js
MY_DISTRICT: {
  id: 'my_district',
  label: 'My Cool Zone',
  color: 0xff8844,
  spawn: { x: 100, z: 100 },
}
```

Then create `src/districts/MyDistrict.js` that builds the 3D environment:

```js
export class MyDistrict {
  constructor(scene) {
    // Add your buildings, NPCs, activities, etc.
  }
  update(time) { /* animations */ }
}
```

District portals auto-generate from config — place them at the spawn coordinates.

---

## 🛠️ Tech Stack

| Technology | Purpose |
|-----------|---------|
| [Vite](https://vitejs.dev) | Build tool & dev server |
| [Three.js](https://threejs.org) | 3D rendering engine |
| [Monaco Editor](https://microsoft.github.io/monaco-editor/) | VS Code-quality code editor |
| [Supabase](https://supabase.com) | Realtime multiplayer & chat |
| [JavaScript (ESM)](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules) | All code is vanilla ES modules |

---

## 🤝 Contributing

This is an open-source creative metaverse. Contributions are welcome!

- **Report bugs**: Open an issue with reproduction steps
- **Suggest features**: Describe what you'd like to build
- **Submit PRs**: Follow the modular architecture pattern

---

## 📜 License

MIT — Use it, remix it, share it. Built for the creative community.

---

**✦ EchoRealm: Your world. Your code. Your community. ✦**

*"The best way to predict the future is to create it."*
