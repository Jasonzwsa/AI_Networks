# AI Networks & Network Security

This website aims to cover as much information as possible to build a strong, vendor-neutral understanding of AI networks and network security. Built with Node.js (React + TypeScript + Vite) and pre-configured for continuous deployment on Netlify.

## What's Inside
- **77 chapters across 16 parts** (Primers P1–P3 + Chapters 1–74, including Rack-scale Power & Liquid Cooling, Multi-tenant GPU Cloud Security, Scale-Across WAN Fabrics, Kubernetes/Slurm AI Orchestration, and an AWS SRD & EFA deep dive) with lazy-loaded JSON data for fast initial load.
- **Better menus & navigation**: Sticky top bar, collapsible multi-part sidebar with per-part progress bars and filter chips (`All`, `Unread`, `Saved`, `Diagrams`), live right-rail **On This Page** scroll-spy TOC, and instant **`Ctrl+K` / `/` Command Palette** search across chapters, glossary terms, and diagrams.
- **Interactive Diagram Studio (53 SVG diagrams)**: Live **Animate Flow** toggle with speed controls (`0.5×`, `1×`, `2×`), element inspection mode, zoom controls, fullscreen lightbox, 6 bespoke protocol simulators, and a dedicated `/diagrams` gallery.
- **Engineering Calculators (`/calculators`)**: Four live interactive calculators covering Clos Fabric Sizing, Collectives & Ring AllReduce (`algbw`/`busbw`), LLM Memory / KV Cache / Decode Speed, and RoCEv2 BDP / PFC Headroom / `NCCL_IB_TC` DSCP conversion.
- **Quiz Studio (507 verified questions)**: Filter by part, chapter, status (`Unanswered`, `Wrong`, `Correct`, `Flagged`), or launch shuffled 10/25-question drills with persistent browser progress.
- **Glossary (425 terms)** with A–Z jump bar, instant filtering, and direct chapter links.
- **Primary Sources (286 references)** categorized across IETF RFCs, academic papers, open specifications, vendor engineering documentation, and press/analyst reports.

## Install it and read offline

The site is an installable web app. On the first visit a service worker saves every chapter, the quiz, glossary, sources and diagrams (about 2.3 MB before compression), so everything works without a connection afterwards.

- **Android (Chrome) or desktop (Chrome, Edge):** tap the download icon in the top bar, or use the browser menu's *Install app*.
- **iPhone or iPad (Safari):** tap *Share*, then *Add to Home Screen*.

When online, pages and chapter data are always fetched fresh; the saved copy is used when the network is unavailable or slow. Each deploy changes the service worker's version (`scripts/build-sw.mjs` hashes every file it saves), so installed copies pick up new content automatically and delete the old one. Edit `scripts/sw-template.js`, never `dist/sw.js`.

## Local Development
```bash
npm install
npm run dev       # Starts Vite dev server using public/data/
npm run build     # Typechecks and builds dist/ (auto-extracts if a local source HTML is present)
```

## Production Build & Netlify Deployment
`netlify.toml` is pre-configured with:
- **Build command:** `npm run build` (runs `extract` → `tsc -b` → `vite build`)
- **Publish directory:** `dist`
- **Node version:** `22`
- **SPA fallback redirect:** `/* → /index.html (200)`

Connect your GitHub repository (`Jasonzwsa/AI_Networks`) in Netlify and every push to `main` will automatically rebuild and deploy.

## Architecture for Future Animated Diagrams
Every diagram renders through `src/components/InteractiveDiagram.tsx` using a stable `diagram.id` (e.g. `diag-hero-fournet`, `diag-collectives-1`, `diag-roce-2`), with bespoke interactive simulators registered in `src/components/DiagramSimulators.tsx`.

## Community, License & Hosting
- **License:** Code is licensed under the [MIT License](LICENSE); educational content and diagrams are licensed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
- **Code of Conduct:** See [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) and [CONTRIBUTING.md](CONTRIBUTING.md).
- **Hosting:** [This site is powered by Netlify](https://www.netlify.com).
