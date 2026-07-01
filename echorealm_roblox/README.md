# ✦ EchoRealm — Roblox Edition

A living, collaborative Roblox metaverse where players explore, code, build, and socialize in real time. Inspired by the web version — now running natively on Roblox's engine.

---

## 🎯 Features

- **Central Hub Plaza** — Spawn with a glowing fountain, colorful buildings, floating islands, and portals to other districts
- **Gaming Studio** — Open a full Lua code editor INSIDE Roblox. Write code, click "Inject", and watch objects spawn, buildings change color, or particles explode in real time
- **Multiplayer** — Powered by Roblox's native networking (no setup needed)
- **Safety** — Profanity filter, report system, moderator tools
- **5 Districts** — Central Hub, KidSafe Zone, Career Hub, Faith District, Virtual Academy
- **Creative Missions** — Complete challenges, earn badges, unlock cosmetics
- **Dynamic World** — Day/night cycle, floating particles, interactive fountain

---

## 🛠️ Setup Instructions (Roblox Studio)

### Step 1: Create the Place
1. Open **Roblox Studio**
2. Create a new **Baseplate** project
3. Save as `EchoRealm.rbxl`

### Step 2: Insert Scripts
For each script below, create a `Script` or `ModuleScript` in the appropriate location:

#### 📁 Server Scripts → `ServerScriptService`

| Script | Type | Path |
|--------|------|------|
| `MainServer` | Script | `ServerScriptService.MainServer` |
| `PlayerHandler` | Script | `ServerScriptService.PlayerHandler` |
| `ChatService` | Script | `ServerScriptService.ChatService` |
| `CodeExecutor` | Script | `ServerScriptService.CodeExecutor` |
| `DistrictManager` | Script | `ServerScriptService.DistrictManager` |

#### 📁 Shared Modules → `ReplicatedStorage`

| Module | Type | Path |
|--------|------|------|
| `Config` | ModuleScript | `ReplicatedStorage.Config` |
| `ProfanityFilter` | ModuleScript | `ReplicatedStorage.ProfanityFilter` |
| `DistrictData` | ModuleScript | `ReplicatedStorage.DistrictData` |

#### 📁 Client Scripts → `StarterPlayer.StarterPlayerScripts`

| Script | Type | Path |
|--------|------|------|
| `MainClient` | LocalScript | `StarterPlayerScripts.MainClient` |
| `StudioIDE` | LocalScript | `StarterPlayerScripts.StudioIDE` |
| `CodeInjector` | LocalScript | `StarterPlayerScripts.CodeInjector` |
| `ChatUI` | LocalScript | `StarterPlayerScripts.ChatUI` |
| `Missions` | LocalScript | `StarterPlayerScripts.Missions` |
| `ParticleEffects` | LocalScript | `StarterPlayerScripts.ParticleEffects` |

#### 📁 World Scripts → `Workspace`

| Script | Type | Path |
|--------|------|------|
| `CentralHub` | Script | `Workspace.CentralHub` |
| `DayNightCycle` | Script | `Workspace.DayNightCycle` |
| `DistrictTemplates` | Script | `Workspace.DistrictTemplates` |

### Step 3: Create GUI Elements

Create these GUI elements in `StarterGui`:

1. **MainHUD** — ScreenGui with:
   - Top bar: Logo, district label, player count, action buttons
   - Bottom: Controls hint

2. **StudioGUI** — ScreenGui (starts hidden) with:
   - TextBox for Lua code input (multi-line, monospace font)
   - "Execute" and "Inject" buttons
   - Output/error display

3. **ChatFrame** — ScreenGui with:
   - ScrollingFrame for messages
   - TextBox for input
   - Send button

4. **LoginScreen** — ScreenGui with:
   - Username TextBox
   - Premium badge toggle (optional)
   - "Enter EchoRealm" button

5. **MissionsFrame** — ScreenGui (starts hidden) with:
   - Mission cards with descriptions and rewards

### Step 4: Enable Required Services

In Studio, ensure these are enabled:
- `StarterGui`: Set to use `CoreGui` if desired
- `Chat`: Built-in Roblox Chat is replaced by our custom one

### Step 5: World Building

1. Delete the default baseplate
2. Create a large flat terrain or part for the ground (120x120)
3. Build the fountain at center (0, 0, 0)
4. Place 4 buildings around the plaza
5. Add trees, paths, and portals at district coordinates
6. Set spawn location to (0, 5, 0)

### Step 6: Test & Publish

1. Click **Play** in Studio
2. Login with your username
3. Walk around (WASD), open Studio (E), inject code, chat (T)
4. Publish to Roblox when ready

---

## 🎮 Controls

| Key | Action |
|-----|--------|
| WASD | Move |
| Mouse | Look |
| Shift | Sprint |
| Space | Jump |
| E | Open Studio IDE |
| T | Open Chat |
| M | Open Missions |
| F | Report player (look at them) |
| Ctrl+Enter | Execute code (Studio open) |

---

## 🧩 Script Architecture

```
Server (Script)              Client (LocalScript)        Shared (ModuleScript)
─────────────────            ────────────────────        ─────────────────────
MainServer.lua  ──network──► MainClient.lua              Config.lua
PlayerHandler    ◄──remote──► StudioIDE.lua              ProfanityFilter.lua
ChatService                  CodeInjector.lua             DistrictData.lua
CodeExecutor                 ChatUI.lua
DistrictManager              Missions.lua
                             ParticleEffects.lua
```

**Communication**: Use `RemoteEvent` and `RemoteFunction` objects in `ReplicatedStorage` for client-server communication.

### RemoteEvents to create:

| Name | Location | Direction | Purpose |
|------|----------|-----------|---------|
| `ChatEvent` | ReplicatedStorage | Client → Server → All | Chat messages |
| `ExecuteCode` | ReplicatedStorage | Client → Server | Code execution |
| `CodeResult` | ReplicatedStorage | Server → Client | Execution result |
| `TeleportEvent` | ReplicatedStorage | Client → Server | Teleport to player |
| `MissionComplete` | ReplicatedStorage | Client → Server | Mission completion |
| `PlayerDataEvent` | ReplicatedStorage | Server → Client | Player data sync |
| `DistrictChange` | ReplicatedStorage | Server → Client | District notifications |
| `ParticleBurst` | ReplicatedStorage | Server → Client | Particle effects |

---

## 🚀 Next-Level Roblox Features

### Phase 1 (Immediate)
- [ ] **Vehicle System** — Hoverboards, flying carpets, cars using BodyMover
- [ ] **Building Tools** — Click to place/delete parts, then edit their scripts
- [ ] **Custom Avatars** — Load character from HumanoidDescription
- [ ] **Leaderboard** — Echo points, mission progress

### Phase 2 (Expansion)
- [ ] **Voice Chat** — Roblox Voice API integration
- [ ] **NPCs** — Quest givers, trainers in each district
- [ ] **Clothing Store** — Design and sell cosmetics
- [ ] **Private Servers** — Friend-only realms

### Phase 3 (Dream)
- [ ] **Custom Games** — Players create mini-games with the Studio
- [ ] **AI Mentor** — An NPC that teaches Lua scripting
- [ ] **World Persistence** — DataStores for player creations
- [ ] **Inter-Realm Portals** — Travel to community realms

---

## 🔧 Script Locations Quick Reference

```
ReplicatedStorage
├── Config (ModuleScript)
├── ProfanityFilter (ModuleScript)
├── DistrictData (ModuleScript)
├── ChatEvent (RemoteEvent)
├── ExecuteCode (RemoteEvent)
├── CodeResult (RemoteEvent)
├── TeleportEvent (RemoteEvent)
├── MissionComplete (RemoteEvent)
├── PlayerDataEvent (RemoteEvent)
├── DistrictChange (RemoteEvent)
└── ParticleBurst (RemoteEvent)

ServerScriptService
├── MainServer (Script)
├── PlayerHandler (Script)
├── ChatService (Script)
├── CodeExecutor (Script)
└── DistrictManager (Script)

StarterPlayer → StarterPlayerScripts
├── MainClient (LocalScript)
├── StudioIDE (LocalScript)
├── CodeInjector (LocalScript)
├── ChatUI (LocalScript)
├── Missions (LocalScript)
└── ParticleEffects (LocalScript)

Workspace
├── CentralHub (Script)
├── DayNightCycle (Script)
└── DistrictTemplates (Script)

StarterGui
├── MainHUD (ScreenGui)
├── StudioGUI (ScreenGui)
├── ChatFrame (ScreenGui)
├── LoginScreen (ScreenGui)
└── MissionsFrame (ScreenGui)
```

---

## 📜 License

MIT — Use it, remix it, share it.
