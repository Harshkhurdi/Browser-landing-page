export type TabLayoutMode = 'sidebar' | 'compact-top' | 'classic-top';

export type SpaceId = 'engineering' | 'design' | 'reading';

export type IconStyleId =
  | 'prism-slash'
  | 'kinetic-arc'
  | 'velo-monolith'
  | 'pure-aperture';

export type AccentPaletteId =
  | 'monochrome'
  | 'macos-blue'
  | 'obsidian-cyan'
  | 'warm-titanium'
  | 'forest-emerald';

export type TabContentKind =
  | 'start-page'
  | 'webkit-docs'
  | 'audio-stream'
  | 'design-spec'
  | 'reading-essay'
  | 'private-tab'
  | 'custom-url';

export interface BrowserSpace {
  id: SpaceId;
  name: string;
  cookieStoreLabel: string;
  description: string;
  userscriptsCount: number;
}

export interface BrowserTab {
  id: string;
  title: string;
  shortTitle: string;
  url: string;
  domain: string;
  spaceId: SpaceId;
  pinned?: boolean;
  isPrivate?: boolean;
  isPlayingAudio?: boolean;
  isMuted?: boolean;
  isHibernated?: boolean;
  idleMinutes?: number;
  ramMb: number;
  contentKind: TabContentKind;
}

export interface HistoryEntry {
  id: string;
  title: string;
  url: string;
  domain: string;
  visitedAgo: string;
  snippet: string;
}

export interface AmbientTrack {
  id: string;
  title: string;
  artist: string;
  character: string;
  durationSec: number;
  coverPath: string;
  frequencies: number[];
  filterHz: number;
}

export interface BrowserSessionState {
  layout: TabLayoutMode;
  activeSpaceId: SpaceId;
  activeTabId: string;
  reloadCount: number;
  draftNote: string;
  tabs: BrowserTab[];
  shieldEnabled: boolean;
  blockedTrackersCount: number;
  userscriptsEnabled: boolean;
}

export interface CommandSearchResult {
  id: string;
  kind: 'tab' | 'history' | 'action' | 'navigate';
  title: string;
  subtitle: string;
  shortcut?: string;
  tabId?: string;
  url?: string;
  actionId?:
    | 'layout-sidebar'
    | 'layout-compact-top'
    | 'layout-classic-top'
    | 'open-music'
    | 'new-private-tab'
    | 'open-download';
  score: number;
}

export interface CommandSearchResponse {
  results: CommandSearchResult[];
  queryTimeMs: number;
}

export function withBasePath(relativePath: string): string {
  const rawBase =
    (import.meta as { env?: { BASE_URL?: string } }).env?.BASE_URL ?? '/';
  const normalizedBase = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;
  const cleanRel = relativePath.replace(/^\/+/, '');
  return `${normalizedBase}${cleanRel}`;
}

export const GENERATED_ASSETS = {
  backdropDark: withBasePath('src/assets/images/sequoia_backdrop_dark_1797701960916.jpg'),
  backdropLight: withBasePath('src/assets/images/sequoia_backdrop_light_1797701961633.jpg'),
  albumGlassHorizon: withBasePath('src/assets/images/album_glass_horizon_1797701962545.jpg'),
  albumAlabasterLight: withBasePath('src/assets/images/album_alabaster_light_1797701963676.jpg'),
  albumOpticalDrift: withBasePath('src/assets/images/album_optical_drift_1797701964168.jpg'),
  albumMidnightSilk: withBasePath('src/assets/images/album_midnight_silk_1797701964002.jpg'),
} as const;

export const BROWSER_SPACES: BrowserSpace[] = [
  {
    id: 'engineering',
    name: 'Engineering',
    cookieStoreLabel: 'WKWebsiteDataStore · eng-uuid',
    description: 'Isolated GitHub, Apple Developer docs, and localhost session cookies.',
    userscriptsCount: 3,
  },
  {
    id: 'design',
    name: 'Design',
    cookieStoreLabel: 'WKWebsiteDataStore · design-uuid',
    description: 'Dedicated typography references, HIG specs, and visual archives.',
    userscriptsCount: 1,
  },
  {
    id: 'reading',
    name: 'Reading',
    cookieStoreLabel: 'WKWebsiteDataStore · reading-uuid',
    description: 'Distraction-free essays, technical papers, and zero social logins.',
    userscriptsCount: 2,
  },
];

export const INITIAL_BROWSER_TABS: BrowserTab[] = [
  {
    id: 'tab-webkit-notes',
    title: 'WebKit Reparenting — Architecture Draft',
    shortTitle: 'WebKit Draft',
    url: 'https://docs.prismslash.dev/architecture/reparenting',
    domain: 'docs.prismslash.dev',
    spaceId: 'engineering',
    pinned: true,
    ramMb: 18,
    contentKind: 'webkit-docs',
  },
  {
    id: 'tab-start',
    title: 'Start Page',
    shortTitle: 'Start Page',
    url: 'prism://start',
    domain: 'prism://start',
    spaceId: 'engineering',
    pinned: true,
    ramMb: 8,
    contentKind: 'start-page',
  },
  {
    id: 'tab-audio-yt',
    title: 'Ambient Modular Sessions — YouTube',
    shortTitle: 'Modular Sessions',
    url: 'https://youtube.com/watch?v=sequoia-modular',
    domain: 'youtube.com',
    spaceId: 'engineering',
    isPlayingAudio: true,
    isMuted: false,
    ramMb: 21,
    contentKind: 'audio-stream',
  },
  {
    id: 'tab-grdb-bench',
    title: 'GRDB.swift FTS5 Benchmarks — GitHub',
    shortTitle: 'GRDB FTS5',
    url: 'https://github.com/groue/GRDB.swift',
    domain: 'github.com',
    spaceId: 'engineering',
    isHibernated: true,
    idleMinutes: 22,
    ramMb: 3,
    contentKind: 'webkit-docs',
  },
  {
    id: 'tab-hig-materials',
    title: 'macOS Sequoia Materials — Apple HIG',
    shortTitle: 'Sequoia Materials',
    url: 'https://developer.apple.com/design/human-interface-guidelines/materials',
    domain: 'developer.apple.com',
    spaceId: 'design',
    pinned: true,
    ramMb: 14,
    contentKind: 'design-spec',
  },
  {
    id: 'tab-audio-sc',
    title: 'Nordic Tape Loops — SoundCloud',
    shortTitle: 'Nordic Tape Loops',
    url: 'https://soundcloud.com/ambient-atelier/nordic-tape-loops',
    domain: 'soundcloud.com',
    spaceId: 'design',
    isPlayingAudio: true,
    isMuted: true,
    ramMb: 12,
    contentKind: 'audio-stream',
  },
  {
    id: 'tab-reading-swift6',
    title: 'Strict Concurrency in Swift 6 — Swift Evolution',
    shortTitle: 'Swift 6 Concurrency',
    url: 'https://swift.org/migration/documentation/swift-6-concurrency',
    domain: 'swift.org',
    spaceId: 'reading',
    ramMb: 11,
    contentKind: 'reading-essay',
  },
  {
    id: 'tab-reading-idle',
    title: 'Inside WKContentRuleList Bytecode — WebKit Blog',
    shortTitle: 'ContentRuleList',
    url: 'https://webkit.org/blog/3476/content-blockers-first-look',
    domain: 'webkit.org',
    spaceId: 'reading',
    isHibernated: true,
    idleMinutes: 31,
    ramMb: 2,
    contentKind: 'reading-essay',
  },
];

export const MOCK_HISTORY_ENTRIES: HistoryEntry[] = [
  {
    id: 'hist-1',
    title: 'WebKit Content Blocking Rules Reference',
    url: 'https://developer.apple.com/documentation/safariservices/creating-a-content-blocker',
    domain: 'developer.apple.com',
    visitedAgo: '14 min ago',
    snippet: 'Compiled into native C++ DFA bytecode with zero JavaScript per-request overhead.',
  },
  {
    id: 'hist-2',
    title: 'SQLite FTS5 Extension Documentation',
    url: 'https://www.sqlite.org/fts5.html',
    domain: 'sqlite.org',
    visitedAgo: '1 hr ago',
    snippet: 'Sub-10ms local prefix indexing for history, bookmarks, and command palette search.',
  },
  {
    id: 'hist-3',
    title: 'XcodeGen — YAML Project Specification',
    url: 'https://github.com/yonaskolb/XcodeGen',
    domain: 'github.com',
    visitedAgo: '3 hrs ago',
    snippet: 'Deterministic Xcode project generation for clean open-source Swift 6 repositories.',
  },
  {
    id: 'hist-4',
    title: 'AVFoundation Lossless Audio Pipeline (FLAC / ALAC)',
    url: 'https://developer.apple.com/av-foundation/',
    domain: 'developer.apple.com',
    visitedAgo: 'Yesterday',
    snippet: 'Hardware-accelerated native playback with MPRemoteCommandCenter media key hooks.',
  },
  {
    id: 'hist-5',
    title: 'EasyList & EasyPrivacy Filter Subscriptions',
    url: 'https://easylist.to/',
    domain: 'easylist.to',
    visitedAgo: '2 days ago',
    snippet: 'Community-maintained tracker and ad filter lists compiled locally into WebKit rules.',
  },
];

export const AMBIENT_TRACKS: AmbientTrack[] = [
  {
    id: 'glass-horizon',
    title: 'Glass Horizon',
    artist: 'Prism Built-in Soundscape',
    character: 'Warm smoked harmonic pad · 64 Hz root',
    durationSec: 264,
    coverPath: GENERATED_ASSETS.albumGlassHorizon,
    frequencies: [130.81, 196.0, 246.94, 293.66], // C3, G3, B3, D4 (Cmaj9)
    filterHz: 520,
  },
  {
    id: 'alabaster-light',
    title: 'Alabaster Light',
    artist: 'Prism Built-in Soundscape',
    character: 'Airy daylight fifths · bright satin overtone',
    durationSec: 228,
    coverPath: GENERATED_ASSETS.albumAlabasterLight,
    frequencies: [174.61, 220.0, 261.63, 329.63], // F3, A3, C4, E4 (Fmaj7)
    filterHz: 680,
  },
  {
    id: 'optical-drift',
    title: 'Optical Drift',
    artist: 'Prism Built-in Soundscape',
    character: 'Deep slate shimmer · slow tide modulation',
    durationSec: 312,
    coverPath: GENERATED_ASSETS.albumOpticalDrift,
    frequencies: [110.0, 164.81, 196.0, 246.94], // A2, E3, G3, B3 (Am9)
    filterHz: 460,
  },
  {
    id: 'midnight-silk',
    title: 'Midnight Silk',
    artist: 'Prism Built-in Soundscape',
    character: 'Nocturnal low-pass drone · sub-bass warmth',
    durationSec: 285,
    coverPath: GENERATED_ASSETS.albumMidnightSilk,
    frequencies: [98.0, 146.83, 185.0, 220.0], // G2, D3, F#3, A3 (Gmaj9)
    filterHz: 390,
  },
];

export const ICON_STYLES: Array<{
  id: IconStyleId;
  name: string;
  tagline: string;
}> = [
  { id: 'prism-slash', name: 'Prism Slash', tagline: 'Dual glass planes' },
  { id: 'kinetic-arc', name: 'Kinetic Arc', tagline: 'Swept optical lens' },
  { id: 'velo-monolith', name: 'Velo Monolith', tagline: 'Precision chamfer' },
  { id: 'pure-aperture', name: 'Pure Aperture', tagline: 'Minimal iris geometry' },
];

export const ACCENT_PALETTES: Array<{
  id: AccentPaletteId;
  name: string;
  swatchDark: string;
  swatchLight: string;
}> = [
  { id: 'monochrome', name: 'Pure Monochrome', swatchDark: '#F4F4F6', swatchLight: '#111318' },
  { id: 'macos-blue', name: 'macOS Blue', swatchDark: '#3B9BFF', swatchLight: '#0066D6' },
  { id: 'obsidian-cyan', name: 'Obsidian Cyan', swatchDark: '#38BDF8', swatchLight: '#0E7490' },
  { id: 'warm-titanium', name: 'Warm Titanium', swatchDark: '#C6B5A1', swatchLight: '#7C6A58' },
  { id: 'forest-emerald', name: 'Forest Emerald', swatchDark: '#34D399', swatchLight: '#166534' },
];

export function createInitialSessionState(): BrowserSessionState {
  return {
    layout: 'sidebar',
    activeSpaceId: 'engineering',
    activeTabId: 'tab-webkit-notes',
    reloadCount: 0,
    draftNote:
      'Switching from Vertical Sidebar to Compact Top Bar reparents the live NSView/WKWebView container — try editing this note and toggling the layout above.',
    tabs: INITIAL_BROWSER_TABS.map((t) => ({ ...t })),
    shieldEnabled: true,
    blockedTrackersCount: 1482,
    userscriptsEnabled: true,
  };
}

/**
 * Pure state transition representing macOS WKWebView reparenting across tab layouts.
 * Guarantees 0 reloads and full preservation of active tab, draft form text, and audio playback.
 */
export function reparentTabsPreserveState(
  state: BrowserSessionState,
  nextLayout: TabLayoutMode
): BrowserSessionState {
  if (state.layout === nextLayout) {
    return state;
  }
  return {
    ...state,
    layout: nextLayout,
    // Explicitly preserved without incrementing reloadCount
    reloadCount: state.reloadCount,
    activeTabId: state.activeTabId,
    activeSpaceId: state.activeSpaceId,
    draftNote: state.draftNote,
  };
}

/**
 * Normalizes a command-bar or address-bar string into either a direct URL or search URL.
 */
export function normalizeUrlInput(raw: string): {
  isUrl: boolean;
  displayUrl: string;
  domain: string;
} {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { isUrl: false, displayUrl: 'prism://start', domain: 'prism://start' };
  }

  if (/^prism:\/\//i.test(trimmed)) {
    return { isUrl: true, displayUrl: trimmed.toLowerCase(), domain: trimmed.toLowerCase() };
  }

  const hasProtocol = /^https?:\/\//i.test(trimmed);
  const looksLikeDomain =
    !trimmed.includes(' ') &&
    /^[a-z0-9-]+(\.[a-z0-9-]+)+(\/.*)?$/i.test(trimmed.replace(/^https?:\/\//i, ''));

  if (hasProtocol || looksLikeDomain) {
    const full = hasProtocol ? trimmed : `https://${trimmed}`;
    try {
      const parsed = new URL(full);
      return {
        isUrl: true,
        displayUrl: parsed.href,
        domain: parsed.hostname.replace(/^www\./, ''),
      };
    } catch {
      // Fall through to search
    }
  }

  return {
    isUrl: false,
    displayUrl: `https://kagi.com/search?q=${encodeURIComponent(trimmed)}`,
    domain: 'search',
  };
}

/**
 * Deterministic SQLite FTS5-style prefix & token matcher for the Spotlight Command Bar (⌘K).
 */
export function searchCommandBar(
  rawQuery: string,
  tabs: BrowserTab[],
  history: HistoryEntry[]
): CommandSearchResponse {
  const query = rawQuery.trim().toLowerCase();
  const tokens = query.split(/\s+/).filter(Boolean);

  const quickActions: CommandSearchResult[] = [
    {
      id: 'act-compact',
      kind: 'action',
      title: 'Move Tabs to Compact Top Bar',
      subtitle: 'Reparent live WKWebViews into a 42px unified Safari-style bar',
      shortcut: '⌘,',
      actionId: 'layout-compact-top',
      score: 40,
    },
    {
      id: 'act-sidebar',
      kind: 'action',
      title: 'Move Tabs to Vertical Sidebar',
      subtitle: 'Restore 216px frosted Arc-style sidebar with Spaces',
      shortcut: '⌥⌘S',
      actionId: 'layout-sidebar',
      score: 38,
    },
    {
      id: 'act-music',
      kind: 'action',
      title: 'Open Integrated Music Player',
      subtitle: 'Ambient focus soundscapes & lossless local audio',
      shortcut: '⌘M',
      actionId: 'open-music',
      score: 36,
    },
    {
      id: 'act-private',
      kind: 'action',
      title: 'New Private Tab',
      subtitle: 'Ephemeral WKWebsiteDataStore with zero SQLite history traces',
      shortcut: '⇧⌘N',
      actionId: 'new-private-tab',
      score: 34,
    },
  ];

  // Deterministic realistic FTS5 timing (< 10 ms)
  const deterministicMs = Number((1.4 + ((query.length * 0.43) % 4.8)).toFixed(1));

  if (tokens.length === 0) {
    const openTabItems: CommandSearchResult[] = tabs.slice(0, 4).map((tab, idx) => ({
      id: `tab-${tab.id}`,
      kind: 'tab',
      title: tab.title,
      subtitle: `${tab.domain} · ${tab.spaceId.charAt(0).toUpperCase() + tab.spaceId.slice(1)} Space${
        tab.isHibernated ? ' · Hibernated' : ''
      }`,
      tabId: tab.id,
      url: tab.url,
      score: 100 - idx,
    }));

    return {
      results: [...openTabItems, ...quickActions.slice(0, 3)],
      queryTimeMs: 1.2,
    };
  }

  const scoreText = (haystack: string): number => {
    const lower = haystack.toLowerCase();
    let score = 0;
    for (const token of tokens) {
      if (lower.startsWith(token)) {
        score += 35;
      } else if (lower.includes(` ${token}`) || lower.includes(`.${token}`) || lower.includes(`/${token}`)) {
        score += 25;
      } else if (lower.includes(token)) {
        score += 14;
      } else {
        return 0;
      }
    }
    return score;
  };

  const results: CommandSearchResult[] = [];

  for (const tab of tabs) {
    const s = scoreText(`${tab.title} ${tab.domain} ${tab.url} ${tab.spaceId}`);
    if (s > 0) {
      results.push({
        id: `tab-${tab.id}`,
        kind: 'tab',
        title: tab.title,
        subtitle: `Switch to open tab · ${tab.domain}`,
        tabId: tab.id,
        url: tab.url,
        score: s + 40,
      });
    }
  }

  for (const entry of history) {
    const s = scoreText(`${entry.title} ${entry.domain} ${entry.snippet}`);
    if (s > 0) {
      results.push({
        id: `hist-${entry.id}`,
        kind: 'history',
        title: entry.title,
        subtitle: `${entry.domain} · ${entry.visitedAgo}`,
        url: entry.url,
        score: s + 15,
      });
    }
  }

  for (const act of quickActions) {
    const s = scoreText(`${act.title} ${act.subtitle}`);
    if (s > 0) {
      results.push({ ...act, score: s + 10 });
    }
  }

  const normalized = normalizeUrlInput(rawQuery);
  results.push({
    id: `nav-${query}`,
    kind: 'navigate',
    title: normalized.isUrl ? `Open ${normalized.domain}` : `Search web for "${rawQuery.trim()}"`,
    subtitle: normalized.isUrl
      ? `Navigate directly to ${normalized.displayUrl}`
      : 'Open in active Prism Slash tab',
    url: normalized.displayUrl,
    score: normalized.isUrl ? 95 : 5,
  });

  results.sort((a, b) => b.score - a.score);

  return {
    results: results.slice(0, 7),
    queryTimeMs: deterministicMs,
  };
}

export interface MemoryBreakdown {
  baseShellMb: number;
  activeTabsMb: number;
  hibernatedTabsMb: number;
  totalMb: number;
  savedByHibernationMb: number;
  hibernatedCount: number;
  activeCount: number;
}

/**
 * Calculates native Apple Silicon WKWebView memory usage including Smart Tab Hibernation savings.
 */
export function calculateMemoryFootprint(tabs: BrowserTab[]): MemoryBreakdown {
  const baseShellMb = 34; // Native SwiftUI + AppKit shell
  let activeTabsMb = 0;
  let hibernatedTabsMb = 0;
  let hibernatedCount = 0;
  let activeCount = 0;

  for (const tab of tabs) {
    if (tab.isHibernated) {
      hibernatedCount += 1;
      hibernatedTabsMb += Math.min(tab.ramMb, 4);
    } else {
      activeCount += 1;
      activeTabsMb += tab.ramMb;
    }
  }

  // Each hibernated tab avoids ~38 MB of WebContent process overhead
  const savedByHibernationMb = hibernatedCount * 38;
  const totalMb = baseShellMb + activeTabsMb + hibernatedTabsMb;

  return {
    baseShellMb,
    activeTabsMb,
    hibernatedTabsMb,
    totalMb,
    savedByHibernationMb,
    hibernatedCount,
    activeCount,
  };
}

export function formatDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}
