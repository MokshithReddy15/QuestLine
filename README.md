# Questline (`QUESTLINE • クエストライン`)

An interactive, gamified skill-tree, social learning hub, and roadmap web application (PWA) built with React, TypeScript, Vite, and React Flow.

Turn long-term goals into visual skill maps with **Phases**, **Quests**, and **Boss** milestones—complete with a reactive cat companion, a built-in focus timer, a creative roadmap studio, a 90-day seasonal arena, and a full Social Hub for squad feeds and team chat.

---

## Features

- **Interactive Journey Map (`src/components/map/` + `@xyflow/react`)**
  - Visualizes **Phase** and **Boss** waypoints on an interactive canvas with an animated `RippleDotGrid` backdrop, expandable inline task drawers, spring-animated layout repulsion, and an animated cat companion leaping between milestones.
- **Creative Studio (`Fork & Remix`)**
  - Fork any questline into an editable copy, add new Phase/Quest/Boss nodes, drag nodes to rearrange layouts, connect or remove edges, and edit node titles, base XP, and prompts.
- **Social Hub (`src/components/social/`)**
  - Three-column community workspace with **Friends & Activity** (`FriendsActivityPanel`), a filterable/sortable **Social Feed** (`SocialFeed`, `PostComposer`, `FeedPostCard`) supporting achievements, tips, boss proof certificates, and comments, plus **Team Chat** (`TeamChatPanel`, `Conversation`, `FullscreenWhatsAppChat`) for squad and DM threads.
- **AI Architect & Recalibration (Local Simulation)**
  - Generate custom 14–120 day roadmaps tailored by goal, skill level (`Beginner`, `Intermediate`, `Advanced`), and weekly hours across `Tech`, `Fitness`, `Academics`, and `Creative` categories.
  - Use **AI Recalibrate** to redistribute overdue quests across the next 10 days without losing your streak.
- **Daily Quests, Focus Timer & Boss Proofs**
  - Inspect nodes for step-by-step checklists and learning resource links, run a built-in 25-minute focus session timer, and submit **Boss Proofs** (image, project URL, or multi-line takeaways) to clear milestones.
  - Earn XP toward a **500 XP daily fair-play cap**, with a **1.25× streak multiplier** unlocked at 7+ consecutive days.
- **Reactive Cat Companion (`Mochi`)**
  - Sprite-based cat avatar (`cat-0.webp`–`cat-3.webp`) that reflects activity and idle days across six states (`Light`, `Normal`, `Round`, `Plump`, `Chubby`, and `Sleep-Off` after 21+ idle days).
- **90-Day Arena & Profile**
  - Compare seasonal XP across **My Squads**, **Nearby Rivals**, **Global Top 100**, and **Categories** leaderboards (`Gold II` → `Apex`), toggle a **7-Day Placement Sprint**, view your 5-axis **Skill Radar** and **Trophy Case**, and export a shareable **Season Recap** card.
- **Offline-Ready PWA & Demo Controls**
  - State persists locally in `localStorage` (`questline.v2`) with `vite-plugin-pwa` offline caching and an on-canvas **Demo Controls** drawer (`+5 Idle Days`, `Complete Next Node`, `Simulate Friend Move`, `Reset Demo State`).

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | [React 19](https://react.dev/) + [TypeScript 5.9](https://www.typescriptlang.org/) |
| Build Tool & PWA | [Vite 7](https://vite.dev/) + [`vite-plugin-pwa`](https://vite-pwa-org.netlify.app/) |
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
│   │   ├── arena/              # 90-day seasonal leaderboards and rank ladder
│   │   ├── cat/                # Reactive CatAvatar and node-jump overlay
│   │   ├── hud/                # Top HUD, season progress, and daily XP meter
│   │   ├── layout/             # Animated TopNav (desktop & mobile bottom nav)
│   │   ├── map/                # Journey Map canvas, PhaseNode, RippleDotGrid, task helpers
│   │   ├── modals/             # AI Architect, Boss Proof, Season Recap, and Invite modals
│   │   ├── profile/            # Profile stats, SVG Skill Radar, and Trophy Case
│   │   ├── roadmap/            # Studio canvas, Creative Toolbar, and Node Inspector
│   │   ├── social/             # Social Hub: feed, composer, activity panel, and team chat
│   │   └── squad/              # Squad roster, nudges, and proof activity feed
│   ├── data/                   # Questline templates, roadmap builder, rivals, and social seed data
│   ├── store/                  # Zustand store, XP/streak/rank calculations, localStorage sync
│   ├── types/                  # TypeScript domain interfaces (Game, Roadmap, SkillNode, etc.)
│   ├── index.css               # Design tokens, layout grid, and component styles
│   └── main.tsx                # App entry point, routing, focus modal, and demo controls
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
- **pnpm** (`packageManager` is configured as `pnpm@12.3.4`; `npm` also works)

### Installation & Local Development

```bash
# 1. Clone the repository
git clone https://github.com/pakalapatiakshay/Quest_Up.git
cd Quest_Up

# 2. Install dependencies
pnpm install

# 3. Start the development server (http://localhost:3000)
pnpm dev
```

### Production Build & Preview

```bash
# Type-check and build to dist/
pnpm build

# Preview the production build locally
pnpm preview
```

---

## Notes

- All AI roadmap generation, social feed/chat activity, squad actions, and 240 arena rivals run locally via simulated client-side data and `localStorage`—no external backend or API keys are required.
