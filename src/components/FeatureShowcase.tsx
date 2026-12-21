import React, { useRef } from 'react';
import {
  Command,
  EyeOff,
  FileAudio,
  Keyboard,
  Layers,
  Moon,
  PanelLeft,
  PanelTop,
  Pause,
  Play,
  Shield,
  SkipBack,
  SkipForward,
  Upload,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  AMBIENT_TRACKS,
  BROWSER_SPACES,
  calculateMemoryFootprint,
  formatDuration,
  type AmbientTrack,
  type BrowserSessionState,
  type SpaceId,
  type TabLayoutMode,
} from '../utils/browserEngine';

interface FeatureShowcaseProps {
  session: BrowserSessionState;
  onChangeLayout: (layout: TabLayoutMode) => void;
  onOpenCommandBar: () => void;
  onSelectSpace: (spaceId: SpaceId) => void;
  onNewPrivateTab: () => void;
  onToggleShield: () => void;
  onToggleUserscripts: () => void;
  onToggleHibernateTab: (tabId: string) => void;
  onToggleMuteTab: (tabId: string) => void;
  // Music player props
  currentTrack: AmbientTrack;
  isMusicPlaying: boolean;
  trackProgressSec: number;
  volume: number;
  localAudioFileName: string | null;
  onSelectTrack: (trackId: string) => void;
  onToggleMusicPlay: () => void;
  onPrevTrack: () => void;
  onNextTrack: () => void;
  onChangeVolume: (val: number) => void;
  onSeekProgress: (sec: number) => void;
  onLoadLocalAudio: (file: File) => void;
  onClearLocalAudio: () => void;
}

const MiniEq: React.FC<{ active: boolean }> = ({ active }) => (
  <span className="inline-flex items-end gap-[2px] h-3 w-3 shrink-0" aria-hidden="true">
    <span className={`w-[2.5px] h-full rounded-[1px] bg-current ${active ? 'eq-bar-1' : 'scale-y-30 opacity-40'}`} />
    <span className={`w-[2.5px] h-full rounded-[1px] bg-current ${active ? 'eq-bar-2' : 'scale-y-55 opacity-40'}`} />
    <span className={`w-[2.5px] h-full rounded-[1px] bg-current ${active ? 'eq-bar-3' : 'scale-y-35 opacity-40'}`} />
  </span>
);

export const FeatureShowcase: React.FC<FeatureShowcaseProps> = ({
  session,
  onChangeLayout,
  onOpenCommandBar,
  onSelectSpace,
  onNewPrivateTab,
  onToggleShield,
  onToggleUserscripts,
  onToggleHibernateTab,
  onToggleMuteTab,
  currentTrack,
  isMusicPlaying,
  trackProgressSec,
  volume,
  localAudioFileName,
  onSelectTrack,
  onToggleMusicPlay,
  onPrevTrack,
  onNextTrack,
  onChangeVolume,
  onSeekProgress,
  onLoadLocalAudio,
  onClearLocalAudio,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const memory = calculateMemoryFootprint(session.tabs);
  const activeSpace = BROWSER_SPACES.find((s) => s.id === session.activeSpaceId) || BROWSER_SPACES[0];
  const mediaTabs = session.tabs.filter((t) => t.isPlayingAudio);
  const hibernatableTabs = session.tabs.filter((t) => t.id !== session.activeTabId).slice(0, 4);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onLoadLocalAudio(file);
    }
    e.target.value = '';
  };

  return (
    <section id="features" className="mx-auto max-w-[1200px] px-4 sm:px-6 py-20 sm:py-28">
      <div className="max-w-2xl space-y-3 mb-12">
        <p className="text-[13px] font-medium text-[#525866] dark:text-[#A1A1AA]">
          Native macOS Craft · Built in Swift 6 &amp; AppKit
        </p>
        <h2
          className="text-[28px] sm:text-[36px] font-semibold tracking-[-0.03em] leading-[1.12] text-[#111318] dark:text-[#F4F4F6]"
          style={{ textWrap: 'balance' }}
        >
          Every detail engineered to stay quiet, instant, and out of your way.
        </h2>
      </div>

      {/* Asymmetric Grid Row 1: Side or Top Tabs (col-span-7) + Spotlight Command Bar (col-span-5) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Feature 1: Side or Top Tabs in One Toggle (⌘,) */}
        <article className="lg:col-span-7 rounded-[12px] border border-[rgba(15,23,42,0.09)] dark:border-[rgba(255,255,255,0.09)] bg-white dark:bg-[#141519] p-6 sm:p-7 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-[18px] font-semibold tracking-[-0.02em] text-[#111318] dark:text-[#F4F4F6]">
                Side or Top Tabs in One Toggle
              </h3>
              <kbd className="font-mono text-[12px] text-[#525866] dark:text-[#A1A1AA]">⌘,</kbd>
            </div>
            <p className="text-[14.5px] leading-relaxed text-[#525866] dark:text-[#A1A1AA]">
              Switch effortlessly between a 216px vertical frosted sidebar, a 42px Safari-style compact top bar, or classic top tabs. Prism Slash reparents live <code className="font-mono text-[12.5px] text-[#111318] dark:text-[#F4F4F6]">WKWebView</code> instances inside AppKit with zero page reloads, zero lost form input, and uninterrupted audio or video playback.
            </p>
          </div>

          <div className="space-y-3 pt-2 border-t border-[rgba(15,23,42,0.08)] dark:border-[rgba(255,255,255,0.08)]">
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: 'sidebar', label: 'Vertical Sidebar (216px)', icon: PanelLeft },
                  { id: 'compact-top', label: 'Compact Top Bar (42px)', icon: PanelTop },
                  { id: 'classic-top', label: 'Classic Tabs (36px + 38px)', icon: Layers },
                ] as const
              ).map((item) => {
                const Icon = item.icon;
                const active = session.layout === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onChangeLayout(item.id)}
                    className={`inline-flex items-center gap-1.5 rounded-[8px] px-3 py-1.5 text-[12.5px] font-medium whitespace-nowrap shrink-0 transition-colors ease-macos cursor-pointer ${
                      active
                        ? 'bg-accent'
                        : 'border border-[rgba(15,23,42,0.09)] dark:border-[rgba(255,255,255,0.09)] text-[#525866] dark:text-[#A1A1AA] hover:text-[#111318] dark:hover:text-[#F4F4F6]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
            <p className="text-[12px] font-mono tabular-nums text-[#525866] dark:text-[#A1A1AA]">
              Synced with live hero preview · {session.reloadCount} reloads incurred
            </p>
          </div>
        </article>

        {/* Feature 2: Spotlight Command Bar (⌘K) */}
        <article className="lg:col-span-5 rounded-[12px] border border-[rgba(15,23,42,0.09)] dark:border-[rgba(255,255,255,0.09)] bg-white dark:bg-[#141519] p-6 sm:p-7 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-[18px] font-semibold tracking-[-0.02em] text-[#111318] dark:text-[#F4F4F6]">
                Spotlight Command Bar
              </h3>
              <kbd className="font-mono text-[12px] text-[#525866] dark:text-[#A1A1AA]">⌘K</kbd>
            </div>
            <p className="text-[14.5px] leading-relaxed text-[#525866] dark:text-[#A1A1AA]">
              Jump to open tabs, search local SQLite FTS5 history in under 10 ms via <code className="font-mono text-[12.5px] text-[#111318] dark:text-[#F4F4F6]">GRDB.swift</code>, or enter any URL without touching the trackpad.
            </p>
          </div>

          <div className="space-y-3">
            <button
              type="button"
              onClick={onOpenCommandBar}
              className="w-full flex items-center justify-between rounded-[10px] border border-[rgba(15,23,42,0.12)] dark:border-[rgba(255,255,255,0.12)] bg-[#F7F8FA] dark:bg-[#0E1015] px-3.5 py-2.5 text-left transition-colors ease-macos hover:border-[rgba(15,23,42,0.25)] dark:hover:border-[rgba(255,255,255,0.24)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 ring-accent"
            >
              <span className="inline-flex items-center gap-2 text-[13px] font-medium text-[#111318] dark:text-[#F4F4F6]">
                <Command className="h-3.5 w-3.5 text-accent" />
                <span>Try ⌘K Command Bar</span>
              </span>
              <span className="font-mono text-[11px] tabular-nums text-[#525866] dark:text-[#A1A1AA]">
                &lt; 10 ms FTS5
              </span>
            </button>
            <p className="text-[12px] text-[#525866] dark:text-[#A1A1AA]">
              Press <kbd className="font-mono text-[#111318] dark:text-[#F4F4F6]">⌘K</kbd> anywhere on this page to test live fuzzy tab and history lookup.
            </p>
          </div>
        </article>
      </div>

      {/* Feature 3: Integrated Frosted-Glass Music Player (⌘M) — Dedicated Full-Width Interactive Card */}
      <article
        id="music-player"
        className="mt-5 scroll-mt-20 rounded-[12px] border border-[rgba(15,23,42,0.09)] dark:border-[rgba(255,255,255,0.09)] bg-white dark:bg-[#141519] p-6 sm:p-8"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left narrative + Live Tab Media Controls */}
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-2.5">
              <div className="flex items-center gap-2 text-[12.5px] font-medium text-[#525866] dark:text-[#A1A1AA]">
                <span>Integrated Music Player</span>
                <span aria-hidden="true">·</span>
                <kbd className="font-mono text-[#111318] dark:text-[#F4F4F6]">⌘M</kbd>
              </div>
              <h3 className="text-[22px] sm:text-[24px] font-semibold tracking-[-0.025em] text-[#111318] dark:text-[#F4F4F6]">
                Calm focus soundscapes, local lossless audio, and live tab media control.
              </h3>
              <p className="text-[14.5px] leading-relaxed text-[#525866] dark:text-[#A1A1AA]">
                Click Play to hear the real Web Audio ambient synth preview—or load your own <code className="font-mono text-[12.5px]">.mp3</code>, <code className="font-mono text-[12.5px]">.flac</code>, <code className="font-mono text-[12.5px]">.m4a</code>, or <code className="font-mono text-[12.5px]">.wav</code> file just like the native <code className="font-mono text-[12.5px]">AVFoundation</code> pipeline.
              </p>
            </div>

            {/* Live Browser Tab Media Controls */}
            <div className="space-y-2.5 pt-4 border-t border-[rgba(15,23,42,0.08)] dark:border-[rgba(255,255,255,0.08)]">
              <div className="flex items-center justify-between text-[12px] text-[#525866] dark:text-[#A1A1AA]">
                <span className="font-medium text-[#111318] dark:text-[#F4F4F6]">Active Tab Audio</span>
                <span className="inline-flex items-center gap-1">
                  <Keyboard className="h-3.5 w-3.5" />
                  <span>MacBook media keys supported</span>
                </span>
              </div>

              <div className="space-y-1.5">
                {mediaTabs.map((tab) => {
                  const muted = Boolean(tab.isMuted);
                  return (
                    <div
                      key={tab.id}
                      className="flex items-center justify-between gap-3 rounded-[9px] border border-[rgba(15,23,42,0.08)] dark:border-[rgba(255,255,255,0.08)] bg-[#F7F8FA] dark:bg-[#0E1015] px-3 py-2"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className={muted ? 'text-[#525866] dark:text-[#A1A1AA]' : 'text-accent'}>
                          <MiniEq active={!muted} />
                        </span>
                        <div className="min-w-0">
                          <div className="text-[12.5px] font-medium text-[#111318] dark:text-[#F4F4F6] truncate">
                            {tab.title}
                          </div>
                          <div className="text-[11px] text-[#525866] dark:text-[#A1A1AA]">
                            {tab.domain} · {muted ? 'Muted' : 'Playing'}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onToggleMuteTab(tab.id)}
                        aria-label={muted ? `Unmute ${tab.shortTitle}` : `Mute ${tab.shortTitle}`}
                        className="inline-flex items-center gap-1 rounded-[7px] border border-[rgba(15,23,42,0.09)] dark:border-[rgba(255,255,255,0.09)] bg-white dark:bg-[#181A22] px-2.5 py-1 text-[11.5px] font-medium text-[#111318] dark:text-[#F4F4F6] hover:bg-black/5 dark:hover:bg-white/10 transition-colors ease-macos shrink-0 cursor-pointer"
                      >
                        {muted ? <VolumeX className="h-3 w-3" /> : <Volume2 className="h-3 w-3" />}
                        <span>{muted ? 'Unmute' : 'Mute'}</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right: Tactile Frosted-Glass Music Player Replica */}
          <div className="lg:col-span-7 rounded-[12px] border border-[rgba(15,23,42,0.09)] dark:border-[rgba(255,255,255,0.09)] bg-[#F7F8FA]/90 dark:bg-[#0E1015]/90 p-5 sm:p-6 space-y-5">
            {/* Active Track Header & Controls */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              <img
                src={currentTrack.coverPath}
                alt={localAudioFileName || currentTrack.title}
                width={96}
                height={96}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="h-20 w-20 sm:h-24 sm:w-24 rounded-[10px] object-cover border border-[rgba(15,23,42,0.1)] dark:border-[rgba(255,255,255,0.1)] shrink-0"
              />
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11.5px] font-medium text-[#525866] dark:text-[#A1A1AA]">
                    {localAudioFileName ? 'Local AVFoundation File' : 'Built-in Ambient Soundscape'}
                  </span>
                  {localAudioFileName && (
                    <button
                      type="button"
                      onClick={onClearLocalAudio}
                      className="text-[11.5px] font-medium text-accent hover:underline cursor-pointer"
                    >
                      Return to synth
                    </button>
                  )}
                </div>
                <h4 className="text-[19px] font-semibold tracking-[-0.02em] text-[#111318] dark:text-[#F4F4F6] truncate">
                  {localAudioFileName || currentTrack.title}
                </h4>
                <p className="text-[12.5px] text-[#525866] dark:text-[#A1A1AA] truncate">
                  {localAudioFileName
                    ? 'Playing locally in browser · Zero upload'
                    : currentTrack.character}
                </p>

                {/* Scrubber */}
                <div className="pt-2 space-y-1">
                  <input
                    type="range"
                    aria-label="Track playback position"
                    min={0}
                    max={currentTrack.durationSec}
                    value={Math.min(trackProgressSec, currentTrack.durationSec)}
                    onChange={(e) => onSeekProgress(Number(e.target.value))}
                    className="w-full h-1.5 accent-[var(--accent-solid)] cursor-pointer"
                  />
                  <div className="flex items-center justify-between font-mono text-[11px] tabular-nums text-[#525866] dark:text-[#A1A1AA]">
                    <span>{formatDuration(trackProgressSec)}</span>
                    <span>{formatDuration(currentTrack.durationSec)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Playback Controls + Volume + Local Lossless Loader */}
            <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onPrevTrack}
                  aria-label="Previous soundscape"
                  className="flex h-9 w-9 items-center justify-center rounded-[9px] border border-[rgba(15,23,42,0.09)] dark:border-[rgba(255,255,255,0.09)] bg-white dark:bg-[#171921] text-[#111318] dark:text-[#F4F4F6] hover:bg-black/5 dark:hover:bg-white/10 transition-colors ease-macos cursor-pointer"
                >
                  <SkipBack className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={onToggleMusicPlay}
                  aria-label={isMusicPlaying ? 'Pause music player' : 'Play ambient soundscape'}
                  className="flex h-9 items-center gap-2 rounded-[9px] bg-accent px-4 text-[13px] font-medium whitespace-nowrap transition-colors ease-macos cursor-pointer focus-visible:outline-none focus-visible:ring-2 ring-accent"
                >
                  {isMusicPlaying ? (
                    <>
                      <Pause className="h-3.5 w-3.5" />
                      <span>Pause</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5 fill-current" />
                      <span>Play Preview</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={onNextTrack}
                  aria-label="Next soundscape"
                  className="flex h-9 w-9 items-center justify-center rounded-[9px] border border-[rgba(15,23,42,0.09)] dark:border-[rgba(255,255,255,0.09)] bg-white dark:bg-[#171921] text-[#111318] dark:text-[#F4F4F6] hover:bg-black/5 dark:hover:bg-white/10 transition-colors ease-macos cursor-pointer"
                >
                  <SkipForward className="h-4 w-4" />
                </button>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <Volume2 className="h-3.5 w-3.5 text-[#525866] dark:text-[#A1A1AA]" />
                  <input
                    type="range"
                    aria-label="Ambient synth volume"
                    min={0}
                    max={1}
                    step={0.05}
                    value={volume}
                    onChange={(e) => onChangeVolume(Number(e.target.value))}
                    className="w-20 h-1.5 accent-[var(--accent-solid)] cursor-pointer"
                  />
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".mp3,.flac,.m4a,.wav,audio/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex h-8 items-center gap-1.5 rounded-[8px] border border-[rgba(15,23,42,0.1)] dark:border-[rgba(255,255,255,0.1)] bg-white dark:bg-[#171921] px-2.5 text-[12px] font-medium text-[#111318] dark:text-[#F4F4F6] hover:bg-black/5 dark:hover:bg-white/10 transition-colors ease-macos whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Upload className="h-3.5 w-3.5" />
                  <span>Load Audio File</span>
                </button>
              </div>
            </div>

            {/* 4 Built-in Ambient Soundscape Selector */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-[rgba(15,23,42,0.08)] dark:border-[rgba(255,255,255,0.08)]">
              {AMBIENT_TRACKS.map((track) => {
                const selected = !localAudioFileName && currentTrack.id === track.id;
                return (
                  <button
                    key={track.id}
                    type="button"
                    onClick={() => onSelectTrack(track.id)}
                    className={`flex items-center gap-2 rounded-[9px] border p-2 text-left transition-all ease-macos cursor-pointer ${
                      selected
                        ? 'border-[rgba(15,23,42,0.2)] dark:border-[rgba(255,255,255,0.22)] bg-white dark:bg-[#1A1D26]'
                        : 'border-transparent hover:bg-black/4 dark:hover:bg-white/5'
                    }`}
                  >
                    <img
                      src={track.coverPath}
                      alt={track.title}
                      width={32}
                      height={32}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="h-8 w-8 rounded-[6px] object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="text-[12px] font-medium text-[#111318] dark:text-[#F4F4F6] truncate">
                        {track.title}
                      </div>
                      <div className="font-mono text-[10.5px] tabular-nums text-[#525866] dark:text-[#A1A1AA]">
                        {formatDuration(track.durationSec)}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2 text-[11.5px] text-[#525866] dark:text-[#A1A1AA]">
              <FileAudio className="h-3.5 w-3.5 shrink-0" />
              <span>Native AVFoundation formats: .mp3 · .flac · .m4a · .wav</span>
            </div>
          </div>
        </div>
      </article>

      {/* Asymmetric Grid Row 2: Isolated Spaces & Privacy (col-span-7) + Smart Tab Hibernation (col-span-5) */}
      <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Feature 4: Isolated Spaces & Privacy */}
        <article className="lg:col-span-7 rounded-[12px] border border-[rgba(15,23,42,0.09)] dark:border-[rgba(255,255,255,0.09)] bg-white dark:bg-[#141519] p-6 sm:p-7 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-[18px] font-semibold tracking-[-0.02em] text-[#111318] dark:text-[#F4F4F6]">
                Isolated Spaces &amp; Native Privacy Shield
              </h3>
              <kbd className="font-mono text-[12px] text-[#525866] dark:text-[#A1A1AA]">⇧⌘N</kbd>
            </div>
            <p className="text-[14.5px] leading-relaxed text-[#525866] dark:text-[#A1A1AA]">
              Each Space runs inside its own persistent <code className="font-mono text-[12.5px] text-[#111318] dark:text-[#F4F4F6]">WKWebsiteDataStore</code> container so cookies never cross between Engineering, Design, and Reading. Ads and trackers are blocked in native C++ bytecode (<code className="font-mono text-[12.5px]">WKContentRuleList</code>) with EasyList and EasyPrivacy—plus lightweight userscripts and zero-trace Private Tabs.
            </p>
          </div>

          <div className="space-y-4">
            {/* Space container switcher */}
            <div className="flex flex-wrap items-center gap-1.5">
              {BROWSER_SPACES.map((space) => {
                const isSelected = space.id === session.activeSpaceId;
                return (
                  <button
                    key={space.id}
                    type="button"
                    onClick={() => onSelectSpace(space.id)}
                    className={`rounded-[8px] px-3 py-1.5 text-[12.5px] font-medium transition-colors ease-macos cursor-pointer ${
                      isSelected
                        ? 'bg-accent'
                        : 'border border-[rgba(15,23,42,0.09)] dark:border-[rgba(255,255,255,0.09)] text-[#525866] dark:text-[#A1A1AA] hover:text-[#111318] dark:hover:text-[#F4F4F6]'
                    }`}
                  >
                    {space.name}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={onNewPrivateTab}
                className="ml-auto inline-flex items-center gap-1.5 rounded-[8px] border border-[rgba(15,23,42,0.1)] dark:border-[rgba(255,255,255,0.1)] px-3 py-1.5 text-[12px] font-medium text-[#111318] dark:text-[#F4F4F6] hover:bg-black/5 dark:hover:bg-white/10 transition-colors ease-macos cursor-pointer"
              >
                <EyeOff className="h-3.5 w-3.5" />
                <span>Open Private Tab</span>
              </button>
            </div>

            <div className="rounded-[10px] border border-[rgba(15,23,42,0.08)] dark:border-[rgba(255,255,255,0.08)] bg-[#F7F8FA] dark:bg-[#0E1015] p-3.5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[12px]">
                <span className="font-mono text-[#111318] dark:text-[#F4F4F6]">
                  {activeSpace.cookieStoreLabel}
                </span>
                <span className="text-[#525866] dark:text-[#A1A1AA]">
                  {activeSpace.userscriptsCount} lightweight userscripts
                </span>
              </div>
              <p className="text-[12.5px] text-[#525866] dark:text-[#A1A1AA]">
                {activeSpace.description}
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-[rgba(15,23,42,0.08)] dark:border-[rgba(255,255,255,0.08)] text-[12px]">
                <button
                  type="button"
                  onClick={onToggleShield}
                  aria-pressed={session.shieldEnabled}
                  className="inline-flex items-center gap-2 font-medium text-[#111318] dark:text-[#F4F4F6] cursor-pointer"
                >
                  <Shield className={`h-3.5 w-3.5 ${session.shieldEnabled ? 'text-accent' : 'opacity-45'}`} />
                  <span>
                    Ad &amp; Tracker Shield: {session.shieldEnabled ? 'Active (EasyList C++)' : 'Paused'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={onToggleUserscripts}
                  aria-pressed={session.userscriptsEnabled}
                  className="font-medium text-[#525866] dark:text-[#A1A1AA] hover:text-[#111318] dark:hover:text-[#F4F4F6] cursor-pointer"
                >
                  Userscripts: {session.userscriptsEnabled ? 'Enabled' : 'Disabled'}
                </button>
              </div>
            </div>
          </div>
        </article>

        {/* Feature 5: Smart Tab Hibernation */}
        <article className="lg:col-span-5 rounded-[12px] border border-[rgba(15,23,42,0.09)] dark:border-[rgba(255,255,255,0.09)] bg-white dark:bg-[#141519] p-6 sm:p-7 flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-[18px] font-semibold tracking-[-0.02em] text-[#111318] dark:text-[#F4F4F6]">
                Smart Tab Hibernation
              </h3>
              <span className="font-mono text-[12px] tabular-nums text-accent">
                {memory.savedByHibernationMb} MB saved
              </span>
            </div>
            <p className="text-[14px] leading-relaxed text-[#525866] dark:text-[#A1A1AA]">
              Automatically suspends idle background tabs after 15 minutes, reclaiming WebContent RAM while preserving scroll state for instant wake on a fanless MacBook Air.
            </p>
          </div>

          <div className="space-y-2">
            {hibernatableTabs.map((tab) => {
              const sleeping = Boolean(tab.isHibernated);
              return (
                <div
                  key={tab.id}
                  className="flex items-center justify-between gap-2 rounded-[9px] border border-[rgba(15,23,42,0.08)] dark:border-[rgba(255,255,255,0.08)] bg-[#F7F8FA] dark:bg-[#0E1015] px-3 py-2 text-[12px]"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <Moon className={`h-3.5 w-3.5 shrink-0 ${sleeping ? 'text-accent' : 'opacity-35'}`} />
                    <span className="truncate text-[#111318] dark:text-[#F4F4F6]">
                      {tab.shortTitle}
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5 shrink-0">
                    <span className="font-mono text-[11px] tabular-nums text-[#525866] dark:text-[#A1A1AA]">
                      {sleeping ? '4 MB' : `${tab.ramMb} MB`}
                    </span>
                    <button
                      type="button"
                      onClick={() => onToggleHibernateTab(tab.id)}
                      className="rounded-[6px] border border-[rgba(15,23,42,0.1)] dark:border-[rgba(255,255,255,0.1)] bg-white dark:bg-[#191B23] px-2 py-0.5 text-[11px] font-medium text-[#111318] dark:text-[#F4F4F6] hover:bg-black/5 dark:hover:bg-white/10 transition-colors ease-macos cursor-pointer"
                    >
                      {sleeping ? 'Wake' : 'Hibernate'}
                    </button>
                  </div>
                </div>
              );
            })}
            <div className="pt-1 flex items-center justify-between text-[11.5px] font-mono tabular-nums text-[#525866] dark:text-[#A1A1AA]">
              <span>Active total: {memory.totalMb} MB</span>
              <span>{memory.hibernatedCount} suspended</span>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
};
