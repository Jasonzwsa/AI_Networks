# AI Networks & Network Security

This website aims to cover as much information as possible to build a strong, vendor-neutral understanding of AI networks and network security. Built with Node.js (React + TypeScript + Vite) and pre-configured for continuous deployment on Netlify.

## What's Inside
- **71 chapters across 16 parts** (Primers P1–P3 + Chapters 1–68) with lazy-loaded JSON data for fast initial load.
- **Better menus & navigation**: Sticky top bar, collapsible multi-part sidebar with per-part progress bars and filter chips (`All`, `Unread`, `Saved`, `Diagrams`), live right-rail **On This Page** scroll-spy TOC, and instant **`Ctrl+K` / `/` Command Palette** search across chapters, glossary terms, and diagrams.
- **Interactive Diagram Studio (43 SVG diagrams)**: Live **Animate Flow** toggle with speed controls (`0.5×`, `1×`, `2×`), element inspection mode, zoom controls, fullscreen lightbox, and a dedicated `/diagrams` gallery architected for bespoke protocol animations in future iterations.
- **Quiz Studio (448 verified questions)**: Filter by part, chapter, status (`Unanswered`, `Wrong`, `Correct`, `Flagged`), or launch shuffled 10/25-question drills with persistent browser progress.
- **Glossary (385 terms)** with A–Z jump bar, instant filtering, and direct chapter links.
- **Verified Primary Sources (208 sources)** deduplicated and standardised on `datatracker.ietf.org`, plus an interactive `/audit` page documenting all factual, CLI, math, and reference refinements applied during extraction.

## Local Development
```bash
npm install
npm run extract   # Parses AI_Networks_and_Security_Workbook_v4.html + applies verified audit patches
npm run dev       # Starts Vite dev server
```

## Production Build & Netlify Deployment
`netlify.toml` is pre-configured with:
- **Build command:** `npm run build` (runs `extract` → `tsc -b` → `vite build`)
- **Publish directory:** `dist`
- **Node version:** `22`
- **SPA fallback redirect:** `/* → /index.html (200)`

Connect your GitHub repository (`Jasonzwsa/AI_Networks`) in Netlify and every push to `main` will automatically rebuild and deploy.

## Architecture for Future Animated Diagrams
Every diagram renders through `src/components/InteractiveDiagram.tsx` using a stable `diagram.id` (e.g. `diag-hero-fournet`, `diag-collectives-1`, `diag-roce-2`). Future iterations can add a per-ID custom simulator registry (e.g. Ring AllReduce step animator, ECN/PFC buffer watermark simulator, or Clos ECMP vs. packet spraying visualiser) without touching the content pipeline.
