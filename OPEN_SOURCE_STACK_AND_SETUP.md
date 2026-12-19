# Prism Slash — Open-Source Stack & `$0` Production Setup Guide

This document defines the complete `$0`-cost, 100% free and open-source technical stack, project layout, GitHub Releases wiring, and CI/CD deployment pipeline for taking the **Prism Slash** landing page prototype in `src/` directly into production for macOS, iOS, and Android browser downloads.

---

## 1. Strict `$0` Free & Open-Source Policy

Every dependency, font, icon, test runner, and hosting target in this repository follows four non-negotiable rules:

- **`$0` Hosting & CI/CD:** Deployed as a pure static bundle to **GitHub Pages** (primary) or **Cloudflare Pages** (optional mirror) via free **GitHub Actions**. Zero servers, zero databases, zero paid edge runtimes.
- **Zero Telemetry & Zero Cookies:** No Google Analytics, no Mixpanel, no Segment, no Plausible paid tiers, no third-party tracking scripts, and no cookie consent banners. Theme preference (`prism-theme`) is stored locally in `localStorage` only.
- **Zero Paid Fonts or Icon Packs:** Uses the native **SF Pro** system font stack (`-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Helvetica Neue", sans-serif`) and **SF Mono** (`"SF Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`) paired with **Lucide React** (ISC license) and our own MIT-licensed inline SVG logos (`src/components/BrandMark.tsx`).
- **Zero Rewrite Risk:** Builds directly on top of the existing `src/` prototype (**Vite + React 19 + TypeScript + Tailwind CSS v4**), removing unused starter-template dependencies (`express`, `@types/express`, `@google/genai`, `dotenv`, `autoprefixer`, `esbuild`) during Phase 0 so the production repository stays lean and static-first.

---

## 2. Production Stack & Licenses

| Layer | Technology | Target Version | License | Cost | Role |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Runtime / Toolchain | Node.js + npm | `22.x LTS+` | MIT | `$0` | Build, lint, test, and CI runtime |
| Bundler | Vite + `@vitejs/plugin-react` | `^8.3.0` / `^6.1.1` | MIT | `$0` | Sub-second dev server & tree-shaken static build |
| UI Framework | React + React DOM | `^19.0.1` | MIT | `$0` | Interactive browser preview, modals, and state |
| Language | TypeScript | `^7.0.2` (or `^5.8+`) | Apache-2.0 | `$0` | Strict static typing (`tsc --noEmit`) |
| Styling | Tailwind CSS v4 + `@tailwindcss/vite` | `^4.3.3` | MIT | `$0` | Dual-theme CSS tokens (`@custom-variant dark`) |
| Icons | `lucide-react` | `^0.546.0` | ISC | `$0` | Crisp 1.5px stroke functional UI icons |
| Unit Tests | Node built-in `node:test` + `tsx` | `Node 22+` / `^4.21.0` | MIT | `$0` | Pure logic tests (FTS5 search, reparenting, OS/release parsing) |
| E2E & Visual Tests | `@playwright/test` | Latest stable | Apache-2.0 | `$0` | Desktop/tablet/mobile E2E, contrast, and zero-overflow checks |
| Linting & Formatting | ESLint v9 (flat config) + `typescript-eslint` + Prettier | Latest stable | MIT | `$0` | Static code quality and formatting gates |
| Release Distribution | GitHub Releases Public REST API | REST v3 | Free public API | `$0` | Version tag, `.dmg`/`.apk`/iOS links, file sizes, SHA-256 checksums |
| Hosting & CI/CD | GitHub Actions + GitHub Pages (or Cloudflare Pages) | Free tier | Free for OSS | `$0` | Automated test, build, and CDN deployment on push to `main` |

---

## 3. Local Development Setup

### Prerequisites
- **Node.js 22 LTS or newer** (`node -v`)
- **npm 10+** (`npm -v`)
- **Git** (`git --version`)

### Install & Run Locally

```bash
# 1. Install dependencies cleanly
npm ci

# 2. Copy the zero-secret environment template
cp .env.example .env.local

# 3. Start local dev server on http://localhost:3000
npm run dev
```

### Phase 0 `package.json` Hardening

The prototype template in this repo currently includes unused backend, AI, and PostCSS/bundler template dependencies (`express`, `@types/express`, `@google/genai`, `dotenv`, `autoprefixer`, `esbuild`) and maps `"lint"` to `"tsc --noEmit"`. During **Phase 0**, update `package.json` to remove those unused packages (`@tailwindcss/vite` handles Tailwind CSS v4 directly without `autoprefixer`), install free dev tools (`eslint`, `@eslint/js`, `typescript-eslint`, `eslint-plugin-react-hooks`, `prettier`, `@playwright/test`), and standardize the npm scripts (using the local `tsx` binary directly so `npm test` runs offline with zero network lookup):

```json
{
  "name": "prism-slash-web",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite --port=3000 --host=0.0.0.0",
    "typecheck": "tsc --noEmit",
    "lint": "eslint .",
    "format:check": "prettier --check .",
    "test": "tsx --test src/utils/*.test.ts",
    "build": "vite build",
    "preview": "vite preview --port=4173 --host=0.0.0.0",
    "check:bundle": "node scripts/check-bundle-budget.mjs",
    "test:e2e": "playwright test"
  }
}
```

---

## 4. Production Project Structure

Preserve every existing component and asset in `src/` and add only clean, modular production files:

```text
/
├── .env.example                          # Public config only (VITE_GITHUB_REPO, VITE_SITE_URL, VITE_BASE_PATH) — zero secrets
├── .github/
│   └── workflows/
│       └── deploy.yml                    # $0 CI/CD: typecheck, lint, unit tests, build, bundle budget, deploy
├── design-assets/                        # Exported standalone SVGs, 1024px RGBA logo PNGs, wallpapers, UI refs
├── public/
│   ├── apple-touch-icon.png              # 180x180 macOS/iOS home screen icon
│   ├── favicon.svg                       # Crisp scalable Prism Slash squircle favicon
│   ├── og-card.png                       # 1200x630 OpenGraph / Twitter social share image
│   ├── robots.txt                        # Search crawler directives + sitemap pointer
│   └── sitemap.xml                       # Canonical URL sitemap
├── scripts/
│   └── check-bundle-budget.mjs           # Automated verifier enforcing < 150 KB gzipped initial JS
├── src/
│   ├── assets/
│   │   └── images/                       # Existing bespoke Sequoia wallpapers & 4 ambient album covers
│   │       ├── sequoia_backdrop_dark_1797701960916.jpg
│   │       ├── sequoia_backdrop_light_1797701961633.jpg
│   │       ├── album_glass_horizon_1797701962545.jpg
│   │       ├── album_alabaster_light_1797701963676.jpg
│   │       ├── album_optical_drift_1797701964168.jpg
│   │       └── album_midnight_silk_1797701964002.jpg
│   ├── components/
│   │   ├── BrandMark.tsx                 # 4 open-source SVG squircle icon styles
│   │   ├── CommandBarModal.tsx           # Interactive ⌘K Spotlight FTS5 search modal
│   │   ├── DownloadAndSourceSection.tsx  # Multi-OS download card, Build-from-Source tabs, Icon/Accent studio
│   │   ├── DownloadModal.tsx             # Native-style download modal with real GitHub Release link & SHA-256
│   │   ├── FeatureShowcase.tsx           # Asymmetric feature grid + playable Web Audio Music Player (⌘M)
│   │   ├── Footer.tsx                    # Quiet footer + inline MIT License disclosure + theme toggle
│   │   ├── InteractiveBrowserPreview.tsx # Hero live browser preview (Vertical Sidebar / Compact Top / Classic Top)
│   │   ├── PerformanceSection.tsx        # Tabular Apple Silicon benchmarks + WebKit vs Chromium table
│   │   └── TopNav.tsx                    # Sticky 56px navbar with Light/Dark toggle, GitHub, OS-aware Download CTA
│   ├── utils/
│   │   ├── ambientAudio.ts               # Zero-dependency Web Audio API ambient focus soundscape synthesizer
│   │   ├── browserEngine.ts              # Pure browser state, FTS5 search, reparenting, RAM calculator
│   │   ├── browserEngine.test.ts         # Node test suite for browser engine logic
│   │   ├── osDetect.ts                   # Pure client-side OS detector (macOS Apple Silicon, iOS, Android, Other)
│   │   ├── osDetect.test.ts              # Unit tests for userAgent / platform detection
│   │   ├── releases.ts                   # Free GitHub Releases API fetcher + sessionStorage cache + static fallback
│   │   └── releases.test.ts              # Unit tests for release asset parsing & checksum extraction
│   ├── App.tsx                           # Application root & global keyboard shortcuts (⌘K, ⌘M, ⌘,)
│   ├── index.css                         # Tailwind v4 + @custom-variant dark + 5 native accent token palettes
│   └── main.tsx                          # React 19 entry point
├── tests/
│   └── e2e/
│       └── landing.spec.ts               # Playwright E2E across 390px / 768px / 1440px in Light & Dark modes
├── eslint.config.js                      # Flat ESLint config for React 19 + TypeScript
├── index.html                            # SEO meta, OpenGraph, Twitter Cards, JSON-LD SoftwareApplication
├── package.json                          # Clean static site scripts & dependencies
├── playwright.config.ts                  # Playwright test runner targeting local Vite preview
├── tsconfig.json                         # Strict TypeScript config
└── vite.config.ts                        # Vite static build with base path & asset copy support
```

---

## 5. Environment Variable Specification (Zero Secrets)

This site is 100% public and static. Never store tokens, API keys, or secrets in `.env` files. Update `.env.example` during Phase 0 to contain only public repository and site metadata:

```dotenv
# Public GitHub repository slug (owner/repo) used to fetch live release metadata
# from the unauthenticated public GitHub Releases API.
VITE_GITHUB_REPO="prismslash/sequoia-browser"

# Public canonical URL used for OpenGraph, sitemap, and GitHub Pages base path detection.
VITE_SITE_URL="https://prismslash.dev"

# Optional Vite base path override for GitHub Pages project sites (e.g., "/sequoia-browser/").
# Leave as "/" for custom domains or Cloudflare Pages root deployments.
VITE_BASE_PATH="/"
```

### Subpath & Root Custom Domain Asset Safety (Zero 404 Guarantee)

To guarantee that wallpapers, album art, favicons, scripts, and OpenGraph images work cleanly on **both** GitHub Pages project subpaths (`https://<user>.github.io/<repo>/`) and root custom domains (`https://prismslash.dev/`):

1. **Trailing-Slash Normalization in `vite.config.ts`:** Normalize `VITE_BASE_PATH` (`const rawBase = env.VITE_BASE_PATH || '/'; const base = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;`) and pass `base` to Vite's config while retaining the static asset copy hook for `src/assets/images/`.
2. **Base-URL-Safe `GENERATED_ASSETS` in `src/utils/browserEngine.ts`:** Replace hardcoded leading-slash strings (`/src/assets/images/...`) with a Node-safe helper `withBasePath(relPath)` that prepends `(import.meta as { env?: { BASE_URL?: string } }).env?.BASE_URL ?? '/'` to `src/assets/images/<file>`. Keeping strings (rather than `.jpg` ES imports) inside `browserEngine.ts` preserves zero-config compatibility with `tsx --test src/utils/browserEngine.test.ts` in Node while resolving cleanly under any Vite `base` path.
3. **Favicons vs. Social Cards in `index.html`:** Reference `%BASE_URL%favicon.svg` and `%BASE_URL%apple-touch-icon.png` so Vite rewrites browser icons for subpath deploys, and use **absolute HTTPS URLs** (`https://prismslash.dev/og-card.png` derived from `VITE_SITE_URL`) for `og:image`, `twitter:image`, and `og:url` (social crawlers reject relative `og:image` paths).
4. **Playwright Preview Server (`playwright.config.ts`):** Configure `webServer.command` as `npm run preview -- --port 4173 --strictPort`, `url: 'http://127.0.0.1:4173'`, and `reuseExistingServer: !process.env.CI` so local runs and GitHub Actions CI never hang or collide on ports.

---

## 6. Free GitHub Releases & Multi-OS Download Architecture

### How It Works (`$0`, Resilient, Offline-Safe)

1. **Static Fallback Manifest (`DEFAULT_RELEASE` in `src/utils/releases.ts`):**
   - Ships compiled inside the bundle so the page renders instantaneously (`LCP < 1.2s`) with zero loading spinners and zero layout shift (`CLS = 0`), even offline, under GitHub API rate limits (60 req/hr per IP), or before the very first release tag is published.
   - Contains structured metadata for all three platforms:
     - **macOS (Apple Silicon M1–M4, macOS 15 Sequoia+):** `SequoiaBrowser-arm64.dmg` (`18.4 MB`, SHA-256 checksum, drag-to-Applications instructions, ad-hoc Gatekeeper command).
     - **iOS (iOS 18+ WebKit Companion):** Public TestFlight / GitHub release `.ipa` & Xcode build instructions.
     - **Android (Android 13+ Native Shell):** `PrismSlash-arm64-v8a.apk` (SHA-256 verification & direct GitHub Release `.apk` link).

2. **Live Public GitHub Releases Hydration (`fetchLatestRelease`):**
   - On client mount (non-blocking background request), checks `sessionStorage` for a cached entry younger than **15 minutes** (`900_000 ms`).
   - If stale or missing, fetches `https://api.github.com/repos/${VITE_GITHUB_REPO}/releases/latest` with `Accept: application/vnd.github+json` and an `AbortController` timeout (`4500 ms`).
   - Matches `.dmg` (macOS), `.ipa` (iOS), `.apk` (Android), and `SHA256SUMS.txt` (or SHA-256 lines in `release.body`) via pure parser functions.
   - If the request fails (network offline, 404 before first release tag, or 403 rate limit), silently retains `DEFAULT_RELEASE` with zero console errors or broken UI.

3. **Automatic OS Detection (`src/utils/osDetect.ts`):**
   - Pure function `detectVisitorPlatform(userAgent, maxTouchPoints)` returning `'macos' | 'ios' | 'android' | 'other'`.
   - Highlights the visitor's matching platform pill/tab in the Download Card and Download Modal while keeping **macOS Apple Silicon (`.dmg`)** one click away for every visitor (e.g., someone inspecting the site from an iPhone or Windows/Linux machine).

---

## 7. Ready-to-Use `$0` CI/CD Workflow (`.github/workflows/deploy.yml`)

Save this workflow at `.github/workflows/deploy.yml` in Phase 5 to automatically verify and deploy every push to `main` onto **GitHub Pages** for `$0`:

```yaml
name: Verify & Deploy Prism Slash Web

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: pages
  cancel-in-progress: true

jobs:
  verify-and-build:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Setup Node.js 22
        uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm

      - name: Install dependencies
        run: npm ci

      - name: Typecheck
        run: npm run typecheck

      - name: Lint
        run: npm run lint

      - name: Run unit tests
        run: npm test

      - name: Build static production bundle
        env:
          VITE_GITHUB_REPO: ${{ vars.VITE_GITHUB_REPO || 'prismslash/sequoia-browser' }}
          VITE_SITE_URL: ${{ vars.VITE_SITE_URL || 'https://prismslash.dev' }}
          VITE_BASE_PATH: ${{ vars.VITE_BASE_PATH || '/' }}
        run: npm run build

      - name: Verify gzipped JS bundle budget (< 150 KB)
        run: npm run check:bundle

      - name: Install Playwright Chromium & run E2E checks
        run: |
          npx playwright install --with-deps chromium
          npm run test:e2e

      - name: Configure GitHub Pages
        if: github.ref == 'refs/heads/main' && github.event_name != 'pull_request'
        uses: actions/configure-pages@v5

      - name: Upload GitHub Pages artifact
        if: github.ref == 'refs/heads/main' && github.event_name != 'pull_request'
        uses: actions/upload-pages-artifact@v3
        with:
          path: ./dist

  deploy:
    if: github.ref == 'refs/heads/main' && github.event_name != 'pull_request'
    needs: verify-and-build
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - name: Deploy to GitHub Pages
        id: deployment
        uses: actions/deploy-pages@v4
```

### Alternative `$0` Host: Cloudflare Pages
If hosting on **Cloudflare Pages** instead of GitHub Pages:
- Connect the GitHub repository in the Cloudflare Pages dashboard (Free plan: unlimited bandwidth, global CDN).
- **Build command:** `npm run typecheck && npm test && npm run build && npm run check:bundle`
- **Build output directory:** `dist`
- **Environment variables:** `NODE_VERSION=22`, `VITE_GITHUB_REPO=prismslash/sequoia-browser`, `VITE_SITE_URL=https://prismslash.dev`, `VITE_BASE_PATH=/`

---

## 8. Standard Verification Commands

Run these commands locally and in CI before every phase sign-off:

```bash
# 1. Strict TypeScript check
npm run typecheck

# 2. ESLint static analysis
npm run lint

# 3. Fast Node unit tests (browser engine, OS detection, GitHub Releases parser)
npm test

# 4. Production Vite static bundle
npm run build

# 5. Enforce < 150 KB gzipped initial JS budget
npm run check:bundle

# 6. Full Playwright E2E suite (390px, 768px, 1440px in Light & Dark modes)
npm run test:e2e
```
