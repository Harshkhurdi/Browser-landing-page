# Prism Slash — Antigravity Phased Prompt Engine

Copy and paste **one prompt at a time** into **Antigravity**. Every prompt activates `AGENT.md`, scopes work strictly to a single phase, coordinates parallel **`Neon (high)`** subagents under **`Neon (xhigh)`**, enforces hard automated verification gates, and ends with a mandatory **STOP for review** before proceeding.

---

## Prompt 0 — Phase 0: Repository Audit, Static Hardening & Tooling Baseline

```text
Read AGENT.md, OPEN_SOURCE_STACK_AND_SETUP.md, and ANTIGRAVITY_SOP_AND_REQUIREMENTS.md completely before editing any file.
Act as Neon (xhigh) Orchestrator and execute ONLY Phase 0.

Objectives:
1. Audit all existing files in src/ and design-assets/ and confirm zero regressions to the working landing page prototype.
2. Harden package.json for a $0 static production site:
   - Remove unused starter-template dependencies (express, @types/express, @google/genai, dotenv, autoprefixer, esbuild) if unused in src/.
   - Install free open-source dev tools: eslint, @eslint/js, typescript-eslint, eslint-plugin-react-hooks, prettier, @playwright/test.
   - Standardize npm scripts: dev, typecheck, lint, format:check, test ("tsx --test src/utils/*.test.ts" — local binary, offline-safe), build, preview, check:bundle, test:e2e.
3. Add flat ESLint config (eslint.config.js) and .prettierrc matching TypeScript + React 19.
4. Update .env.example to contain ONLY public non-secret variables (VITE_GITHUB_REPO, VITE_SITE_URL, VITE_BASE_PATH).
5. Create scripts/check-bundle-budget.mjs that inspects dist/assets/*.js after build and fails if total initial gzipped JS >= 150 KB.
6. Ensure vite.config.ts reads VITE_BASE_PATH (defaulting to "/" and normalizing a trailing slash) for GitHub Pages subpath and Cloudflare Pages root compatibility while preserving static asset handling.

Parallel Dispatch (per AGENT.md Disjoint File Ownership Matrix):
- Wave 0A:
  - Releases-SEO [Neon (high)]: Update .env.example and vite.config.ts base-path support.
  - QA-Perf [Neon (high)]: Create eslint.config.js, .prettierrc, and scripts/check-bundle-budget.mjs.
- Wave 0B (Orchestrator integration):
  - Neon (xhigh): Update package.json dependencies/scripts, run npm install, and resolve any lint findings cleanly.

Mandatory Verification Gate (run all and paste exact summary):
- npm run typecheck
- npm run lint
- npm test
- npm run build
- npm run check:bundle

HARD STOP: Present the Phase 0 verification report (including exact gzipped JS KB) and STOP. Do not start Phase 1 until I approve.
```

---

## Prompt 1 — Phase 1: Free GitHub Releases Integration & Multi-OS Detection

```text
Read AGENT.md and ANTIGRAVITY_SOP_AND_REQUIREMENTS.md.
Act as Neon (xhigh) Orchestrator and execute ONLY Phase 1.

Objectives:
1. Create src/utils/osDetect.ts — pure, deterministic OS detection (macos, ios, android, other) from navigator.userAgent / navigator.maxTouchPoints, with helper metadata for platform labels, file extensions (.dmg, iOS, .apk), and Apple Silicon / Sequoia copy.
2. Create src/utils/releases.ts — zero-cost public GitHub Releases integration:
   - Export a complete static fallback manifest (DEFAULT_RELEASE) supporting macOS Apple Silicon (.dmg), iOS (TestFlight / source build), and Android (.apk), including version tag, release date, file sizes, SHA-256 checksums, and release notes URL.
   - Export pure parsers (parseGitHubRelease, extractSha256FromNotes) that extract real asset download URLs, byte sizes, and SHA-256 hashes from a GitHub Releases API payload.
   - Export fetchLatestRelease(repoSlug) with 15-minute sessionStorage caching, 4500ms AbortController timeout, and silent fallback to DEFAULT_RELEASE on offline/404/rate-limit with zero console errors.
3. Write comprehensive node:test unit tests in src/utils/osDetect.test.ts and src/utils/releases.test.ts covering macOS/iOS/Android/Windows/Linux detection, GitHub Releases JSON parsing, SHA-256 checksum parsing, cache hits, and offline fallback.

Parallel Dispatch (per AGENT.md Disjoint File Ownership Matrix):
- Wave 1A:
  - Releases-SEO [Neon (high)]: Implement src/utils/osDetect.ts and src/utils/releases.ts.
  - QA-Perf [Neon (high)]: Implement src/utils/osDetect.test.ts and src/utils/releases.test.ts (importing the exported pure functions).

Mandatory Verification Gate:
- npm run typecheck
- npm run lint
- npm test (confirm browserEngine.test.ts, osDetect.test.ts, and releases.test.ts all pass)

HARD STOP: Summarize Phase 1 test results and fallback behavior, then STOP for review before Phase 2.
```

---

## Prompt 2 — Phase 2: Multi-OS Download UI Wiring & Interactive Demo Parity

```text
Read AGENT.md, ANTIGRAVITY_SOP_AND_REQUIREMENTS.md, and inspect design-assets/ui-*.png for visual reference.
Act as Neon (xhigh) Orchestrator and execute ONLY Phase 2.

Objectives:
1. Wire fetchLatestRelease() and detectVisitorPlatform() into src/App.tsx and pass live release state (with instant static fallback — zero layout shift, zero loading flash) down to TopNav, Hero CTAs, DownloadAndSourceSection, and DownloadModal.
2. Upgrade DownloadModal.tsx and DownloadAndSourceSection.tsx to support all three platforms seamlessly:
   - Auto-select the visitor's detected OS (defaulting to macOS Apple Silicon .dmg on desktop macOS/other, highlighting iOS on iPhone/iPad, Android .apk on Android) while keeping a clean segmented platform switcher (macOS · iOS · Android) one click away.
   - Display real version tag, file size (tabular-nums), direct GitHub Release asset link when published (or graceful native download simulation + source-build instructions when pre-release/offline), platform-specific install guide, and 1-click SHA-256 copy with confirmation feedback.
3. Harden interactive demos for zero leaks & full keyboard accessibility:
   - In DownloadModal.tsx, store any download-progress interval ID in a useRef and clear it on modal close, restart, or unmount (fixing the handleRestartDownload timer leak).
   - Add Tab focus trapping and automatic focus restoration to the triggering button on Escape/close in both DownloadModal.tsx and CommandBarModal.tsx.
   - Confirm ambientAudio.ts initializes/resumes AudioContext strictly on user gesture and disposes cleanly on unmount alongside URL.revokeObjectURL cleanup.
   - Preserve 100% of existing interactive craft and visual tokens from src/: Light/Dark toggle (@custom-variant dark), Hero live browser preview Side <-> Top toggle (0 reloads, CLS = 0), Spotlight Command Bar (⌘K), playable Web Audio Music Player (⌘M) with 4 ambient tracks + local audio loader + synced tab mute equalizers, 4 SVG logo styles, and 5 native accent palettes.

Parallel Dispatch (per AGENT.md Disjoint File Ownership Matrix):
- Wave 2A:
  - Interactive-Demos [Neon (high)]: Update src/components/DownloadModal.tsx (macOS/iOS/Android switcher, real release links, SHA-256 copy, interval ref cleanup, focus trap & restoration) and src/components/CommandBarModal.tsx (focus trap & focus restoration on close).
  - Design-UI [Neon (high)]: Update src/components/TopNav.tsx and src/components/DownloadAndSourceSection.tsx for OS-aware CTA copy, live version/size metadata (clean unboxed text, zero loud pills), and platform selector.
- Wave 2B (Orchestrator integration):
  - Neon (xhigh): Wire release hydration and OS state in src/App.tsx without breaking any existing keyboard shortcuts or state handlers.

Mandatory Verification Gate:
- npm run typecheck
- npm run lint
- npm test
- npm run build
- npm run check:bundle

HARD STOP: Confirm zero regressions across all existing interactive demos and report updated gzipped JS KB, then STOP for review before Phase 3.
```

---

## Prompt 3 — Phase 3: SEO, OpenGraph Social Card, Structured Data & LCP/CLS Polish

```text
Read AGENT.md and ANTIGRAVITY_SOP_AND_REQUIREMENTS.md (Section 4).
Act as Neon (xhigh) Orchestrator and execute ONLY Phase 3.

Objectives:
1. Create static SEO & brand assets in public/ (do NOT move or delete anything in src/assets/ or design-assets/):
   - public/favicon.svg (clean standalone copy of design-assets/logo-prism-slash.svg)
   - public/apple-touch-icon.png (180x180 PNG rendered cleanly from logo-prism-slash.svg)
   - public/og-card.png (1200x630 crisp OpenGraph / Twitter social share card featuring the Prism Slash squircle mark, dark Sequoia backdrop aesthetic, and crisp headline)
   - public/robots.txt (Allow all + Sitemap pointer)
   - public/sitemap.xml (valid canonical sitemap)
2. Upgrade index.html with complete SEO & social tags:
   - Calibrated <title>, <meta name="description">, <link rel="canonical">, dual <meta name="theme-color"> for dark/light, and subpath-safe %BASE_URL%favicon.svg + %BASE_URL%apple-touch-icon.png links.
   - Full OpenGraph (og:type, og:site_name, og:url, og:title, og:description, og:image, og:image:width, og:image:height, og:image:alt) and Twitter Card (summary_large_image) tags using the absolute HTTPS URL https://prismslash.dev/og-card.png (never a relative path).
   - Valid JSON-LD <script type="application/ld+json"> SoftwareApplication schema ($0 price, MIT license, macOS/iOS/Android OS list, downloadUrl).
3. Optimize above-the-fold media loading & subpath asset resolution for LCP < 1.2s, CLS = 0, and zero subpath 404s:
   - Update GENERATED_ASSETS in src/utils/browserEngine.ts with a Node-safe withBasePath() helper using (import.meta.env?.BASE_URL ?? '/') so wallpapers and album art resolve cleanly under both "/" and "/<repo>/" without breaking tsx --test.
   - Ensure hero wallpaper <img> uses explicit width/height or aspect container, fetchPriority="high", and decoding="async".
   - Ensure below-the-fold album covers use loading="lazy" and explicit width/height attributes.

Parallel Dispatch (per AGENT.md Disjoint File Ownership Matrix):
- Wave 3A:
  - Releases-SEO [Neon (high)]: Create public/favicon.svg, public/apple-touch-icon.png, public/og-card.png, public/robots.txt, public/sitemap.xml, and update index.html SEO + JSON-LD.
  - Design-UI [Neon (high)]: Apply explicit image sizing and loading="lazy" optimizations in src/components/FeatureShowcase.tsx (strictly zero layout shifts).
- Wave 3B:
  - Interactive-Demos [Neon (high)]: Add Node-safe withBasePath() resolution to GENERATED_ASSETS in src/utils/browserEngine.ts and apply explicit hero image fetchPriority="high", decoding="async", and sizing in src/components/InteractiveBrowserPreview.tsx without altering zero-reload reparenting.

Mandatory Verification Gate:
- npm run typecheck
- npm run lint
- npm test
- npm run build
- npm run check:bundle
- Verify JSON-LD parses cleanly as valid JSON and dist/ contains favicon.svg, apple-touch-icon.png, og-card.png, robots.txt, and sitemap.xml.

HARD STOP: Present the Phase 3 SEO & asset checklist and STOP for review before Phase 4.
```

---

## Prompt 4 — Phase 4: Playwright E2E Matrix, Accessibility & Lighthouse Audit

```text
Read AGENT.md and ANTIGRAVITY_SOP_AND_REQUIREMENTS.md (Sections 1 & 5).
Act as Neon (xhigh) Orchestrator and execute ONLY Phase 4.

Objectives:
1. Create playwright.config.ts configured to serve the production build (npm run preview -- --port 4173 --strictPort, url http://127.0.0.1:4173, reuseExistingServer: !process.env.CI) and run headless Chromium cleanly.
2. Create tests/e2e/landing.spec.ts verifying every hard requirement:
   - Zero console errors, zero uncaught page errors, zero broken images (naturalWidth > 0).
   - Zero cookies (document.cookie === "") and zero third-party analytics/tracking network calls.
   - Responsive zero-overflow checks (scrollWidth <= innerWidth) at 390px (iPhone), 768px (iPad), and 1440px (Desktop) in BOTH Dark Mode and Light Mode, plus mobile sticky header <= 15% viewport height.
   - Hero live browser preview: typing in #live-reparent-note, switching Vertical Sidebar -> Compact Top Bar -> Classic Top Tabs -> Vertical Sidebar, asserting 0 reloads, preserved text, and zero vertical layout shift (CLS = 0).
   - Spotlight Command Bar (⌘K): opening via keyboard and button, filtering "webkit", navigating with keyboard, closing with Escape, and confirming focus restores to the triggering element.
   - Music Player (⌘M): switching tracks, toggling Play/Pause, toggling per-tab Mute/Unmute.
   - Studio Switcher: switching icon styles and accent palettes updates [data-accent] and BrandMark.
   - Multi-OS Download Modal: switching macOS / iOS / Android tabs, copying SHA-256 hash, closing with Escape (verifying focus restoration and zero background timer errors), and verifying release fallback works when GitHub API is mocked offline/500.
   - WCAG AA contrast sanity checks on primary text, secondary text, and accent buttons in both Dark and Light modes.
3. Run a Lighthouse audit against the local preview build and confirm:
   - Performance >= 98, Accessibility = 100, Best Practices = 100, SEO = 100, LCP < 1.2s, CLS = 0.
   - Fix any regressions found via the Recovery Protocol in AGENT.md.

Parallel Dispatch (per AGENT.md Disjoint File Ownership Matrix):
- Wave 4A:
  - QA-Perf [Neon (high)]: Create playwright.config.ts and tests/e2e/landing.spec.ts, run Playwright E2E suite, run bundle & Lighthouse audit.
- Wave 4B (only if defects surface):
  - Dispatch targeted fixes to the owning specialist (Design-UI, Interactive-Demos, or Releases-SEO), then re-run QA-Perf verification.

Mandatory Verification Gate:
- npm run typecheck
- npm run lint
- npm test
- npm run build
- npm run check:bundle
- npm run test:e2e
- Lighthouse score summary (Performance, Accessibility, Best Practices, SEO, LCP, CLS)

HARD STOP: Present full E2E, contrast, privacy, bundle, and Lighthouse results, then STOP for review before Phase 5.
```

---

## Prompt 5 — Phase 5: `$0` CI/CD Pipeline & Final Production Release Gate

```text
Read AGENT.md, OPEN_SOURCE_STACK_AND_SETUP.md (Section 7), and ANTIGRAVITY_SOP_AND_REQUIREMENTS.md (Section 6).
Act as Neon (xhigh) Orchestrator and execute ONLY Phase 5.

Objectives:
1. Create .github/workflows/deploy.yml implementing the $0 GitHub Actions CI/CD pipeline (actions/checkout@v4, actions/setup-node@v4, typecheck, lint, unit tests, build, bundle budget check, Playwright E2E, actions/configure-pages@v5, actions/upload-pages-artifact@v3, and actions/deploy-pages@v4 on main).
2. Validate the workflow YAML syntax and run a subpath smoke build (VITE_BASE_PATH="/sequoia-browser/" npm run build) confirming dist/index.html and bundled assets contain zero root-only /src/assets/ 404 paths, then restore the default root build (npm run build).
3. Run a full clean-room production verification pass across all scripts and check every single item in the Definition of Done (ANTIGRAVITY_SOP_AND_REQUIREMENTS.md Section 6).
4. Confirm design-assets/ still contains only valid .png and .svg files and zero temporary files remain in the repository.

Parallel Dispatch:
- Wave 5A:
  - Releases-SEO [Neon (high)]: Create .github/workflows/deploy.yml and verify root + subpath build compatibility.
  - QA-Perf [Neon (high)]: Execute full clean-room verification suite and produce the final Definition of Done sign-off matrix.

Mandatory Final Gate:
- npm run typecheck
- npm run lint
- npm test
- npm run build
- npm run check:bundle
- npm run test:e2e

HARD STOP: Deliver the final Definition of Done sign-off table and exact GitHub Pages / Cloudflare Pages activation steps.
```

---

## Utility Prompt A — Surgical Bug-Fix

```text
Read AGENT.md before making any edits.
Act as Neon (xhigh) Orchestrator to perform a surgical bug-fix without touching unrelated working code.

Bug Report:
- Symptom: <describe exact visible bug, viewport, and theme>
- Reproduction steps: <1-3 steps>
- Expected behavior: <exact expected outcome>

Rules:
1. Identify the single owning specialist from the Disjoint File Ownership Matrix in AGENT.md and restrict edits strictly to affected lines.
2. Add or update a unit test (src/utils/*.test.ts) or Playwright E2E assertion (tests/e2e/landing.spec.ts) that fails before the fix and passes after.
3. Run the full verification gate (npm run typecheck, npm run lint, npm test, npm run build, npm run check:bundle, npm run test:e2e).
4. Report root cause, minimal diff summary, and passing test output, then STOP.
```

---

## Utility Prompt B — Visual Parity & Lighthouse Audit

```text
Read AGENT.md and ANTIGRAVITY_SOP_AND_REQUIREMENTS.md.
Act as Neon (xhigh) Orchestrator with QA-Perf [Neon (high)] to run a non-destructive Visual Parity & Performance Audit against design-assets/ui-*.png.

Audit Scope:
1. Build and serve dist/ via npm run build && npm run preview.
2. Capture fresh screenshots at 1440x900 (Dark & Light), 768x1024 (Dark & Light), and 390x844 (Dark & Light) into a temporary directory outside design-assets/ (clean up temp dir when finished).
3. Compare visual hierarchy, spacing, frosted glass contrast, typography, and interactive controls against design-assets/ui-hero-dark-sidebar.png, ui-hero-light-compact-top.png, ui-music-player-and-features.png, ui-download-modal.png, and ui-mobile-390.png.
4. Measure exact gzipped JS size, LCP, CLS, Lighthouse scores (Perf/A11y/BP/SEO), cookies count, and third-party network calls.
5. Output a severity-ranked defect list (High / Medium / Low) with concrete file-level fixes and STOP before editing any code.
```
