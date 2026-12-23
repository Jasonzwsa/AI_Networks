# Contributing to AI Networks & Network Security

Contributions are welcome — including factual corrections, updated references, UI enhancements, and animated diagram improvements.

## How to Propose Changes

1. **Create a branch (or fork the repository):**
   - **External contributors (recommended):** Fork `Jasonzwsa/AI_Networks` on GitHub, clone your fork, and create a descriptive branch:
     ```bash
     git checkout -b fix/roce-ecn-diagram
     ```
   - **Repository collaborators:** Create a feature branch directly from `main` (direct pushes to `main` are restricted):
     ```bash
     git checkout -b feat/animate-ring-allreduce
     ```

2. **Install dependencies and run locally:**
   ```bash
   npm install
   npm run dev
   ```

3. **Verify your build before opening a Pull Request:**
   ```bash
   npm run build
   ```
   This runs content extraction (`scripts/extract-workbook.mjs`), TypeScript typechecking (`tsc -b`), and the Vite production build (`vite build`).

4. **Open a Pull Request into `main`:**
   - Fill out the PR checklist and include primary references (RFCs, specifications, papers, or vendor documentation) for any factual or technical updates.
   - The automated `Build & Typecheck` CI workflow will run on your PR.
   - All merges into `main` require review and approval from the repository owner (`@Jasonzwsa`).
