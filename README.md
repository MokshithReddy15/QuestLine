# Questline V5.1 (`QUESTLINE • クエストライン`)

An interactive, gamified skill-tree, social learning hub, and roadmap web application (PWA & standalone HTML) built with React, TypeScript, Vite, and React Flow.

Turn long-term goals into visual skill maps with **Phases**, **Quests**, and **Boss** milestones—complete with a reactive cat companion (`Mochi`), a built-in focus timer, multi-player play modes (`Solo` through `Custom` 5–20 player groups), a Creative Studio with undo/redo history, a 90-day seasonal Arena, a Social Hub, and a portable single-file HTML build (`dist/Questline-V5.1.html`).

---

## Features

- **Interactive Journey Map (`src/components/map/` + `@xyflow/react`)**
  - Visualizes **Phase** and **Boss** waypoints on an interactive canvas with an animated `RippleDotGrid` backdrop, expandable inline task drawers, spring-animated layout repulsion, and an animated cat companion leaping between milestones.
  - Supports completing and reversing/reopening quests (`Undo completion`), with automatic XP, daily cap, streak, and cat position rollback.
  - **Questline Settings (`Options`)** menu beside the map title for **Play mode & members**, **Import/Export blueprint (JSON)**, **Save as template**, **Duplicate roadmap**, **Spectator preview (`#watch=<id>`)**, **Map visibility** (`Private`, `Friends`, `Public`), **Pause progress**, **Hide other cats**, and **Show nearby rivals on the map**.
- **Play Modes, Groups & Lobby (`src/Lobby.jsx`, `src/V5.jsx`, `src/world.js`)**
  - Switch between **Solo**, **Duo**, **Trio**, **Quad**, and **Custom (5–20 players)** modes from the Studio Lobby or modal hub.
  - Run groups with a **Shared roadmap** (shared phases with individual progress) or **Independent** journeys (separate maps ranked by progress & consistency), with joining access controls (`Invite only`, `Approval`, `Public`), group size locks, editor permissions, ownership transfer, and capacity checks when downsizing.
  - Invite friends directly, search players by `@handle`, share group invite codes or `#join=<code>` links, discover public/approval groups, and manage requests from the header **Friends & invitations** button.
- **Creative Studio & History (`src/components/roadmap/`, `src/store/history.jsx`)**
  - Add **Phase**, **Quest**, and **Boss** nodes, drag nodes to adjust desktop or mobile layouts, connect or disconnect edges with confirmation dialogs, edit node titles, base XP, prompts, and **resource links**, and **Fork & Remix** roadmaps.
  - Full **Undo / Redo** history (`Ctrl+Z` / `Ctrl+Shift+Z` / `Ctrl+Y`) across node creation, editing, movement, deletion, and edge changes.
- **Blueprint Creation & Multi-Format Import (`Create`)**
  - Start a new Questline via **Generate with AI** (local template simulation), **Start from scratch**, **Import blueprint**, **Browse templates**, **Fork & Remix**, or **Join with a code**.
  - Import Questline JSON (`format: 'Questline-5'`), Markdown outlines (`# Title`, `## Phase`, `- Quest`, `Boss: Milestone`), plain text, or CSV (`Phase,Quest,Resource` with optional resource URL), plus an optional `roadmap.sh` reference URL. Exported blueprints exclude personal progress, proof photos, chat, and group details.
- **Map Comparison & 90-Day Arena (`src/Lobby.jsx`, `src/race.js`)**
  - Compare **Friends**, **Group**, and **Rivals** in the Map sidebar (`Comparison`) or open the full **90-Day Arena** (`Nearby Rivals`, `Friends`, `My Group`, `Global Top 100`, `Categories`, `Discover`).
  - Every track in a race shares a synchronized XP scale (or `%` Group score using 70% task completion + 30% consistency for independent/consistency-ranked groups), highlights your row, updates positions live, and links rows to player profiles (`ProfileCard`).
  - Track seasonal rank progression (`Gold II` → `Apex`), manage **Friend requests**, and toggle the **7-Day Placement Sprint**.
- **Social Hub (`src/components/social/`)**
  - Three-column community workspace with **Friends & Activity** (`FriendsActivityPanel`), a filterable/sortable **Social Feed** (`All Updates`, `Achievements`, `Suggestions`, `Squad Only` / `Friends Only`), and **Team Chat** (`TeamChatPanel`, `Conversation`, `FullscreenWhatsAppChat`) with group-isolated message history, DMs, quotes, emoji reactions, and pinned proof cards.
- **Daily Quests, Focus Timer & Boss Proofs**
  - Inspect nodes for step-by-step checklists (including partial step completion/unchecking) and resource links, run a 25-minute focus session timer, and submit **Boss Proofs** (image, project URL, or takeaways).
  - Earn XP toward a **500 XP daily fair-play cap**, with a **1.25× streak multiplier** unlocked at 7+ consecutive days.
- **Reactive Cat Companion (`Mochi`)**
  - Sprite-based cat avatar (`cat-0.webp`–`cat-3.webp`) that reflects activity and idle days across six states (`Light`, `Normal`, `Round`, `Plump`, `Chubby`, and animated `Sleep-Off` after 21+ idle days).
- **Offline-Ready PWA, Local Persistence & Standalone HTML**
  - Persists locally in `localStorage` under `questline.v5.1` (with automatic migration from `questline.v5` and `questline.v2` saves on first load when available at the same origin).
  - Includes `vite-plugin-pwa` offline caching plus `build-local.mjs` to bundle the entire app, fonts, and illustrations into a single self-contained `dist/Questline-V5.1.html` file.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | [React 19](https://react.dev/) + [TypeScript 5.9](https://www.typescriptlang.org/) |
| Build Tool & PWA | [Vite 7](https://vite.dev/) + [`vite-plugin-pwa`](https://vite-pwa-org.netlify.app/) + [esbuild](https://esbuild.github.io/) |
| Node Graph Canvas | [`@xyflow/react`](https://reactflow.dev/) |
| State Management | [Zustand 5](https://zustand-demo.pmnd.rs/) (`localStorage` persistence) |
| UI Primitives & Styling | [Tailwind CSS v4](https://tailwindcss.com/) + `@base-ui/react` + `@shadcn/react` + `cva` |
| Typography, Motion & Icons | `@fontsource-variable/inter` & `jetbrains-mono`, [Motion](https://motion.dev/), [Lucide React](https://lucide.dev/) |

---

## Project Structure

```text
Quest_Up/
├── components/ui/              # Shared Base UI / shadcn message & button primitives
├── lib/                        # Utility helpers (cn)
├── public/                     # Static icons, cat sprites, summit banner, font, and PWA manifest
├── src/
│   ├── components/
│   │   ├── arena/              # Seasonal arena view helpers
│   │   ├── cat/                # Reactive CatAvatar (with Sleep-Off animation) and node-jump overlay
│   │   ├── hud/                # Top HUD, Friends/Invitations notice, season progress, and daily XP meter
│   │   ├── layout/             # Animated TopNav (desktop & mobile bottom nav)
│   │   ├── map/                # Journey Map canvas, PhaseNode, RippleDotGrid, and task helpers
│   │   ├── modals/             # AI Architect, Boss Proof, Season Recap, and Invite modals
│   │   ├── profile/            # Profile stats, SVG Skill Radar, Trophy Case, and privacy shortcut
│   │   ├── roadmap/            # Studio canvas, Creative Toolbar, and Node Inspector
│   │   ├── social/             # Social Hub: feed, composer, activity panel, and team chat
│   │   └── squad/              # Sidebar Play mode / Comparison host & Proof feed
│   ├── data/                   # Questline templates, roadmap builder, rivals, and social seed data
│   ├── store/
│   │   ├── history.jsx         # Studio undo/redo history & node/edge deletion confirmation
│   │   ├── progress.js         # Task/step completion, XP rollback, and save schema upgrade
│   │   └── useGameStore.ts     # Zustand store, XP/streak/rank calculations, localStorage sync
│   ├── types/                  # TypeScript domain interfaces (Game, Roadmap, SkillNode, etc.)
│   ├── Lobby.jsx               # Play mode grid, group roster, Arena race tracks, and player cards
│   ├── V5.jsx                  # Questline wizard, group/friend/discover/watch/options dialogs
│   ├── race.js                 # Arena race ranking, athlete projections, and mode capacity checks
│   ├── world.js                # Directory groups, blueprint parser/exporter, team & chat sync
│   ├── index.css               # Design tokens, layout grid, and component styles
│   ├── history.css             # Studio history toolbar, edge hover, and Sleep-Off styles
│   ├── lobby.css               # Lobby, Arena race rails, and modal styles
│   ├── v5.css                  # V5.1 dialog, tabs, and responsive styles
│   └── main.tsx                # App entry point, hash/query routing, focus modal, and demo controls
├── build-local.mjs             # Bundles a standalone single-file HTML build to dist/Questline-V5.1.html
├── check.cjs                   # Core store, mode, blueprint import/export, and race verification suite
├── render.cjs                  # SSR render verification across all play modes and dialogs
├── index.html                  # HTML entry point & PWA metadata
├── package.json                # Scripts and dependencies
├── pnpm-lock.yaml              # pnpm lockfile
├── pnpm-workspace.yaml         # pnpm workspace build settings
├── tsconfig.json               # TypeScript compiler configuration
└── vite.config.ts              # Vite, React, Tailwind v4, alias, and VitePWA configuration
```

---

## Getting Started

### Prerequisites

- **Node.js** (v20+ recommended)
- **pnpm** (or `npm`)

### Installation & Local Development

```bash
# 1. Clone the repository and switch to the V5.1 branch
git clone -b V5.1 https://github.com/pakalapatiakshay/Quest_Up.git
cd Quest_Up

# 2. Install dependencies
pnpm install

# 3. Start the development server (http://localhost:3000)
pnpm dev
```

### Testing, Production Build & Standalone HTML

```bash
# Run logic and SSR render checks (check.cjs & render.cjs)
pnpm test

# Type-check and build to dist/
pnpm build

# Preview the production build locally
pnpm preview

# Type-check and build the single-file standalone desktop HTML (dist/Questline-V5.1.html)
pnpm standalone
```

Once generated, you can open `dist/Questline-V5.1.html` directly in a desktop browser; keep the same file path and browser profile to preserve local progress.

---

## Demo & Scope Notes

- **Demo Controls & Sample Codes:** Use the on-canvas **Demo Controls** drawer (`+5 Idle Days`, `Complete Next Node`, `Simulate Friend Move`, `Reset Demo State`), join simulated directory groups with codes `QL-API`, `QL-RUN`, `QL-SRM`, `QL-DUO`, or `QL-ART`, and inspect the **Friends** modal for simulated requests and invitations.
- **Local Frontend Prototype:** All AI roadmap generation, social feed/chat activity, public groups, approvals, moderation/reports, invitations, and 240 arena rivals run locally via client-side data and `localStorage`—no external backend or API keys are required.
- **External References & Privacy:** A `roadmap.sh` URL attached during import is saved as a study link rather than scraped automatically; privacy preferences apply locally in the browser and do not provide server-side access control. Separate local HTML file paths may have isolated browser storage, and clearing site data removes saved progress.
