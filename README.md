# OUR FOREVER

> **A Love Story Beyond Time** — A personalized, cinematic 3D anniversary web experience.

## Phase 01 Status: Project Foundation & Setup

This repository currently contains the clean, scalable foundation for **OUR FOREVER**:

- React + Vite (JavaScript, no TypeScript)
- Tailwind CSS v4 with luxury design tokens (`Deep Black`, `Champagne Gold`, `Warm Gold`, `Dark Marble`, `Ivory`, `Soft White`)
- Single persistent Three.js / React Three Fiber `<Canvas>` shared across all 8 future chapters
- Minimal atmospheric backdrop inside the canvas (gold dust motes & warm lighting)
- Reusable loading screen, navigation header, 8-chapter menu drawer, and bottom control panel foundation
- Zustand global state store (`experienceStore.js`)
- Centralized editable anniversary configuration (`anniversaryData.js`)
- Responsive layout for desktop, laptop, tablet, and mobile devices

## Tech Stack

- **React** & **Vite** (JavaScript)
- **Three.js**, **React Three Fiber**, **Drei**
- **GSAP** & **Framer Motion**
- **Zustand**
- **Tailwind CSS**

## Project Structure

```text
our-forever/
├── public/
│   ├── models/
│   │   ├── environments/
│   │   └── objects/
│   ├── textures/
│   ├── images/
│   │   └── memories/
│   ├── audio/
│   └── fonts/
├── src/
│   ├── app/
│   │   ├── App.jsx
│   │   └── Experience.jsx
│   ├── components/
│   │   ├── canvas/
│   │   │   ├── AmbientBackdrop.jsx
│   │   │   ├── CanvasErrorBoundary.jsx
│   │   │   └── ExperienceCanvas.jsx
│   │   ├── navigation/
│   │   │   ├── ChapterMenu.jsx
│   │   │   └── NavigationHeader.jsx
│   │   ├── controls/
│   │   │   └── ControlPanel.jsx
│   │   └── loading/
│   │       └── LoadingScreen.jsx
│   ├── scenes/
│   │   ├── Invitation/
│   │   ├── GrandEntrance/
│   │   ├── SpecialMessage/
│   │   ├── LoveStory/
│   │   ├── Memories/
│   │   ├── LoveLetter/
│   │   ├── HiddenSurprise/
│   │   └── Forever/
│   ├── systems/
│   │   ├── camera/
│   │   ├── animation/
│   │   ├── interaction/
│   │   ├── scene/
│   │   ├── audio/
│   │   └── loading/
│   ├── store/
│   │   └── experienceStore.js
│   ├── data/
│   │   ├── anniversaryData.js
│   │   └── sceneConfig.js
│   ├── hooks/
│   │   └── useExperienceShortcuts.js
│   ├── utils/
│   │   └── cn.js
│   ├── styles/
│   │   ├── globals.css
│   │   └── tokens.css
│   └── main.jsx
├── blender/
│   ├── environments/
│   ├── objects/
│   └── exports/
├── index.html
├── vite.config.js
├── package.json
└── README.md
```

## Getting Started

```bash
# Install dependencies
npm install

# Start the development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Personalizing Content

Edit `src/data/anniversaryData.js` to replace the placeholder values:

- `recipientName`
- `anniversaryDate`
- `messages` (`opening`, `special`, `final`)
- `memories` (image paths, captions, dates)
- `settings` (`cameraMode`, `automaticProgression`, `music`, `audioTrack`)

Default settings:

- `cameraMode`: `"hybrid"`
- `automaticProgression`: `true`
- `music`: `true`

## Keyboard Shortcuts

- `Space` — Play / Pause
- `ArrowLeft` / `ArrowRight` — Previous / Next chapter
- `M` — Toggle music state
- `Escape` — Close chapter menu

## Architectural Decisions (Final)

- **Camera**: Hybrid Camera
- **Navigation**: Automatic Story Progression + Manual Controls
- **Graphics**: Cinematic Realistic
- **Canvas**: Single persistent 3D `<Canvas>` shared across all 8 chapters
- **No backend, database, or authentication**
