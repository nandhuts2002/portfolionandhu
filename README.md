# NANDHU T S — The Code Dimension

An immersive, scroll-driven 3D portfolio. One continuous camera travels through a single universe — from a
sealed black monolith, through a head made of particles, a solar system of skills, a quiet selection of
projects and a bridge that builds itself, to a final portal.

> *I don't follow the digital world. I create my own.*

## Stack

React 19 · Vite · TypeScript · Three.js · React Three Fiber · Drei · postprocessing · GSAP + ScrollTrigger ·
Lenis · Framer Motion · Tailwind CSS v4 · Zustand

No external 3D models or HDRIs: every environment is procedural geometry, GLSL shaders, particle systems and
canvas-drawn textures, so the whole experience loads from a few small chunks.

## How it works

- **One master timeline** (`src/experience/timeline.ts`) is scrubbed by the page scroll. Camera position, every
  3D parameter and every line of typography are tweens on it, so the film plays forwards *and* backwards in
  step with the scrollbar. Its length is `TOTAL` in `src/experience/layout.ts`.
- **Camera path** (`WAYPOINTS` in `layout.ts`) is two Catmull-Rom curves (position + look-at) sampled by a
  fractional waypoint index that GSAP tweens, then damped for filmic inertia.
- **Scenes** live in `src/experience/scenes/` and hide themselves outside their slice of the timeline, so only
  the visible environment is drawn. They are lazy-loaded as separate chunks.
- **Performance tiers** (`src/lib/device.ts`): phones and weak devices get fewer particles, no MSAA / chromatic
  aberration, and a lower DPR. A `PerformanceMonitor` lowers DPR further if the frame rate drops.
- **Fallback**: no WebGL 2, a render error, or `prefers-reduced-motion` → the same story as a calm, accessible
  page (`src/ui/Lite.tsx`). Visitors with reduced motion can still opt in. Add `?lite` to force it.

## Edit your content

Everything you read on the page lives in [`src/data/content.ts`](src/data/content.ts): name, links, skills
(with experience / proficiency), projects, and the experience milestones.

## Develop

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check + production build into dist/
```
