import React, { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Command,
  EyeOff,
  FileText,
  Globe,
  Headphones,
  Layers,
  Lock,
  Moon,
  Music,
  PanelLeft,
  PanelTop,
  Pause,
  Play,
  Plus,
  RotateCw,
  Shield,
  SkipForward,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  AMBIENT_TRACKS,
  BROWSER_SPACES,
  GENERATED_ASSETS,
  normalizeUrlInput,
  type AmbientTrack,
  type BrowserSessionState,
  type BrowserTab,
  type IconStyleId,
  type SpaceId,
  type TabLayoutMode,
} from '../utils/browserEngine';
import { BrandMark } from './BrandMark';

interface InteractiveBrowserPreviewProps {
  theme: 'dark' | 'light';
  iconStyle: IconStyleId;
  session: BrowserSessionState;
  onChangeLayout: (layout: TabLayoutMode) => void;
  onSelectSpace: (spaceId: SpaceId) => void;
  onSelectTab: (tabId: string) => void;
  onCloseTab: (tabId: string) => void;
  onNewTab: (isPrivate?: boolean) => void;
  onToggleMuteTab: (tabId: string) => void;
  onUpdateDraftNote: (note: string) => void;
  onNavigateUrl: (urlInput: string) => void;
  onOpenCommandBar: () => void;
  onJumpToMusicSection: () => void;
  currentTrack: AmbientTrack;
  isMusicPlaying: boolean;
  onToggleMusicPlay: () => void;
  onNextTrack: () => void;
}

const EqualizerBars: React.FC<{ active: boolean }> = ({ active }) => (
  <span
    className="inline-flex items-end gap-[2px] h-3 w-3 shrink-0"
    aria-hidden="true"
  >
    <span
      className={`w-[2.5px] h-full rounded-[1px] bg-current ${
        active ? 'eq-bar-1' : 'scale-y-30 opacity-45'
      }`}
    />
    <span
      className={`w-[2.5px] h-full rounded-[1px] bg-current ${
        active ? 'eq-bar-2' : 'scale-y-50 opacity-45'
      }`}
    />
    <span
      className={`w-[2.5px] h-full rounded-[1px] bg-current ${
        active ? 'eq-bar-3' : 'scale-y-35 opacity-45'
      }`}
    />
  </span>
);

export const InteractiveBrowserPreview: React.FC<InteractiveBrowserPreviewProps> = ({
  theme,
  iconStyle,
  session,
  onChangeLayout,
  onSelectSpace,
  onSelectTab,
  onCloseTab,
  onNewTab,
  onToggleMuteTab,
  onUpdateDraftNote,
  onNavigateUrl,
  onOpenCommandBar,
  onJumpToMusicSection,
  currentTrack,
  isMusicPlaying,
  onToggleMusicPlay,
  onNextTrack,
}) => {
  const [urlDraft, setUrlDraft] = useState<string | null>(null);
  const [backdropFailed, setBackdropFailed] = useState(false);

  const spaceTabs = session.tabs.filter((t) => t.spaceId === session.activeSpaceId || t.isPrivate);
  const pinnedTabs = spaceTabs.filter((t) => t.pinned && !t.isPrivate);
  const regularTabs = spaceTabs.filter((t) => !t.pinned || t.isPrivate);
  const activeTab: BrowserTab =
    session.tabs.find((t) => t.id === session.activeTabId) || spaceTabs[0] || session.tabs[0];
  const activeSpace =
    BROWSER_SPACES.find((s) => s.id === session.activeSpaceId) || BROWSER_SPACES[0];

  const backdropSrc =
    theme === 'dark' ? GENERATED_ASSETS.backdropDark : GENERATED_ASSETS.backdropLight;

  const handleUrlSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (urlDraft && urlDraft.trim()) {
      onNavigateUrl(urlDraft.trim());
    }
    setUrlDraft(null);
  };

  const renderTabIcon = (tab: BrowserTab) => {
    if (tab.isPrivate) return <EyeOff className="h-3.5 w-3.5 shrink-0 opacity-75" />;
    if (tab.isHibernated) return <Moon className="h-3.5 w-3.5 shrink-0 opacity-50" />;
    if (tab.contentKind === 'audio-stream') return <Headphones className="h-3.5 w-3.5 shrink-0 opacity-80" />;
    if (tab.contentKind === 'start-page') return <Sparkles className="h-3.5 w-3.5 shrink-0 opacity-75" />;
    if (tab.contentKind === 'webkit-docs' || tab.contentKind === 'reading-essay') {
      return <FileText className="h-3.5 w-3.5 shrink-0 opacity-75" />;
    }
    return <Globe className="h-3.5 w-3.5 shrink-0 opacity-75" />;
  };

  const renderPageViewport = () => {
    if (activeTab.contentKind === 'start-page') {
      return (
        <div className="relative h-full min-h-[340px] sm:min-h-[430px] overflow-hidden flex flex-col justify-between p-4 sm:p-8">
          <div className="max-w-lg mx-auto w-full my-auto space-y-5 sm:space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-3 min-w-0">
                <BrandMark styleId={iconStyle} size={34} />
                <div className="min-w-0">
                  <h3 className="text-[16.5px] sm:text-[17px] font-semibold tracking-[-0.02em] text-[#111318] dark:text-[#F4F4F6]">
                    Start Page
                  </h3>
                  <p className="text-[12px] sm:text-[12.5px] text-[#4B5260] dark:text-[#A4A8B2]">
                    {activeSpace.name} Space · {session.blockedTrackersCount.toLocaleString()} trackers blocked
                  </p>
                </div>
              </div>
              <span className="font-mono text-[11px] tabular-nums text-[#4B5260] dark:text-[#A4A8B2]">
                368 ms launch
              </span>
            </div>

            <button
              type="button"
              onClick={onOpenCommandBar}
              className="w-full flex items-center justify-between gap-2 rounded-[10px] border border-[rgba(15,23,42,0.1)] dark:border-[rgba(255,255,255,0.1)] bg-white/85 dark:bg-[#141519]/88 backdrop-blur-md px-3.5 py-2.5 text-left text-[13px] text-[#4B5260] dark:text-[#A4A8B2] hover:border-[rgba(15,23,42,0.2)] dark:hover:border-[rgba(255,255,255,0.2)] transition-colors ease-macos cursor-pointer focus-visible:outline-none focus-visible:ring-2 ring-accent"
            >
              <span className="truncate">Search tabs, FTS5 history, or enter URL...</span>
              <kbd className="font-mono text-[11px] text-[#111318] dark:text-[#F4F4F6] opacity-80 shrink-0">
                ⌘K
              </kbd>
            </button>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-2.5">
              {[
                { label: 'WebKit Docs', domain: 'webkit.org', tabId: 'tab-webkit-notes' },
                { label: 'Apple HIG', domain: 'developer.apple.com', tabId: 'tab-hig-materials' },
                { label: 'Modular Audio', domain: 'youtube.com', tabId: 'tab-audio-yt' },
                { label: 'Swift 6 Spec', domain: 'swift.org', tabId: 'tab-reading-swift6' },
              ].map((shortcut) => (
                <button
                  key={shortcut.label}
                  type="button"
                  onClick={() => onSelectTab(shortcut.tabId)}
                  className="flex min-w-0 flex-col items-start gap-1 rounded-[10px] border border-[rgba(15,23,42,0.08)] dark:border-[rgba(255,255,255,0.08)] bg-white/75 dark:bg-[#141519]/75 backdrop-blur-md p-2.5 sm:p-3 text-left hover:bg-white dark:hover:bg-[#1B1D24] transition-colors ease-macos cursor-pointer focus-visible:outline-none focus-visible:ring-2 ring-accent"
                >
                  <span className="text-[12.5px] font-medium text-[#111318] dark:text-[#F4F4F6] truncate w-full">
                    {shortcut.label}
                  </span>
                  <span className="text-[11px] text-[#4B5260] dark:text-[#A4A8B2] truncate w-full">
                    {shortcut.domain}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      );
    }

    if (activeTab.contentKind === 'audio-stream') {
      const isMuted = Boolean(activeTab.isMuted);
      return (
        <div className="h-full min-h-[340px] sm:min-h-[430px] p-4 sm:p-8 flex flex-col justify-between bg-white/95 dark:bg-[#101116]/95">
          <div className="max-w-xl space-y-4 sm:space-y-5">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-[#4B5260] dark:text-[#A4A8B2]">
              <span>{activeTab.domain}</span>
              <span aria-hidden="true">·</span>
              <span>Native Media Session</span>
              <span aria-hidden="true">·</span>
              <span>{isMuted ? 'Tab muted' : 'Audio playing'}</span>
            </div>

            <div className="flex flex-col sm:flex-row items-start gap-3.5 sm:gap-4">
              <img
                src={currentTrack.coverPath}
                alt={activeTab.title}
                width={80}
                height={80}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="h-16 w-16 sm:h-20 sm:w-20 rounded-[10px] object-cover border border-[rgba(15,23,42,0.09)] dark:border-[rgba(255,255,255,0.09)] shrink-0"
              />
              <div className="min-w-0 flex-1 space-y-2">
                <h3 className="text-[17px] sm:text-[18px] font-semibold tracking-[-0.02em] text-[#111318] dark:text-[#F4F4F6]">
                  {activeTab.title}
                </h3>
                <p className="text-[13px] sm:text-[13.5px] leading-relaxed text-[#4B5260] dark:text-[#A4A8B2]">
                  Live HTML5 audio stays completely uninterrupted when moving tabs between the Vertical Sidebar and Top Bar—the underlying <code className="font-mono text-[12px]">WKWebView</code> never detaches its media pipeline.
                </p>
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => onToggleMuteTab(activeTab.id)}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[8px] border border-[rgba(15,23,42,0.1)] dark:border-[rgba(255,255,255,0.1)] bg-[#F7F8FA] dark:bg-[#191B22] px-3 py-1.5 text-[12.5px] font-medium text-[#111318] dark:text-[#F4F4F6] hover:bg-black/5 dark:hover:bg-white/10 transition-colors ease-macos cursor-pointer focus-visible:outline-none focus-visible:ring-2 ring-accent"
                  >
                    {isMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                    <span>{isMuted ? 'Unmute Tab' : 'Mute Tab'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={onJumpToMusicSection}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[8px] px-3 py-1.5 text-[12.5px] font-medium text-accent hover:bg-accent-subtle transition-colors ease-macos cursor-pointer focus-visible:outline-none focus-visible:ring-2 ring-accent"
                  >
                    <Music className="h-3.5 w-3.5" />
                    <span>Open Music Player (⌘M)</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-[rgba(15,23,42,0.08)] dark:border-[rgba(255,255,255,0.08)] flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#4B5260] dark:text-[#A4A8B2]">
            <span>MPRemoteCommandCenter · Hardware F7 / F8 / F9 keys active</span>
            <span className="font-mono tabular-nums">{activeTab.ramMb} MB WebContent</span>
          </div>
        </div>
      );
    }

    if (activeTab.isPrivate) {
      return (
        <div className="h-full min-h-[340px] sm:min-h-[430px] p-5 sm:p-8 flex flex-col justify-center bg-[#121319] text-[#F4F4F6]">
          <div className="max-w-md space-y-3">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-[10px] border border-white/12 bg-white/5">
              <EyeOff className="h-5 w-5 text-[#F4F4F6]" />
            </div>
            <h3 className="text-[18px] font-semibold tracking-[-0.02em]">Private Tab Active</h3>
            <p className="text-[13.5px] leading-relaxed text-[#B2B6C0]">
              Backed by <code className="font-mono text-[12px] text-[#F4F4F6]">WKWebsiteDataStore.nonPersistent()</code>. No cookies, no cache, and zero SQLite FTS5 history entries are written to disk.
            </p>
            <div className="pt-2 text-[12px] font-mono text-[#A4A8B2]">
              EasyList + EasyPrivacy native C++ bytecode shield enabled
            </div>
          </div>
        </div>
      );
    }

    if (activeTab.contentKind === 'design-spec' || activeTab.contentKind === 'reading-essay' || activeTab.contentKind === 'custom-url') {
      return (
        <div className="h-full min-h-[340px] sm:min-h-[430px] p-4 sm:p-8 flex flex-col justify-between bg-white/95 dark:bg-[#101116]/95">
          <div className="max-w-2xl space-y-4">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-[#4B5260] dark:text-[#A4A8B2]">
              <span className="truncate max-w-full">{activeTab.domain}</span>
              <span aria-hidden="true">·</span>
              <span>{activeSpace.name} Space</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{activeTab.ramMb} MB</span>
            </div>
            <h3 className="text-[18.5px] sm:text-[20px] font-semibold tracking-[-0.025em] text-[#111318] dark:text-[#F4F4F6]">
              {activeTab.title}
            </h3>
            <p className="text-[13.5px] sm:text-[14px] leading-relaxed text-[#4B5260] dark:text-[#A4A8B2]">
              {activeTab.contentKind === 'design-spec'
                ? 'macOS Sequoia adopts calibrated translucent materials with 1px inner rim borders and crisp continuous corner geometry. Prism Slash inherits native NSVisualEffectView vibrancy directly from AppKit rather than faking CSS blur layers inside Chromium.'
                : activeTab.contentKind === 'reading-essay'
                  ? 'Strict concurrency checking in Swift 6 eliminates data races at compile time across tab persistence, FTS5 indexing, and AVFoundation playback—keeping background CPU overhead near zero on fanless MacBook Air models.'
                  : `Loaded ${activeTab.url} inside an isolated Apple WebKit process with native C++ content blocking active.`}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3 pt-1">
              <div className="rounded-[9px] border border-[rgba(15,23,42,0.08)] dark:border-[rgba(255,255,255,0.08)] bg-[#F7F8FA] dark:bg-[#161820] p-3">
                <div className="text-[11px] text-[#4B5260] dark:text-[#A4A8B2]">Session Store</div>
                <div className="mt-1 font-mono text-[12px] font-medium text-[#111318] dark:text-[#F4F4F6] truncate">
                  {activeSpace.id}-uuid
                </div>
              </div>
              <div className="rounded-[9px] border border-[rgba(15,23,42,0.08)] dark:border-[rgba(255,255,255,0.08)] bg-[#F7F8FA] dark:bg-[#161820] p-3">
                <div className="text-[11px] text-[#4B5260] dark:text-[#A4A8B2]">Tracker Shield</div>
                <div className="mt-1 font-mono text-[12px] font-medium text-[#111318] dark:text-[#F4F4F6]">
                  {session.shieldEnabled ? 'C++ Bytecode' : 'Paused'}
                </div>
              </div>
              <div className="rounded-[9px] border border-[rgba(15,23,42,0.08)] dark:border-[rgba(255,255,255,0.08)] bg-[#F7F8FA] dark:bg-[#161820] p-3">
                <div className="text-[11px] text-[#4B5260] dark:text-[#A4A8B2]">Layout Reloads</div>
                <div className="mt-1 font-mono text-[12px] font-medium tabular-nums text-[#111318] dark:text-[#F4F4F6]">
                  {session.reloadCount}
                </div>
              </div>
            </div>
          </div>
          <div className="mt-5 pt-4 border-t border-[rgba(15,23,42,0.08)] dark:border-[rgba(255,255,255,0.08)] flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#4B5260] dark:text-[#A4A8B2]">
            <span>Isolated cookies · No cross-space leakage</span>
            <button
              type="button"
              onClick={() => onSelectTab('tab-webkit-notes')}
              className="font-medium text-accent hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 ring-accent rounded"
            >
              Return to live reparenting test
            </button>
          </div>
        </div>
      );
    }

    // Default: webkit-docs with live editable scratchpad proving zero-reload state preservation
    return (
      <div className="h-full min-h-[340px] sm:min-h-[430px] p-4 sm:p-7 flex flex-col justify-between bg-white/95 dark:bg-[#101116]/95">
        <div className="max-w-2xl space-y-3.5 sm:space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#4B5260] dark:text-[#A4A8B2]">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <span>docs.prismslash.dev</span>
              <span aria-hidden="true">·</span>
              <span>Swift 6 + AppKit Architecture</span>
            </div>
            <span className="font-mono text-[11.5px] tabular-nums text-accent">
              {session.reloadCount} page reloads on layout toggle
            </span>
          </div>

          <h3 className="text-[18px] sm:text-[21px] font-semibold tracking-[-0.025em] text-[#111318] dark:text-[#F4F4F6]">
            Live WKWebView Reparenting — Zero-Reload Test
          </h3>

          <p className="text-[13px] sm:text-[13.5px] leading-relaxed text-[#4B5260] dark:text-[#A4A8B2]">
            Prism Slash hosts each tab&apos;s <code className="font-mono text-[12px] text-[#111318] dark:text-[#F4F4F6]">WKWebView</code> in a persistent AppKit container. Edit the live draft below, then toggle between <strong>Vertical Sidebar</strong>, <strong>Compact Top Bar</strong>, and <strong>Classic Top Tabs</strong> above—your input and scroll position remain untouched.
          </p>

          <div className="space-y-1.5 pt-0.5">
            <label
              htmlFor="live-reparent-note"
              className="block text-[12px] font-medium text-[#4B5260] dark:text-[#A4A8B2]"
            >
              Interactive DOM state (persists across Side ↔ Top switch)
            </label>
            <textarea
              id="live-reparent-note"
              rows={3}
              value={session.draftNote}
              onChange={(e) => onUpdateDraftNote(e.target.value)}
              className="w-full resize-none rounded-[10px] border border-[rgba(15,23,42,0.12)] dark:border-[rgba(255,255,255,0.12)] bg-[#F7F8FA] dark:bg-[#161820] px-3 sm:px-3.5 py-2.5 text-[13px] leading-relaxed text-[#111318] dark:text-[#F4F4F6] focus:outline-none focus:ring-2 ring-accent transition-shadow ease-macos"
            />
          </div>
        </div>

        <div className="mt-4 sm:mt-5 pt-3.5 border-t border-[rgba(15,23,42,0.08)] dark:border-[rgba(255,255,255,0.08)] flex flex-wrap items-center justify-between gap-2.5 text-[12px] text-[#4B5260] dark:text-[#A4A8B2]">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[11.5px] tabular-nums">
            <span>Mode: {session.layout}</span>
            <span aria-hidden="true">·</span>
            <span>Tab RAM: {activeTab.ramMb} MB</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenCommandBar}
              className="inline-flex min-h-[32px] items-center gap-1.5 rounded-[7px] border border-[rgba(15,23,42,0.1)] dark:border-[rgba(255,255,255,0.1)] px-2.5 py-1 text-[11.5px] font-medium text-[#111318] dark:text-[#F4F4F6] hover:bg-black/5 dark:hover:bg-white/10 transition-colors ease-macos cursor-pointer focus-visible:outline-none focus-visible:ring-2 ring-accent"
            >
              <Command className="h-3 w-3" />
              <span>Try ⌘K</span>
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="w-full space-y-3.5 sm:space-y-4">
      {/* Prominent Flagship Control Bar: Move Tabs to Top */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 px-0.5">
        <div className="flex min-w-0 flex-col sm:flex-row sm:items-center gap-2 sm:gap-2.5 w-full sm:w-auto">
          <span className="text-[12.5px] font-medium text-[#4B5260] dark:text-[#A4A8B2] shrink-0">
            Move Tabs to Top:
          </span>
          <div
            role="tablist"
            aria-label="Browser tab bar layout"
            className="grid grid-cols-3 sm:inline-flex items-center gap-1 rounded-[10px] border border-[rgba(15,23,42,0.09)] dark:border-[rgba(255,255,255,0.09)] bg-white/85 dark:bg-[#141519]/90 p-1 backdrop-blur-md w-full sm:w-auto"
          >
            {(
              [
                { id: 'sidebar', label: 'Vertical Sidebar', shortLabel: 'Sidebar', icon: PanelLeft },
                { id: 'compact-top', label: 'Compact Top Bar', shortLabel: 'Compact', icon: PanelTop },
                { id: 'classic-top', label: 'Classic Top Tabs', shortLabel: 'Classic', icon: Layers },
              ] as const
            ).map((opt) => {
              const Icon = opt.icon;
              const isSelected = session.layout === opt.id;
              return (
                <button
                  key={opt.id}
                  role="tab"
                  type="button"
                  aria-selected={isSelected}
                  aria-label={opt.label}
                  onClick={() => onChangeLayout(opt.id)}
                  className={`inline-flex min-w-0 items-center justify-center gap-1 sm:gap-1.5 rounded-[7px] px-1.5 sm:px-2.5 py-1.5 text-[11.5px] sm:text-[12px] font-medium whitespace-nowrap transition-all ease-macos cursor-pointer focus-visible:outline-none focus-visible:ring-2 ring-accent ${
                    isSelected
                      ? 'bg-accent shadow-xs'
                      : 'text-[#4B5260] dark:text-[#A4A8B2] hover:text-[#111318] dark:hover:text-[#F4F4F6]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span className="sm:hidden truncate">{opt.shortLabel}</span>
                  <span className="hidden sm:inline">{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex min-w-0 max-w-full items-center justify-between lg:justify-end gap-1 rounded-[10px] border border-[rgba(15,23,42,0.09)] dark:border-[rgba(255,255,255,0.09)] bg-white/85 dark:bg-[#141519]/90 p-1 backdrop-blur-md w-full sm:w-auto self-start lg:self-auto">
          <div
            className="inline-flex min-w-0 items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1.5 text-[11px] min-[375px]:text-[11.5px] sm:text-[12px] whitespace-nowrap"
            data-testid="reparent-status"
          >
            <span className="font-medium tabular-nums text-[#111318] dark:text-[#F4F4F6]">
              {session.reloadCount} {session.reloadCount === 1 ? 'reload' : 'reloads'}
            </span>
            <span aria-hidden="true" className="text-[#4B5260]/50 dark:text-[#A4A8B2]/45">
              ·
            </span>
            <span className="text-[#4B5260] dark:text-[#A4A8B2] truncate">
              <span className="hidden min-[380px]:inline">Live </span>WKWebView
            </span>
          </div>

          <span
            aria-hidden="true"
            className="h-4 w-px bg-[rgba(15,23,42,0.09)] dark:bg-[rgba(255,255,255,0.09)] shrink-0"
          />

          <button
            type="button"
            onClick={onOpenCommandBar}
            className="inline-flex items-center gap-1.5 sm:gap-2 rounded-[7px] px-2 sm:px-2.5 py-1.5 text-[11px] min-[375px]:text-[11.5px] sm:text-[12px] font-medium text-[#111318] dark:text-[#F4F4F6] hover:bg-[#111318]/[0.05] dark:hover:bg-white/[0.07] active:bg-[#111318]/[0.09] dark:active:bg-white/[0.11] transition-colors ease-macos whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 ring-accent shrink-0"
          >
            <span>Command Bar</span>
            <kbd className="inline-flex items-center justify-center rounded-[5px] border border-[rgba(15,23,42,0.11)] dark:border-[rgba(255,255,255,0.12)] bg-[#F4F5F8] dark:bg-[#1B1D24] px-1.5 py-[1px] font-mono text-[10.5px] font-medium leading-[15px] text-[#4B5260] dark:text-[#A4A8B2]">
              ⌘K
            </kbd>
          </button>
        </div>
      </div>

      {/* macOS Sequoia Wallpaper Stage Container */}
      <div className="relative overflow-hidden rounded-[14px] border border-[rgba(15,23,42,0.1)] dark:border-[rgba(255,255,255,0.1)] p-2.5 sm:p-6 lg:p-7">
        {/* Bespoke macOS Sequoia Backdrop */}
        {!backdropFailed ? (
          <img
            src={backdropSrc}
            alt="macOS Sequoia abstract glass backdrop"
            width={1600}
            height={900}
            fetchPriority="high"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setBackdropFailed(true)}
            className="pointer-events-none absolute inset-0 h-full w-full object-cover select-none"
          />
        ) : (
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#181B24] via-[#101218] to-[#0B0C10]" />
        )}
        <div className="pointer-events-none absolute inset-0 bg-white/10 dark:bg-black/20" />

        {/* Live macOS Sequoia Browser Window — fixed desktop height prevents CLS on Side <-> Top switch */}
        <div
          data-testid="browser-window"
          data-layout={session.layout}
          className="relative z-10 flex flex-col md:h-[516px] overflow-hidden rounded-[12px] border border-[rgba(15,23,42,0.14)] dark:border-[rgba(255,255,255,0.14)] bg-[#F7F8FA]/88 dark:bg-[#141519]/88 backdrop-blur-2xl shadow-[0_24px_64px_-16px_rgba(0,0,0,0.45)] transition-all ease-macos"
        >
          {/* LAYOUT 1: COMPACT UNIFIED TOP BAR (42px Safari-style) */}
          {session.layout === 'compact-top' && (
            <div
              data-testid="compact-top-bar"
              className="flex h-[42px] items-center gap-1.5 sm:gap-2 border-b border-[rgba(15,23,42,0.09)] dark:border-[rgba(255,255,255,0.09)] bg-white/75 dark:bg-[#16181F]/85 px-2.5 sm:px-3 min-w-0"
            >
              {/* macOS Traffic Lights */}
              <div className="flex items-center gap-1 sm:gap-1.5 pr-0.5 sm:pr-1 shrink-0" aria-hidden="true">
                <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F57] border border-black/10" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#FEBC2E] border border-black/10" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#28C840] border border-black/10" />
              </div>

              <button
                type="button"
                onClick={() => onChangeLayout('sidebar')}
                aria-label="Switch back to vertical sidebar"
                title="Switch to Vertical Sidebar"
                className="flex h-7 w-7 items-center justify-center rounded-[6px] text-[#4B5260] dark:text-[#A4A8B2] hover:bg-black/5 dark:hover:bg-white/10 transition-colors ease-macos cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 ring-accent"
              >
                <PanelLeft className="h-3.5 w-3.5" />
              </button>

              {/* Inline compact tabs + active unified URL field */}
              <div className="flex flex-1 items-center gap-1 sm:gap-1.5 overflow-x-auto no-scrollbar min-w-0">
                {spaceTabs.map((tab) => {
                  const isActive = tab.id === activeTab.id;
                  if (isActive) {
                    return (
                      <form
                        key={tab.id}
                        onSubmit={handleUrlSubmit}
                        className="flex min-w-[116px] sm:min-w-[200px] max-w-[340px] flex-1 items-center gap-1.5 rounded-[7px] border border-[rgba(15,23,42,0.12)] dark:border-[rgba(255,255,255,0.12)] bg-white/95 dark:bg-[#0E1015]/95 px-2 sm:px-2.5 h-[28px]"
                      >
                        <Lock className="h-3 w-3 shrink-0 text-[#4B5260] dark:text-[#A4A8B2]" />
                        <input
                          type="text"
                          aria-label="Address bar"
                          value={urlDraft !== null ? urlDraft : tab.domain}
                          onFocus={() => setUrlDraft(tab.url)}
                          onBlur={() => setUrlDraft(null)}
                          onChange={(e) => setUrlDraft(e.target.value)}
                          className="w-full min-w-0 bg-transparent text-[12px] font-medium text-[#111318] dark:text-[#F4F4F6] focus:outline-none truncate"
                        />
                        {tab.isPlayingAudio && (
                          <button
                            type="button"
                            onClick={() => onToggleMuteTab(tab.id)}
                            aria-label={tab.isMuted ? `Unmute ${tab.shortTitle}` : `Mute ${tab.shortTitle}`}
                            className="text-accent cursor-pointer shrink-0"
                          >
                            {tab.isMuted ? (
                              <VolumeX className="h-3 w-3" />
                            ) : (
                              <EqualizerBars active />
                            )}
                          </button>
                        )}
                      </form>
                    );
                  }
                  return (
                    <div
                      key={tab.id}
                      className="group flex h-[28px] max-w-[130px] sm:max-w-[150px] items-center gap-1.5 rounded-[7px] px-2 text-[12px] text-[#4B5260] dark:text-[#A4A8B2] hover:bg-black/5 dark:hover:bg-white/8 transition-colors ease-macos shrink-0"
                    >
                      <button
                        type="button"
                        onClick={() => onSelectTab(tab.id)}
                        className="flex items-center gap-1.5 min-w-0 truncate cursor-pointer"
                      >
                        {renderTabIcon(tab)}
                        <span className="truncate">{tab.shortTitle}</span>
                      </button>
                      {tab.isPlayingAudio && (
                        <button
                          type="button"
                          onClick={() => onToggleMuteTab(tab.id)}
                          aria-label={tab.isMuted ? `Unmute ${tab.shortTitle}` : `Mute ${tab.shortTitle}`}
                          className="text-accent cursor-pointer shrink-0"
                        >
                          {tab.isMuted ? <VolumeX className="h-3 w-3" /> : <EqualizerBars active />}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    const idx = BROWSER_SPACES.findIndex((s) => s.id === session.activeSpaceId);
                    const nextSpace = BROWSER_SPACES[(idx + 1) % BROWSER_SPACES.length];
                    onSelectSpace(nextSpace.id);
                  }}
                  title="Cycle active Space"
                  className="inline-flex h-7 items-center rounded-[6px] bg-accent-subtle px-1.5 sm:px-2 text-[11px] font-medium text-accent hover:opacity-85 transition-opacity ease-macos cursor-pointer focus-visible:outline-none focus-visible:ring-2 ring-accent"
                >
                  {activeSpace.name}
                </button>
                <button
                  type="button"
                  onClick={() => onNewTab(false)}
                  aria-label="New tab"
                  className="flex h-7 w-7 items-center justify-center rounded-[6px] text-[#4B5260] dark:text-[#A4A8B2] hover:bg-black/5 dark:hover:bg-white/10 transition-colors ease-macos cursor-pointer focus-visible:outline-none focus-visible:ring-2 ring-accent"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={onOpenCommandBar}
                  aria-label="Open Spotlight Command Bar"
                  className="hidden sm:flex h-7 items-center gap-1 rounded-[6px] border border-[rgba(15,23,42,0.09)] dark:border-[rgba(255,255,255,0.09)] px-1.5 font-mono text-[10.5px] text-[#4B5260] dark:text-[#A4A8B2] hover:text-[#111318] dark:hover:text-[#F4F4F6] cursor-pointer focus-visible:outline-none focus-visible:ring-2 ring-accent"
                >
                  ⌘K
                </button>
              </div>
            </div>
          )}

          {/* LAYOUT 2: CLASSIC TOP TAB STRIP (36px tabs + 38px toolbar) */}
          {session.layout === 'classic-top' && (
            <div data-testid="classic-top-bar">
              {/* Row 1: 36px Top Tab Strip */}
              <div className="flex h-[36px] items-center gap-1.5 sm:gap-2 border-b border-[rgba(15,23,42,0.08)] dark:border-[rgba(255,255,255,0.08)] bg-[#ECEEF2]/70 dark:bg-[#111318]/80 px-2.5 sm:px-3 min-w-0">
                <div className="flex items-center gap-1 sm:gap-1.5 pr-0.5 sm:pr-1 shrink-0" aria-hidden="true">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F57] border border-black/10" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#FEBC2E] border border-black/10" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#28C840] border border-black/10" />
                </div>

                <div className="flex flex-1 items-center gap-1 overflow-x-auto no-scrollbar min-w-0">
                  {spaceTabs.map((tab) => {
                    const isActive = tab.id === activeTab.id;
                    return (
                      <div
                        key={tab.id}
                        className={`group flex h-[26px] max-w-[165px] sm:max-w-[190px] items-center gap-1.5 rounded-[7px] px-2 sm:px-2.5 text-[12px] transition-colors ease-macos shrink-0 ${
                          isActive
                            ? 'bg-white dark:bg-[#1C1F27] text-[#111318] dark:text-[#F4F4F6] font-medium shadow-2xs border border-[rgba(15,23,42,0.08)] dark:border-[rgba(255,255,255,0.09)]'
                            : 'text-[#4B5260] dark:text-[#A4A8B2] hover:bg-black/5 dark:hover:bg-white/6'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => onSelectTab(tab.id)}
                          className="flex items-center gap-1.5 min-w-0 truncate cursor-pointer"
                        >
                          {renderTabIcon(tab)}
                          <span className="truncate">{tab.shortTitle}</span>
                        </button>
                        {tab.isPlayingAudio && (
                          <button
                            type="button"
                            onClick={() => onToggleMuteTab(tab.id)}
                            aria-label={tab.isMuted ? `Unmute ${tab.shortTitle}` : `Mute ${tab.shortTitle}`}
                            className="text-accent cursor-pointer shrink-0"
                          >
                            {tab.isMuted ? <VolumeX className="h-3 w-3" /> : <EqualizerBars active />}
                          </button>
                        )}
                        {spaceTabs.length > 1 && (
                          <button
                            type="button"
                            onClick={() => onCloseTab(tab.id)}
                            aria-label={`Close ${tab.shortTitle}`}
                            className="flex h-4 w-4 items-center justify-center rounded opacity-70 sm:opacity-0 sm:group-hover:opacity-80 focus-visible:opacity-100 hover:!opacity-100 cursor-pointer shrink-0"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => onNewTab(false)}
                    aria-label="New tab"
                    className="flex h-6 w-6 items-center justify-center rounded-[6px] text-[#4B5260] dark:text-[#A4A8B2] hover:bg-black/5 dark:hover:bg-white/10 transition-colors ease-macos cursor-pointer shrink-0"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Row 2: 38px Navigation & Address Toolbar */}
              <div className="flex h-[38px] items-center justify-between gap-2 sm:gap-3 border-b border-[rgba(15,23,42,0.09)] dark:border-[rgba(255,255,255,0.09)] bg-white/80 dark:bg-[#16181F]/85 px-2.5 sm:px-3 min-w-0">
                <div className="flex items-center gap-0.5 sm:gap-1 text-[#4B5260] dark:text-[#A4A8B2] shrink-0">
                  <button
                    type="button"
                    onClick={() => onChangeLayout('sidebar')}
                    aria-label="Restore vertical sidebar"
                    className="flex h-7 w-7 items-center justify-center rounded-[6px] hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer focus-visible:outline-none focus-visible:ring-2 ring-accent"
                  >
                    <PanelLeft className="h-3.5 w-3.5" />
                  </button>
                  <span className="hidden min-[480px]:flex h-6 w-6 items-center justify-center opacity-55">
                    <ChevronLeft className="h-3.5 w-3.5" />
                  </span>
                  <span className="hidden min-[480px]:flex h-6 w-6 items-center justify-center opacity-40">
                    <ChevronRight className="h-3.5 w-3.5" />
                  </span>
                  <span className="hidden sm:flex h-6 w-6 items-center justify-center opacity-55">
                    <RotateCw className="h-3 w-3" />
                  </span>
                </div>

                <form
                  onSubmit={handleUrlSubmit}
                  className="flex h-[26px] min-w-0 max-w-[440px] flex-1 items-center gap-1.5 sm:gap-2 rounded-[7px] border border-[rgba(15,23,42,0.1)] dark:border-[rgba(255,255,255,0.1)] bg-[#F7F8FA] dark:bg-[#0D0F14] px-2 sm:px-2.5"
                >
                  <Shield className="h-3 w-3 shrink-0 text-accent" />
                  <input
                    type="text"
                    aria-label="Address bar"
                    value={urlDraft !== null ? urlDraft : activeTab.url}
                    onFocus={() => setUrlDraft(activeTab.url)}
                    onBlur={() => setUrlDraft(null)}
                    onChange={(e) => setUrlDraft(e.target.value)}
                    className="w-full min-w-0 bg-transparent text-[12px] text-[#111318] dark:text-[#F4F4F6] focus:outline-none truncate"
                  />
                  <span className="hidden sm:inline font-mono text-[10px] text-[#4B5260] dark:text-[#A4A8B2] shrink-0">
                    {normalizeUrlInput(activeTab.url).domain}
                  </span>
                </form>

                <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      const idx = BROWSER_SPACES.findIndex((s) => s.id === session.activeSpaceId);
                      const nextSpace = BROWSER_SPACES[(idx + 1) % BROWSER_SPACES.length];
                      onSelectSpace(nextSpace.id);
                    }}
                    title="Cycle active Space"
                    className="inline-flex sm:hidden h-7 items-center rounded-[6px] bg-accent-subtle px-2 text-[11px] font-medium text-accent cursor-pointer focus-visible:outline-none focus-visible:ring-2 ring-accent"
                  >
                    {activeSpace.name}
                  </button>
                  <div className="hidden sm:flex items-center gap-1 text-[11.5px] text-[#4B5260] dark:text-[#A4A8B2]">
                    {BROWSER_SPACES.map((space) => (
                      <button
                        key={space.id}
                        type="button"
                        onClick={() => onSelectSpace(space.id)}
                        className={`rounded-[6px] px-2 py-0.5 transition-colors ease-macos cursor-pointer focus-visible:outline-none focus-visible:ring-2 ring-accent ${
                          space.id === session.activeSpaceId
                            ? 'bg-accent-subtle text-accent font-medium'
                            : 'hover:text-[#111318] dark:hover:text-[#F4F4F6]'
                        }`}
                      >
                        {space.name}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={onJumpToMusicSection}
                    aria-label="Open Music Player"
                    className="flex h-7 w-7 items-center justify-center rounded-[6px] text-[#4B5260] dark:text-[#A4A8B2] hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer focus-visible:outline-none focus-visible:ring-2 ring-accent"
                  >
                    <Music className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* MAIN BROWSER BODY: Vertical Sidebar (when active) + Live Webpage Viewport */}
          <div className="flex flex-1 min-h-0 md:min-h-[430px] flex-col md:flex-row overflow-hidden">
            {/* LAYOUT 3 (DEFAULT): 228px VERTICAL FROSTED SIDEBAR */}
            {session.layout === 'sidebar' && (
              <aside
                data-testid="vertical-sidebar"
                aria-label="Browser vertical sidebar"
                className="w-full md:w-[228px] shrink-0 border-b md:border-b-0 md:border-r border-[rgba(15,23,42,0.09)] dark:border-[rgba(255,255,255,0.09)] bg-[#F2F3F7]/75 dark:bg-[#121318]/80 backdrop-blur-xl flex flex-col justify-between p-2.5 gap-2.5 sm:gap-3"
              >
                <div className="space-y-2.5">
                  {/* Traffic lights + Sidebar toolbar */}
                  <div className="flex items-center justify-between px-1 pt-0.5">
                    <div className="flex items-center gap-1.5" aria-hidden="true">
                      <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F57] border border-black/10" />
                      <span className="h-2.5 w-2.5 rounded-full bg-[#FEBC2E] border border-black/10" />
                      <span className="h-2.5 w-2.5 rounded-full bg-[#28C840] border border-black/10" />
                    </div>
                    <div className="flex items-center gap-1 text-[#525866] dark:text-[#A1A1AA]">
                      <button
                        type="button"
                        onClick={() => onNewTab(true)}
                        aria-label="New Private Tab"
                        title="New Private Tab (⇧⌘N)"
                        className="flex h-6 w-6 items-center justify-center rounded-[6px] hover:bg-black/5 dark:hover:bg-white/10 transition-colors ease-macos cursor-pointer"
                      >
                        <EyeOff className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onNewTab(false)}
                        aria-label="New Tab"
                        title="New Tab (⌘T)"
                        className="flex h-6 w-6 items-center justify-center rounded-[6px] hover:bg-black/5 dark:hover:bg-white/10 transition-colors ease-macos cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Sidebar Address Bar / Command Bar Trigger */}
                  <form
                    onSubmit={handleUrlSubmit}
                    className="flex h-8 items-center gap-1.5 rounded-[8px] border border-[rgba(15,23,42,0.09)] dark:border-[rgba(255,255,255,0.09)] bg-white/85 dark:bg-[#191B22]/90 px-2.5"
                  >
                    <Shield className="h-3 w-3 shrink-0 text-accent" />
                    <input
                      type="text"
                      aria-label="Sidebar address bar"
                      value={urlDraft !== null ? urlDraft : activeTab.domain}
                      onFocus={() => setUrlDraft(activeTab.url)}
                      onBlur={() => setUrlDraft(null)}
                      onChange={(e) => setUrlDraft(e.target.value)}
                      className="w-full min-w-0 bg-transparent text-[12px] text-[#111318] dark:text-[#F4F4F6] focus:outline-none truncate"
                    />
                    <button
                      type="button"
                      onClick={onOpenCommandBar}
                      aria-label="Open Command Bar"
                      className="font-mono text-[10px] text-[#525866] dark:text-[#A1A1AA] hover:text-[#111318] dark:hover:text-[#F4F4F6] shrink-0 cursor-pointer"
                    >
                      ⌘K
                    </button>
                  </form>

                  {/* Pinned Tiles */}
                  {pinnedTabs.length > 0 && (
                    <div className="grid grid-cols-2 gap-1.5">
                      {pinnedTabs.map((tab) => {
                        const isActive = tab.id === activeTab.id;
                        return (
                          <button
                            key={tab.id}
                            type="button"
                            onClick={() => onSelectTab(tab.id)}
                            className={`flex flex-col items-start gap-1 rounded-[9px] border px-2.5 py-2 text-left transition-all ease-macos cursor-pointer ${
                              isActive
                                ? 'border-[rgba(15,23,42,0.14)] dark:border-[rgba(255,255,255,0.16)] bg-white dark:bg-[#1E212B] text-[#111318] dark:text-[#F4F4F6] shadow-2xs'
                                : 'border-[rgba(15,23,42,0.07)] dark:border-[rgba(255,255,255,0.07)] bg-white/50 dark:bg-[#171920]/70 text-[#525866] dark:text-[#A1A1AA] hover:bg-white/80 dark:hover:bg-[#1C1E27]'
                            }`}
                          >
                            {renderTabIcon(tab)}
                            <span className="text-[11.5px] font-medium truncate w-full">
                              {tab.shortTitle}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* Hairline Divider */}
                  <div className="h-px bg-[rgba(15,23,42,0.08)] dark:bg-[rgba(255,255,255,0.08)]" />

                  {/* Open Tabs List */}
                  <div className="space-y-0.5">
                    {regularTabs.map((tab) => {
                      const isActive = tab.id === activeTab.id;
                      return (
                        <div
                          key={tab.id}
                          className={`group flex items-center justify-between gap-1.5 rounded-[8px] px-2 py-1.5 text-[12px] transition-colors ease-macos ${
                            isActive
                              ? 'bg-white dark:bg-[#1E212B] text-[#111318] dark:text-[#F4F4F6] font-medium shadow-2xs'
                              : 'text-[#525866] dark:text-[#A1A1AA] hover:bg-black/5 dark:hover:bg-white/6'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => onSelectTab(tab.id)}
                            className="flex items-center gap-2 min-w-0 flex-1 text-left cursor-pointer"
                          >
                            {renderTabIcon(tab)}
                            <span className={`truncate ${tab.isHibernated ? 'opacity-60' : ''}`}>
                              {tab.shortTitle}
                            </span>
                          </button>

                          <div className="flex items-center gap-1 shrink-0">
                            {tab.isHibernated && (
                              <span className="font-mono text-[10px] text-[#4B5260] dark:text-[#A4A8B2]">
                                {tab.ramMb}M
                              </span>
                            )}
                            {tab.isPlayingAudio && (
                              <button
                                type="button"
                                onClick={() => onToggleMuteTab(tab.id)}
                                aria-label={tab.isMuted ? `Unmute ${tab.shortTitle}` : `Mute ${tab.shortTitle}`}
                                className="flex h-6 w-6 items-center justify-center rounded-[5px] text-accent hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
                              >
                                {tab.isMuted ? (
                                  <VolumeX className="h-3 w-3" />
                                ) : (
                                  <EqualizerBars active />
                                )}
                              </button>
                            )}
                            {spaceTabs.length > 1 && (
                              <button
                                type="button"
                                onClick={() => onCloseTab(tab.id)}
                                aria-label={`Close ${tab.shortTitle}`}
                                className="flex h-5 w-5 items-center justify-center rounded opacity-70 sm:opacity-0 sm:group-hover:opacity-80 focus-visible:opacity-100 hover:!opacity-100 cursor-pointer"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Bottom Sidebar Dock: Mini Music Player + Spaces Switcher */}
                <div className="space-y-2 pt-2 border-t border-[rgba(15,23,42,0.08)] dark:border-[rgba(255,255,255,0.08)]">
                  {/* Docked Frosted Mini Music Player */}
                  <div className="flex items-center gap-2 rounded-[9px] border border-[rgba(15,23,42,0.08)] dark:border-[rgba(255,255,255,0.08)] bg-white/75 dark:bg-[#181A22]/85 p-1.5">
                    <img
                      src={currentTrack.coverPath}
                      alt={currentTrack.title}
                      width={32}
                      height={32}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="h-8 w-8 rounded-[6px] object-cover shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-[11.5px] font-medium text-[#111318] dark:text-[#F4F4F6] truncate">
                        {currentTrack.title}
                      </div>
                      <div className="text-[10.5px] text-[#4B5260] dark:text-[#A4A8B2] truncate">
                        {isMusicPlaying ? 'Playing · Synth' : 'Ambient Focus'}
                      </div>
                    </div>
                    <div className="flex items-center gap-0.5 shrink-0">
                      <button
                        type="button"
                        onClick={onToggleMusicPlay}
                        aria-label={isMusicPlaying ? 'Pause ambient track' : 'Play ambient track'}
                        className="flex h-7 w-7 items-center justify-center rounded-[6px] text-[#111318] dark:text-[#F4F4F6] hover:bg-black/5 dark:hover:bg-white/10 transition-colors ease-macos cursor-pointer focus-visible:outline-none focus-visible:ring-2 ring-accent"
                      >
                        {isMusicPlaying ? (
                          <Pause className="h-3 w-3" />
                        ) : (
                          <Play className="h-3 w-3 fill-current" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={onNextTrack}
                        aria-label="Next ambient track"
                        className="flex h-7 w-7 items-center justify-center rounded-[6px] text-[#4B5260] dark:text-[#A4A8B2] hover:text-[#111318] dark:hover:text-[#F4F4F6] hover:bg-black/5 dark:hover:bg-white/10 transition-colors ease-macos cursor-pointer focus-visible:outline-none focus-visible:ring-2 ring-accent"
                      >
                        <SkipForward className="h-3 w-3" />
                      </button>
                    </div>
                  </div>

                  {/* Spaces Switcher */}
                  <div
                    role="tablist"
                    aria-label="Browser Spaces"
                    className="grid grid-cols-3 gap-1 rounded-[8px] bg-black/4 dark:bg-white/5 p-0.5"
                  >
                    {BROWSER_SPACES.map((space) => {
                      const active = space.id === session.activeSpaceId;
                      return (
                        <button
                          key={space.id}
                          role="tab"
                          type="button"
                          aria-selected={active}
                          onClick={() => onSelectSpace(space.id)}
                          className={`rounded-[6px] py-1 text-[11px] font-medium whitespace-nowrap truncate transition-colors ease-macos cursor-pointer focus-visible:outline-none focus-visible:ring-2 ring-accent ${
                            active
                              ? 'bg-white dark:bg-[#232632] text-[#111318] dark:text-[#F4F4F6] shadow-2xs'
                              : 'text-[#4B5260] dark:text-[#A4A8B2] hover:text-[#111318] dark:hover:text-[#F4F4F6]'
                          }`}
                        >
                          {space.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </aside>
            )}

            {/* Webpage Viewport Area */}
            <div className="flex-1 min-w-0 min-h-0 relative overflow-y-auto">
              {renderPageViewport()}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export { AMBIENT_TRACKS };
