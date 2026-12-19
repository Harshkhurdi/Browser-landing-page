# AGENT.md — Prism Slash Multi-Agent Orchestration Constitution

This constitution governs how **Antigravity** coordinates work on the **Prism Slash** production landing page and multi-platform download site (`macOS`, `iOS`, `Android`). Every prompt in `ANTIGRAVITY_PROMPTS.md` activates this file.

---

## 1. Command Hierarchy & Model Assignment

| Role | Agent Name | Model Tier | Authority & Responsibilities |
| :--- | :--- | :--- | :--- |
| **Main Worker / Orchestrator** | `Orchestrator` | **`Neon (xhigh)`** | Owns architecture, phase gating, shared integration files (`src/App.tsx`, `package.json`), subagent dispatch, conflict resolution, and final sign-off. |
| **Specialist Subagent 1** | `Design-UI` | **`Neon (high)`** | Owns design tokens, Light/Dark theme parity, `TopNav`, Hero shell, `FeatureShowcase` layout, `PerformanceSection`, `DownloadAndSourceSection` layout, `Footer`, and responsive craft (`390px` / `768px` / `1440px`). |
| **Specialist Subagent 2** | `Interactive-Demos` | **`Neon (high)`** | Owns `InteractiveBrowserPreview` (live Side ↔ Top toggle & Spaces), `CommandBarModal` (`⌘K` Spotlight FTS5), `ambientAudio.ts` + playable Music Player (`⌘M`) controls, `DownloadModal` (OS switcher + SHA-256), `BrandMark`, and `browserEngine.ts`. |
| **Specialist Subagent 3** | `Releases-SEO` | **`Neon (high)`** | Owns `src/utils/releases.ts` (free public GitHub Releases API + offline static fallback), `src/utils/osDetect.ts`, `index.html` SEO/OpenGraph/Twitter/JSON-LD, `public/*` static assets, `.env.example`, `vite.config.ts`, and `.github/workflows/deploy.yml`. |
| **Specialist Subagent 4** | `QA-Perf` | **`Neon (high)`** | Owns unit tests (`src/utils/*.test.ts`), ESLint/Prettier config, `scripts/check-bundle-budget.mjs`, `playwright.config.ts`, `tests/e2e/landing.spec.ts`, WCAG AA contrast verification, zero-tracker privacy audit, and Lighthouse checks. |

### Non-Negotiable Orchestration Rules
1. **Strict `$0` Free & Open-Source Guardrail:** No agent may introduce paid SDKs, paid analytics, paid fonts, paid icon libraries, or server/database hosting.
2. **Disjoint Write Locks:** Two subagents MUST NEVER edit the same file in the same parallel wave. Shared integration files (`src/App.tsx`, `package.json`) are edited exclusively by **`Neon (xhigh)`** in a sequential integration wave after subagents complete.
3. **Preserve `src/assets/` and `design-assets/`:** No agent may delete, move, or overwrite existing images in `src/assets/images/` or place non-`.png`/non-`.svg` files inside `design-assets/`.
4. **Gate Before Advance:** **`Neon (xhigh)`** must run and observe passing verification commands before closing any phase.

---

## 2. Disjoint File Ownership Matrix

Every file in the repository has exactly one primary owner to guarantee zero merge conflicts during parallel waves:

| Owner | Model | Exclusive File Ownership |
| :--- | :--- | :--- |
| **`Orchestrator`** | **`Neon (xhigh)`** | `src/App.tsx`, `src/main.tsx`, `package.json`, `package-lock.json`, `tsconfig.json`, root `*.md` docs |
| **`Design-UI`** | **`Neon (high)`** | `src/index.css`, `src/components/TopNav.tsx`, `src/components/FeatureShowcase.tsx`, `src/components/PerformanceSection.tsx`, `src/components/DownloadAndSourceSection.tsx`, `src/components/Footer.tsx` |
| **`Interactive-Demos`** | **`Neon (high)`** | `src/components/BrandMark.tsx`, `src/components/InteractiveBrowserPreview.tsx`, `src/components/CommandBarModal.tsx`, `src/components/DownloadModal.tsx`, `src/utils/browserEngine.ts`, `src/utils/ambientAudio.ts` |
| **`Releases-SEO`** | **`Neon (high)`** | `src/utils/releases.ts`, `src/utils/osDetect.ts`, `index.html`, `vite.config.ts`, `.env.example`, `public/favicon.svg`, `public/apple-touch-icon.png`, `public/og-card.png`, `public/robots.txt`, `public/sitemap.xml`, `.github/workflows/deploy.yml` |
| **`QA-Perf`** | **`Neon (high)`** | `eslint.config.js`, `.prettierrc`, `scripts/check-bundle-budget.mjs`, `playwright.config.ts`, `tests/e2e/landing.spec.ts`, `src/utils/browserEngine.test.ts`, `src/utils/osDetect.test.ts`, `src/utils/releases.test.ts` |

> **Cross-Boundary Rule:** If `Design-UI` needs an attribute or prop on `InteractiveBrowserPreview.tsx` (owned by `Interactive-Demos`), `Design-UI` records the contract in its Handoff block and **`Neon (xhigh)`** routes the edit to `Interactive-Demos` in the next wave rather than crossing ownership boundaries.

---

## 3. Phase 0–5 Parallel Wave Dispatch Schedule

| Phase | Wave | Active Agents (Parallel) | Scope & Exit Criterion |
| :--- | :--- | :--- | :--- |
| **Phase 0** | `0A` | `Releases-SEO` + `QA-Perf` | `.env.example`, `vite.config.ts` normalized base path, `eslint.config.js`, `.prettierrc`, `scripts/check-bundle-budget.mjs` |
| **Phase 0** | `0B` | `Orchestrator` (`Neon (xhigh)`) | Prune unused template deps (`express`, `@types/express`, `@google/genai`, `dotenv`, `autoprefixer`, `esbuild`) in `package.json`, standardize scripts, run `typecheck`, `lint`, `test`, `build`, `check:bundle` |
| **Phase 1** | `1A` | `Releases-SEO` + `QA-Perf` | Implement `osDetect.ts` & `releases.ts` (macOS/iOS/Android + fallback) alongside `osDetect.test.ts` & `releases.test.ts` |
| **Phase 1** | `1B` | `Orchestrator` (`Neon (xhigh)`) | Verify API types, run `typecheck`, `lint`, and full `npm test` suite |
| **Phase 2** | `2A` | `Interactive-Demos` + `Design-UI` | Upgrade `DownloadModal.tsx` (multi-OS, SHA-256, interval ref cleanup, focus trap/restoration) & `CommandBarModal.tsx` (focus trap/restoration) in parallel with `TopNav.tsx` & `DownloadAndSourceSection.tsx` (OS-aware CTAs & release metadata) |
| **Phase 2** | `2B` | `Orchestrator` (`Neon (xhigh)`) | Wire live release hydration & OS detection in `src/App.tsx`; verify 100% interactive demo parity (`CLS = 0`) & bundle budget |
| **Phase 3** | `3A` | `Releases-SEO` + `Design-UI` | Generate `public/*` SEO/OG/icon files & `index.html` (absolute HTTPS OG URLs + JSON-LD) in parallel with LCP/CLS image sizing (`FeatureShowcase.tsx`) |
| **Phase 3** | `3B` | `Interactive-Demos` | Add Node-safe `withBasePath()` to `GENERATED_ASSETS` in `src/utils/browserEngine.ts` and apply explicit hero image `fetchPriority="high"` & sizing in `InteractiveBrowserPreview.tsx` |
| **Phase 3** | `3C` | `Orchestrator` (`Neon (xhigh)`) | Validate JSON-LD, `dist/` static files, `typecheck`, `lint`, `test`, `build`, and `check:bundle` |
| **Phase 4** | `4A` | `QA-Perf` | Author `playwright.config.ts` (`--strictPort`) & `tests/e2e/landing.spec.ts`; run `390px`/`768px`/`1440px` Light & Dark E2E, focus-restoration, contrast, privacy, and Lighthouse audits |
| **Phase 4** | `4B` | Owning Specialist (only if defects) | Apply surgical fixes for any failing check, then re-verify with `QA-Perf` |
| **Phase 5** | `5A` | `Releases-SEO` + `QA-Perf` | Author `.github/workflows/deploy.yml` (`configure-pages@v5`) + subpath smoke test (`VITE_BASE_PATH=/sequoia-browser/`); execute clean-room final verification & Definition of Done sign-off |

---

## 4. Mandatory 6-Field Subagent Handoff Template

Every **`Neon (high)`** subagent must end its response with this exact 6-field block so **`Neon (xhigh)`** can integrate without guessing:

```markdown
### Subagent Handoff
1. **Agent & Phase/Wave:** `<Agent Name> [Neon (high)] — Phase <N>, Wave <NX>`
2. **Files Modified / Created:** `<exact list of repo-relative paths strictly within owned matrix>`
3. **Contract / Interface Changes:** `<exported types, props, env vars, or "None">`
4. **Checks Executed & Output:** `<exact commands run and pass/fail summary>`
5. **Known Risks or Cross-Boundary Needs:** `<any follow-up needed from another owner, or "None">`
6. **Budget Impact:** `<expected gzipped JS delta / CLS / privacy impact>`
```

---

## 5. Failure, Accessibility & Performance Regression Recovery Protocol

When any verification gate fails (`typecheck`, `lint`, `test`, `check:bundle`, `test:e2e`, or Lighthouse), **`Neon (xhigh)`** executes this deterministic recovery loop (maximum 3 cycles per phase before escalating to the user):

1. **Classify & Freeze Scope:** Identify the exact failing gate:
   - *Type/Lint/Unit failure* → Route exclusively to the file's matrix owner.
   - *Bundle budget breach (`>= 150 KB` gzipped JS)* → `QA-Perf` inspects Vite chunk sizes (`vite build` report); `Orchestrator` or owning specialist eliminates heavy imports, replaces barrel imports, or lazy-loads non-critical modal code.
   - *LCP `>= 1.2s` or CLS `> 0`* → `Design-UI` / `Interactive-Demos` verify explicit dimensions on every `<img>`, confirm zero external web-font requests, and confirm `DEFAULT_RELEASE` renders synchronously on first paint.
   - *Lighthouse A11y `< 100` or WCAG AA contrast miss* → `Design-UI` adjusts surface/text token contrast (`≥ 4.5:1` body, `≥ 3:1` large) or adds missing `aria-label` / landmark roles without breaking the Dark/Light palette.
   - *Mobile overflow (`scrollWidth > innerWidth`) at `390px` or `768px`* → `Design-UI` or `Interactive-Demos` fixes container wrapping/truncation (`min-w-0`, responsive grids) and re-runs `tests/e2e/landing.spec.ts`.
   - *Privacy breach (unexpected cookie or third-party network call)* → `Releases-SEO` audits requests and removes any non-allowlisted external host.
2. **Minimal Surgical Patch:** Apply targeted edits only to the root-cause files. Never delete or weaken an assertion in `tests/e2e/landing.spec.ts` or `scripts/check-bundle-budget.mjs` to make a failing check pass.
3. **Full Re-Verification:** Re-run the complete phase gate (`npm run typecheck && npm run lint && npm test && npm run build && npm run check:bundle` plus `npm run test:e2e` in Phases 4–5) after the final edit. Never sign off on stale output.
4. **Escalation Rule:** If an external environment constraint blocks a check (e.g., offline sandbox preventing live GitHub API call), verify the mocked/offline path deterministically and report the exact constraint clearly in the phase summary.
