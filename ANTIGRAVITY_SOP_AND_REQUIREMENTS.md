# Prism Slash — Antigravity SOP & Production Requirements

This Standard Operating Procedure (SOP) defines the hard numeric budgets, exact design-system tokens, interactive feature parity requirements, SEO specifications, phased build gates, and Definition of Done for shipping the **Prism Slash** production download website.

---

## 1. Hard Numeric Performance, Accessibility & Privacy Budgets

Every production build must pass all budgets below without exception:

| Category | Metric | Hard Budget | Verification Method |
| :--- | :--- | :--- | :--- |
| **Lighthouse** | Performance | **≥ 98** | Lighthouse CLI / DevTools against `npm run preview` |
| **Lighthouse** | Accessibility | **100** | Lighthouse + Playwright keyboard & ARIA checks |
| **Lighthouse** | Best Practices | **100** | Lighthouse + zero console errors / zero mixed content |
| **Lighthouse** | SEO | **100** | Lighthouse + meta/OG/JSON-LD/sitemap validation |
| **Core Web Vitals** | Largest Contentful Paint (LCP) | **< 1.2 s** | Local fast-4G / desktop Lighthouse trace |
| **Core Web Vitals** | Cumulative Layout Shift (CLS) | **= 0** | Explicit image dimensions + zero font-swap jitter |
| **Bundle Weight** | Total Initial Gzipped JS | **< 150 KB** | Automated `npm run check:bundle` gate on `dist/assets/*.js` |
| **Responsiveness** | Horizontal Overflow (`scrollWidth > innerWidth`) | **0 px** at `390px`, `768px`, `1440px` | Playwright E2E across both Light & Dark themes |
| **Mobile Sticky Cap** | Top Navbar Height on `390x844` | **≤ 56 px** (`6.6%`, strictly `< 15%`) | Playwright bounding-box assertion |
| **Privacy** | Third-Party Trackers & Cookies | **0 cookies, 0 analytics requests** | Playwright network request audit (only same-origin + optional public GitHub Releases API) |
| **Cost** | Hosting, Fonts, Icons, CI/CD | **`$0` / month** | Pure static build on GitHub Pages or Cloudflare Pages |

---

## 2. Exact Visual Token & Craft Parity Spec (Extracted from `src/`)

Antigravity must preserve the exact aesthetic restraint of the `src/` prototype — Apple macOS Sequoia, Linear, and Raycast discipline with zero visual clutter, zero neon glows, and zero pill-badge bloat.

### 2.1 Color System (`src/index.css` & `index.html`)

- **Dark Mode (Default — `<html class="dark">`):**
  - Page canvas: `#0B0C10`
  - Elevated / frosted glass surface: `#141519` (with `backdrop-blur-xl` / `backdrop-blur-2xl`)
  - Primary text: `#F4F4F6`
  - Secondary text: `#A1A1AA`
  - Hairline borders: `rgba(255, 255, 255, 0.09)` (structural) / `rgba(255, 255, 255, 0.14)` (window chrome & modals)
- **Light Mode:**
  - Page canvas: `#F7F8FA`
  - Elevated surface: `#FFFFFF`
  - Primary text: `#111318`
  - Secondary text: `#525866`
  - Hairline borders: `rgba(15, 23, 42, 0.09)` (structural) / `rgba(15, 23, 42, 0.14)` (window chrome & modals)
- **Tailwind v4 Dark Wiring:** Must keep `@custom-variant dark (&:where(.dark, .dark *));` directly beneath `@import "tailwindcss";` in `src/index.css` so class-based toggling works cleanly without `!important` hacks.
- **5 Native Accent Palettes (`[data-accent]` on `<html>`):**
  1. `monochrome` (*Pure Monochrome*): `#F4F4F6` (dark) / `#111318` (light)
  2. `macos-blue` (*macOS Blue*): `#0A84FF` (dark) / `#007AFF` (light)
  3. `obsidian-cyan` (*Obsidian Cyan*): `#38BDF8` (dark) / `#0E7490` (light)
  4. `warm-titanium` (*Warm Titanium*): `#C6B5A1` (dark) / `#7C6A58` (light)
  5. `forest-emerald` (*Forest Emerald*): `#34D399` (dark) / `#166534` (light)

### 2.2 Typography, Radii & Motion

- **System Sans Stack:** `-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Helvetica Neue", sans-serif` (zero external Google Fonts network delay, guaranteeing `CLS = 0`).
- **System Mono Stack:** `"SF Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace` for keyboard shortcuts (`⌘K`, `⌘M`, `⌘,`, `⇧⌘N`), build commands, SHA-256 hashes, and metrics.
- **Numeric Discipline:** `tabular-nums` on every benchmark, RAM count, latency readout, download progress MB counter, and audio timer.
- **Radii:** `10px–14px` continuous macOS corner radii on containers/modals, `7px–10px` on nested controls.
- **Motion Curve:** Snappy `135ms` `cubic-bezier(0.16, 1, 0.3, 1)` (`.ease-macos`). Animate compositor-only properties (`transform`, `opacity`). Respect `prefers-reduced-motion: reduce`.

### 2.3 Brand Marks & Visual Assets

- **4 Open-Source Community Squircle Logos (`src/components/BrandMark.tsx` & `design-assets/logo-*.svg`):**
  1. `prism-slash` (*Prism Slash* — dual overlapping translucent glass slash planes, default)
  2. `kinetic-arc` (*Kinetic Arc* — swept optical lens)
  3. `velo-monolith` (*Velo Monolith* — precision chamfer)
  4. `pure-aperture` (*Pure Aperture* — minimal iris geometry)
- **Existing Generated Assets (`src/assets/images/` — must remain intact):**
  - `sequoia_backdrop_dark_1797701960916.jpg` / `sequoia_backdrop_light_1797701961633.jpg`
  - `album_glass_horizon_1797701962545.jpg`, `album_alabaster_light_1797701963676.jpg`, `album_optical_drift_1797701964168.jpg`, `album_midnight_silk_1797701964002.jpg`
- **Reference Exports (`design-assets/`):** Contains `23` valid `.svg` and `.png` files ONLY — 4 standalone `.svg` + 4 `1024x1024` transparent RGBA `.png` logos, 6 `.png` copies of all wallpapers/album covers, and 9 desktop/mobile UI reference screenshots for pixel-level visual verification.

---

## 3. Mandatory Interactive Feature Parity Checklist

Every interactive capability present in `src/` must remain 100% functional in production, augmented with real multi-platform release wiring:

1. **Minimal Sticky Top Navbar (`src/components/TopNav.tsx`):**
   - Left: Dynamic `BrandMark` + `Prism Slash` wordmark (`whitespace-nowrap`).
   - Center: Clean typography links (`Features`, `Music Player`, `Speed`, `Open Source`).
   - Right: Smooth Dark/Light toggle (`localStorage` persisted), GitHub source link, and OS-aware **Download** CTA button.
2. **Hero Section & Flagship Interactive Browser Preview (`src/components/InteractiveBrowserPreview.tsx`):**
   - Subtle monochrome eyebrow (zero pill badges), balanced display headline, concise subheadline, primary OS-aware Download CTA + Secondary GitHub Source CTA.
   - Interactive **"Move Tabs to Top"** segmented control switching instantaneously between:
     - **Vertical Sidebar** (`216px`–`228px` Arc-style frosted sidebar with pinned tiles, open tabs, Spaces switcher, and docked mini music player)
     - **Compact Top Bar** (`42px` Safari-style single unified row with integrated address bar, Space cycler, inline tabs)
     - **Classic Top Tabs** (`36px` top tab strip + `38px` navigation/address toolbar)
   - **Zero-Reload Proof & `CLS = 0`:** Live editable scratchpad (`#live-reparent-note`), active tab, audio playback, and `0 reloads` counter remain completely preserved across Side ↔ Top layout transitions with a stable outer window frame height (`CLS = 0`).
   - Working tab switching, closing, new tab (`+`), Private Tab (`⇧⌘N`), per-tab mute equalizer, URL submission, and Spaces switching (*Engineering*, *Design*, *Reading*).
3. **Spotlight Command Bar (`src/components/CommandBarModal.tsx`):**
   - Triggered globally by `⌘K` / `Ctrl+K` or any "Try ⌘K" button.
   - Instant deterministic local FTS5 search (`< 10 ms` indicator) across open tabs, local history, direct URLs, and quick actions.
   - Full keyboard accessibility: `↑`, `↓`, `Enter`, `Escape` close, `Tab` focus trap while open, and automatic focus restoration to the triggering element on close.
4. **Core Feature Showcase & Playable Music Player (`src/components/FeatureShowcase.tsx`):**
   - Asymmetric bento grid preserving all 5 cards: Side/Top Toggle (`⌘,`), Spotlight Command Bar (`⌘K`), Integrated Frosted-Glass Music Player (`⌘M`), Isolated Spaces & Privacy (`⇧⌘N`), and Smart Tab Hibernation.
   - **Playable Web Audio Synth (`src/utils/ambientAudio.ts`):** Real gentle ambient playback for all 4 built-in soundscapes — *Glass Horizon* (`4:24`), *Alabaster Light* (`3:48`), *Optical Drift* (`5:12`), and *Midnight Silk* (`4:45`) — synced with the browser sidebar mini player, volume slider, scrubber, and local file loader (`.mp3`, `.flac`, `.m4a`, `.wav`). `AudioContext` must initialize/resume strictly on user gesture and dispose cleanly on unmount alongside `URL.revokeObjectURL` for local files.
   - **Live Tab Media Controls:** Animated 3-bar equalizers and 1-click Mute/Unmute synced directly with the hero browser preview's YouTube & SoundCloud tabs.
   - **Smart Tab Hibernation:** Interactive Hibernate/Wake toggles updating live RAM total and saved MB (`tabular-nums`).
5. **Performance & Architecture Section (`src/components/PerformanceSection.tsx`):**
   - Four `tabular-nums` Apple Silicon callouts (`< 20 MB`, `< 400 ms`, `< 120 MB`, `< 10 ms`) + full Prism Slash vs. Chromium/Electron comparison table.
6. **Multi-OS Download, GitHub Releases Wiring & Icon/Accent Studio (`src/components/DownloadAndSourceSection.tsx` & `src/components/DownloadModal.tsx`):**
   - Connects version badge, file size, direct asset download link, and SHA-256 hash to **GitHub Releases** (`src/utils/releases.ts`) with static offline fallback.
   - Automatic OS detection (`src/utils/osDetect.ts`) highlights the visitor's platform (**macOS Apple Silicon `.dmg`**, **iOS**, or **Android `.apk`**) while letting users switch freely between all three platforms inside the Download card and Download Modal.
   - Download Modal displays real release version & file size, direct download trigger (or graceful simulated progress preview when offline/unreleased, storing any interval ID in a `useRef` and clearing it on close/unmount to guarantee zero timer leaks), `Escape` close + `Tab` focus trap + focus restoration, platform-specific install instructions (Drag-to-Applications + `xattr` note for macOS; TestFlight/build note for iOS; APK sideload + checksum verification for Android), and 1-click SHA-256 copy.
   - Retains Build-from-Source / Open-Source Stack / Architecture Spec tabs and the interactive 4-Icon + 5-Accent Studio Switcher.
7. **Quiet Minimal Footer (`src/components/Footer.tsx`):**
   - Dynamic BrandMark, mission line, working links (Download, GitHub, Architecture Spec, interactive MIT License disclosure, Light/Dark switcher).

---

## 4. SEO, Social Cards & Static Discoverability Requirements

Update `index.html` and `public/` during Phase 3 to meet 100% SEO compliance:

1. **HTML Document Meta (`index.html`):**
   - `<title>Prism Slash — Native macOS Sequoia Browser (macOS, iOS & Android)</title>`
   - `<meta name="description" content="Under 20 MB. Cold-launches in under 400 ms. A calm, free, open-source native browser built in Swift 6 and Apple WebKit—zero Chromium bloat, zero telemetry." />`
   - `<link rel="canonical" href="https://prismslash.dev/" />`
   - `<meta name="theme-color" content="#0B0C10" media="(prefers-color-scheme: dark)" />`
   - `<meta name="theme-color" content="#F7F8FA" media="(prefers-color-scheme: light)" />`
2. **OpenGraph & Twitter Cards:**
   - `og:type="website"`, `og:site_name="Prism Slash"`, `og:url="https://prismslash.dev/"`, `og:title`, `og:description`, and `og:image` pointing to the **absolute HTTPS URL** `https://prismslash.dev/og-card.png` (`1200x630`, `og:image:width="1200"`, `og:image:height="630"`, `og:image:alt`).
   - `twitter:card="summary_large_image"`, `twitter:title`, `twitter:description`, and `twitter:image="https://prismslash.dev/og-card.png"` (absolute HTTPS URL — never relative).
   - Generate `public/og-card.png` (`1200x630` crisp PNG) cleanly from our existing `design-assets/` artwork (Prism Slash squircle mark + dark Sequoia glass backdrop + concise typography).
3. **Favicons & Touch Icons (Subpath-Safe):**
   - `public/favicon.svg` (copied directly from `design-assets/logo-prism-slash.svg`, linked via `%BASE_URL%favicon.svg` in `index.html`).
   - `public/apple-touch-icon.png` (`180x180` PNG rendered from `design-assets/logo-prism-slash.svg`, linked via `%BASE_URL%apple-touch-icon.png` in `index.html`).
4. **JSON-LD Structured Data (`<script type="application/ld+json">`):**
   - Valid `https://schema.org` `SoftwareApplication` object declaring `name: "Prism Slash"`, `applicationCategory: "BrowserApplication"`, `operatingSystem: "macOS 15+, iOS 18+, Android 13+"`, `offers: { "@type": "Offer", "price": "0", "priceCurrency": "USD" }`, `license: "https://opensource.org/licenses/MIT"`, and `downloadUrl`.
5. **Crawler Files:**
   - `public/robots.txt`: `User-agent: *`, `Allow: /`, `Sitemap: https://prismslash.dev/sitemap.xml`.
   - `public/sitemap.xml`: Valid XML sitemap listing the canonical root URL.

---

## 5. Phased Production Roadmap & Verification Gates

Work must progress strictly one phase at a time with automated gates passing before advancing:

| Phase | Scope | Mandatory Automated Gate |
| :--- | :--- | :--- |
| **Phase 0** | Audit `src/`, prune unused template deps (`express`, `@types/express`, `@google/genai`, `dotenv`, `autoprefixer`, `esbuild`), normalize `VITE_BASE_PATH` in `vite.config.ts`, add ESLint/Prettier/Playwright & `.env.example`, add `scripts/check-bundle-budget.mjs`. | `npm run typecheck && npm run lint && npm test && npm run build && npm run check:bundle` |
| **Phase 1** | Build `src/utils/releases.ts` (GitHub Releases public API + 15m `sessionStorage` cache + static multi-OS fallback) and `src/utils/osDetect.ts` + full unit test suites. | `npm run typecheck && npm run lint && npm test` (all engine + release + OS tests pass) |
| **Phase 2** | Wire live release metadata & OS detection (macOS `.dmg`, iOS, Android `.apk`) into `TopNav`, Hero, `DownloadAndSourceSection`, and `DownloadModal`; fix modal interval cleanup + add focus trap/restoration to `DownloadModal` & `CommandBarModal`; verify zero regression in Side ↔ Top preview (`CLS = 0`), `⌘K`, Music Player, and Studio switcher. | `npm run typecheck && npm run lint && npm test && npm run build && npm run check:bundle` |
| **Phase 3** | Add full SEO meta, absolute HTTPS OpenGraph/Twitter tags, JSON-LD `SoftwareApplication`, `public/og-card.png` (`1200x630`), `public/favicon.svg`, `public/apple-touch-icon.png`, `public/robots.txt`, `public/sitemap.xml`, base-URL-safe `GENERATED_ASSETS` (`withBasePath()`), and image preloading/sizing (`LCP < 1.2s`, `CLS = 0`). | `npm run typecheck && npm run lint && npm test && npm run build && npm run check:bundle` + asset/JSON-LD validation script |
| **Phase 4** | Implement `playwright.config.ts` (`--strictPort`) & `tests/e2e/landing.spec.ts` covering `390px`, `768px`, `1440px` in Light & Dark modes, all interactive flows, modal focus trap/restoration, WCAG AA contrast, zero third-party trackers/cookies, and Lighthouse audit. | `npm run typecheck && npm run lint && npm test && npm run build && npm run check:bundle && npm run test:e2e` + Lighthouse (`Perf ≥ 98`, `A11y = 100`, `BP = 100`, `SEO = 100`) |
| **Phase 5** | Add `.github/workflows/deploy.yml` (`configure-pages@v5` + GitHub Pages / Cloudflare Pages verification), run subpath smoke build (`VITE_BASE_PATH=/sequoia-browser/`), clean-room `npm ci` + full verification pipeline, final release sign-off. | Full pipeline green (`typecheck`, `lint`, `test`, `build`, `check:bundle`, `test:e2e`) + subpath build verified |

---

## 6. Measurable Definition of Done

The production handoff is complete **only** when every single box below is verified with real command output:

- [ ] **Zero paid services or secrets:** `$0` hosting configured, `.env.example` holds only public variables, zero paid fonts/icons/analytics.
- [ ] **Typecheck, Lint & Unit Tests:** `npm run typecheck`, `npm run lint`, and `npm test` exit with code `0` and zero warnings.
- [ ] **Bundle Budget:** `npm run check:bundle` confirms total initial gzipped JS `< 150 KB`.
- [ ] **Interactive Parity:** Hero Side ↔ Top toggle (`0 reloads`), `⌘K` Command Bar, playable Web Audio Music Player (`⌘M`), 4 SVG logos, 5 accent palettes, Spaces, Hibernation, and Download Modal all pass automated E2E tests.
- [ ] **Multi-OS Releases:** Live GitHub Releases API hydration works and cleanly falls back offline/pre-release for macOS (`.dmg`), iOS, and Android (`.apk`) with SHA-256 copy.
- [ ] **Responsive Visual Parity:** Zero horizontal overflow (`scrollWidth <= innerWidth`) and zero clipped controls at `390px`, `768px`, and `1440px` in both Dark and Light modes, matching `design-assets/ui-*.png`.
- [ ] **Lighthouse & Core Web Vitals:** Performance `≥ 98`, Accessibility `100`, Best Practices `100`, SEO `100`, `LCP < 1.2 s`, `CLS = 0`.
- [ ] **Privacy Audit:** Zero cookies set (`document.cookie === ""`) and zero third-party telemetry/analytics network calls.
- [ ] **CI/CD Ready:** `.github/workflows/deploy.yml` passes YAML validation and builds a clean `dist/` artifact ready for GitHub Pages or Cloudflare Pages.
