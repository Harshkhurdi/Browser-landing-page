import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Download, Github } from 'lucide-react';
import { CommandBarModal } from './components/CommandBarModal';
import { DownloadAndSourceSection } from './components/DownloadAndSourceSection';
import { DownloadModal } from './components/DownloadModal';
import { FeatureShowcase } from './components/FeatureShowcase';
import { Footer } from './components/Footer';
import { InteractiveBrowserPreview } from './components/InteractiveBrowserPreview';
import { PerformanceSection } from './components/PerformanceSection';
import { TopNav } from './components/TopNav';
import { ambientAudio } from './utils/ambientAudio';
import {
  ACCENT_PALETTES,
  AMBIENT_TRACKS,
  ICON_STYLES,
  createInitialSessionState,
  normalizeUrlInput,
  reparentTabsPreserveState,
  type AccentPaletteId,
  type BrowserSessionState,
  type CommandSearchResult,
  type IconStyleId,
  type SpaceId,
  type TabLayoutMode,
} from './utils/browserEngine';
import {
  detectCurrentBrowserPlatform,
  getDefaultDownloadPlatform,
  PLATFORM_INFO,
  type DownloadPlatformId,
} from './utils/osDetect';
import {
  DEFAULT_RELEASE,
  fetchLatestRelease,
  type ReleaseManifest,
} from './utils/releases';

export default function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    if (typeof window === 'undefined') return 'dark';
    try {
      const saved = window.localStorage.getItem('prism-theme');
      return saved === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });

  const [iconStyle, setIconStyle] = useState<IconStyleId>(() => {
    if (typeof window === 'undefined') return 'prism-slash';
    try {
      const saved = window.localStorage.getItem('prism-icon');
      return saved && ICON_STYLES.some((s) => s.id === saved)
        ? (saved as IconStyleId)
        : 'prism-slash';
    } catch {
      return 'prism-slash';
    }
  });

  const [accentPalette, setAccentPalette] = useState<AccentPaletteId>(() => {
    if (typeof window === 'undefined') return 'monochrome';
    try {
      const saved = window.localStorage.getItem('prism-accent');
      return saved && ACCENT_PALETTES.some((a) => a.id === saved)
        ? (saved as AccentPaletteId)
        : 'monochrome';
    } catch {
      return 'monochrome';
    }
  });

  const [session, setSession] = useState<BrowserSessionState>(() => createInitialSessionState());

  const [selectedPlatform, setSelectedPlatform] = useState<DownloadPlatformId>(() =>
    getDefaultDownloadPlatform(detectCurrentBrowserPlatform())
  );
  const [release, setRelease] = useState<ReleaseManifest>(DEFAULT_RELEASE);

  const [isCommandBarOpen, setIsCommandBarOpen] = useState(false);
  const [isDownloadModalOpen, setIsDownloadModalOpen] = useState(false);

  // Music player state (synced between sidebar mini player & full Music Player section)
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [trackProgressSec, setTrackProgressSec] = useState(42);
  const [volume, setVolume] = useState(0.45);
  const [localAudioFileName, setLocalAudioFileName] = useState<string | null>(null);
  const [localAudioDurationSec, setLocalAudioDurationSec] = useState<number | null>(null);
  const localAudioRef = useRef<HTMLAudioElement | null>(null);
  const localAudioUrlRef = useRef<string | null>(null);

  const currentTrack = AMBIENT_TRACKS[currentTrackIndex] || AMBIENT_TRACKS[0];
  const activePlatformInfo = PLATFORM_INFO[selectedPlatform];
  const activeArtifact = release.artifacts[selectedPlatform];

  // Hydrate latest public GitHub release in the background without blocking first paint
  useEffect(() => {
    let active = true;
    fetchLatestRelease().then((manifest) => {
      if (active) {
        setRelease(manifest);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  // Sync dark/light class and accent data attribute on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem('prism-theme', theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.dataset.accent = accentPalette;
    try {
      window.localStorage.setItem('prism-accent', accentPalette);
    } catch {
      // ignore storage errors
    }
  }, [accentPalette]);

  useEffect(() => {
    try {
      window.localStorage.setItem('prism-icon', iconStyle);
    } catch {
      // ignore storage errors
    }
  }, [iconStyle]);

  // Global macOS keyboard shortcuts: ⌘K (Command Bar), ⌘M (Music Player), ⌘, (Cycle tab layout)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCommandBarOpen((prev) => !prev);
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'm') {
        e.preventDefault();
        document.getElementById('music-player')?.scrollIntoView({ behavior: 'smooth' });
      } else if ((e.metaKey || e.ctrlKey) && e.key === ',') {
        e.preventDefault();
        setSession((prev) => {
          const next: TabLayoutMode =
            prev.layout === 'sidebar'
              ? 'compact-top'
              : prev.layout === 'compact-top'
                ? 'classic-top'
                : 'sidebar';
          return reparentTabsPreserveState(prev, next);
        });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Playback progress tick while playing
  useEffect(() => {
    if (!isMusicPlaying) return;
    const timer = window.setInterval(() => {
      if (localAudioRef.current && localAudioFileName) {
        setTrackProgressSec(Math.floor(localAudioRef.current.currentTime));
      } else {
        setTrackProgressSec((prev) => (prev + 1 >= currentTrack.durationSec ? 0 : prev + 1));
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isMusicPlaying, currentTrack.durationSec, localAudioFileName]);

  // Cleanup audio on unmount
  useEffect(() => {
    return () => {
      ambientAudio.stop();
      if (localAudioRef.current) {
        localAudioRef.current.pause();
      }
      if (localAudioUrlRef.current) {
        URL.revokeObjectURL(localAudioUrlRef.current);
      }
    };
  }, []);

  const handleToggleMusicPlay = useCallback(() => {
    if (localAudioFileName && localAudioRef.current) {
      if (isMusicPlaying) {
        localAudioRef.current.pause();
        setIsMusicPlaying(false);
      } else {
        localAudioRef.current.volume = volume;
        localAudioRef.current.play().catch(() => {});
        setIsMusicPlaying(true);
      }
      return;
    }

    if (isMusicPlaying) {
      ambientAudio.stop();
      setIsMusicPlaying(false);
    } else {
      ambientAudio.start(currentTrack, volume);
      setIsMusicPlaying(true);
    }
  }, [currentTrack, isMusicPlaying, localAudioFileName, volume]);

  const handleSelectTrack = useCallback(
    (trackId: string) => {
      const idx = AMBIENT_TRACKS.findIndex((t) => t.id === trackId);
      if (idx === -1) return;

      if (localAudioRef.current) {
        localAudioRef.current.pause();
      }
      setLocalAudioFileName(null);
      setLocalAudioDurationSec(null);
      setCurrentTrackIndex(idx);
      setTrackProgressSec(0);
      ambientAudio.start(AMBIENT_TRACKS[idx], volume);
      setIsMusicPlaying(true);
    },
    [volume]
  );

  const handlePrevTrack = useCallback(() => {
    const nextIdx = (currentTrackIndex - 1 + AMBIENT_TRACKS.length) % AMBIENT_TRACKS.length;
    handleSelectTrack(AMBIENT_TRACKS[nextIdx].id);
  }, [currentTrackIndex, handleSelectTrack]);

  const handleNextTrack = useCallback(() => {
    const nextIdx = (currentTrackIndex + 1) % AMBIENT_TRACKS.length;
    handleSelectTrack(AMBIENT_TRACKS[nextIdx].id);
  }, [currentTrackIndex, handleSelectTrack]);

  const handleChangeVolume = useCallback((nextVal: number) => {
    setVolume(nextVal);
    ambientAudio.setVolume(nextVal);
    if (localAudioRef.current) {
      localAudioRef.current.volume = nextVal;
    }
  }, []);

  const handleSeekProgress = useCallback(
    (sec: number) => {
      setTrackProgressSec(sec);
      if (localAudioRef.current && localAudioFileName) {
        localAudioRef.current.currentTime = sec;
      }
    },
    [localAudioFileName]
  );

  const handleLoadLocalAudio = useCallback(
    (file: File) => {
      ambientAudio.stop();
      if (localAudioRef.current) {
        localAudioRef.current.pause();
      }
      if (localAudioUrlRef.current) {
        URL.revokeObjectURL(localAudioUrlRef.current);
      }
      const objectUrl = URL.createObjectURL(file);
      localAudioUrlRef.current = objectUrl;
      const audio = new Audio(objectUrl);
      audio.volume = volume;
      audio.onloadedmetadata = () => {
        if (Number.isFinite(audio.duration) && audio.duration > 0) {
          setLocalAudioDurationSec(Math.round(audio.duration));
        }
      };
      audio.onended = () => setIsMusicPlaying(false);
      localAudioRef.current = audio;
      setLocalAudioFileName(file.name);
      setLocalAudioDurationSec(null);
      setTrackProgressSec(0);
      audio.play().catch(() => {});
      setIsMusicPlaying(true);
    },
    [volume]
  );

  const handleClearLocalAudio = useCallback(() => {
    if (localAudioRef.current) {
      localAudioRef.current.pause();
    }
    setLocalAudioFileName(null);
    setLocalAudioDurationSec(null);
    setIsMusicPlaying(false);
    setTrackProgressSec(0);
  }, []);

  // Browser Preview Handlers
  const handleChangeLayout = useCallback((layout: TabLayoutMode) => {
    setSession((prev) => reparentTabsPreserveState(prev, layout));
  }, []);

  const handleSelectSpace = useCallback((spaceId: SpaceId) => {
    setSession((prev) => {
      const firstInSpace = prev.tabs.find((t) => t.spaceId === spaceId);
      return {
        ...prev,
        activeSpaceId: spaceId,
        activeTabId: firstInSpace ? firstInSpace.id : prev.activeTabId,
      };
    });
  }, []);

  const handleSelectTab = useCallback((tabId: string) => {
    setSession((prev) => {
      const target = prev.tabs.find((t) => t.id === tabId);
      if (!target) return prev;
      return {
        ...prev,
        activeSpaceId: target.isPrivate ? prev.activeSpaceId : target.spaceId,
        activeTabId: tabId,
        tabs: prev.tabs.map((t) =>
          t.id === tabId ? { ...t, isHibernated: false, ramMb: Math.max(t.ramMb, 22) } : t
        ),
      };
    });
  }, []);

  const handleCloseTab = useCallback((tabId: string) => {
    setSession((prev) => {
      if (prev.tabs.length <= 1) return prev;
      const remaining = prev.tabs.filter((t) => t.id !== tabId);
      const nextActive =
        prev.activeTabId === tabId
          ? (remaining.find((t) => t.spaceId === prev.activeSpaceId) || remaining[0]).id
          : prev.activeTabId;
      return {
        ...prev,
        tabs: remaining,
        activeTabId: nextActive,
      };
    });
  }, []);

  const handleNewTab = useCallback((isPrivate = false) => {
    const newId = `tab-${Date.now()}`;
    setSession((prev) => ({
      ...prev,
      activeTabId: newId,
      tabs: [
        ...prev.tabs,
        isPrivate
          ? {
              id: newId,
              title: 'Private Tab — Zero Trace',
              shortTitle: 'Private Tab',
              url: 'prism://private',
              domain: 'prism://private',
              spaceId: prev.activeSpaceId,
              isPrivate: true,
              ramMb: 11,
              contentKind: 'private-tab',
            }
          : {
              id: newId,
              title: 'Start Page',
              shortTitle: 'New Tab',
              url: 'prism://start',
              domain: 'prism://start',
              spaceId: prev.activeSpaceId,
              ramMb: 12,
              contentKind: 'start-page',
            },
      ],
    }));
  }, []);

  const handleToggleMuteTab = useCallback((tabId: string) => {
    setSession((prev) => ({
      ...prev,
      tabs: prev.tabs.map((t) => (t.id === tabId ? { ...t, isMuted: !t.isMuted } : t)),
    }));
  }, []);

  const handleToggleHibernateTab = useCallback((tabId: string) => {
    setSession((prev) => ({
      ...prev,
      tabs: prev.tabs.map((t) =>
        t.id === tabId
          ? {
              ...t,
              isHibernated: !t.isHibernated,
              ramMb: !t.isHibernated ? 4 : 26,
            }
          : t
      ),
    }));
  }, []);

  const handleNavigateUrl = useCallback((rawInput: string) => {
    const normalized = normalizeUrlInput(rawInput);
    const newId = `tab-nav-${Date.now()}`;
    setSession((prev) => ({
      ...prev,
      activeTabId: newId,
      tabs: [
        ...prev.tabs,
        {
          id: newId,
          title: normalized.isUrl ? normalized.domain : `Search: ${rawInput}`,
          shortTitle: normalized.isUrl ? normalized.domain : rawInput.slice(0, 18),
          url: normalized.displayUrl,
          domain: normalized.domain,
          spaceId: prev.activeSpaceId,
          ramMb: 21,
          contentKind: normalized.displayUrl === 'prism://start' ? 'start-page' : 'custom-url',
        },
      ],
    }));
  }, []);

  const handleSelectCommandResult = useCallback(
    (result: CommandSearchResult) => {
      if (result.kind === 'tab' && result.tabId) {
        handleSelectTab(result.tabId);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      if (result.kind === 'action') {
        if (result.actionId === 'layout-compact-top') {
          handleChangeLayout('compact-top');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else if (result.actionId === 'layout-sidebar') {
          handleChangeLayout('sidebar');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else if (result.actionId === 'layout-classic-top') {
          handleChangeLayout('classic-top');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else if (result.actionId === 'open-music') {
          document.getElementById('music-player')?.scrollIntoView({ behavior: 'smooth' });
        } else if (result.actionId === 'new-private-tab') {
          handleNewTab(true);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else if (result.actionId === 'open-download') {
          setIsDownloadModalOpen(true);
        }
        return;
      }
      if (result.url) {
        handleNavigateUrl(result.url);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [handleChangeLayout, handleNavigateUrl, handleNewTab, handleSelectTab]
  );

  return (
    <div
      id="top"
      className="min-h-screen bg-[#F7F8FA] dark:bg-[#0B0C10] text-[#111318] dark:text-[#F4F4F6] transition-colors ease-macos"
    >
      <TopNav
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        iconStyle={iconStyle}
        downloadCtaLabel={activePlatformInfo.navCtaLabel}
        sourceRepoUrl={release.sourceRepoUrl}
        onOpenDownload={() => setIsDownloadModalOpen(true)}
      />

      <main>
        {/* Hero Section + Live Interactive Browser Preview */}
        <section className="mx-auto max-w-[1200px] px-3.5 sm:px-6 pt-7 sm:pt-11 lg:pt-12 pb-6 sm:pb-8">
          <div className="mx-auto max-w-3xl text-center space-y-3.5 sm:space-y-4">
            {/* Subtle monochrome eyebrow — zero loud pills */}
            <p className="text-[12px] sm:text-[13px] font-medium leading-relaxed text-[#4B5260] dark:text-[#A4A8B2] text-balance">
              Native macOS 15 Sequoia · SwiftUI + WebKit · 100% Free &amp; Open Source
            </p>

            {/* Bold Display Headline */}
            <h1 className="text-[clamp(1.875rem,5.2vw,3.375rem)] font-semibold tracking-[-0.035em] leading-[1.08] sm:leading-[1.06] text-[#111318] dark:text-[#F4F4F6] text-balance">
              A calm, instant browser built natively for Mac.
            </h1>

            {/* Concise Subheadline */}
            <p className="mx-auto max-w-2xl text-[14.5px] sm:text-[16.5px] leading-[1.58] text-[#4B5260] dark:text-[#A4A8B2] text-balance">
              Under 20 MB. Cold-launches in under 400 ms. Built in Swift 6 and Apple WebKit with zero Chromium bloat—designed to stay silent and cool on Apple Silicon.
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="pt-1.5 flex flex-col items-center gap-2.5 sm:gap-3">
              <div className="flex w-full min-[480px]:w-auto flex-col min-[480px]:flex-row items-stretch min-[480px]:items-center justify-center gap-2.5 sm:gap-3">
                <button
                  type="button"
                  onClick={() => setIsDownloadModalOpen(true)}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[10px] bg-accent px-5 text-[13.5px] sm:text-[14px] font-medium whitespace-nowrap transition-colors ease-macos cursor-pointer focus-visible:outline-none focus-visible:ring-2 ring-accent"
                >
                  <Download className="h-4 w-4 shrink-0" />
                  <span>{activePlatformInfo.primaryCtaLabel}</span>
                </button>
                <a
                  href={release.sourceRepoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[10px] border border-[rgba(15,23,42,0.12)] dark:border-[rgba(255,255,255,0.12)] bg-white dark:bg-[#141519] px-5 text-[13.5px] sm:text-[14px] font-medium text-[#111318] dark:text-[#F4F4F6] hover:bg-black/[0.03] dark:hover:bg-white/[0.06] whitespace-nowrap transition-colors ease-macos focus-visible:outline-none focus-visible:ring-2 ring-accent"
                >
                  <Github className="h-4 w-4 shrink-0" />
                  <span>View Source on GitHub</span>
                </a>
              </div>
              <p className="text-[12px] sm:text-[12.5px] leading-relaxed text-[#4B5260] dark:text-[#A4A8B2] tabular-nums text-balance">
                v{release.version} · {activeArtifact.sizeLabel} · {activePlatformInfo.requirementLine}
              </p>
            </div>
          </div>

          {/* Flagship Live Interactive macOS Browser Window */}
          <div className="mt-7 sm:mt-10">
            <InteractiveBrowserPreview
              theme={theme}
              iconStyle={iconStyle}
              session={session}
              onChangeLayout={handleChangeLayout}
              onSelectSpace={handleSelectSpace}
              onSelectTab={handleSelectTab}
              onCloseTab={handleCloseTab}
              onNewTab={handleNewTab}
              onToggleMuteTab={handleToggleMuteTab}
              onUpdateDraftNote={(note) =>
                setSession((prev) => ({ ...prev, draftNote: note }))
              }
              onNavigateUrl={handleNavigateUrl}
              onOpenCommandBar={() => setIsCommandBarOpen(true)}
              onJumpToMusicSection={() =>
                document.getElementById('music-player')?.scrollIntoView({ behavior: 'smooth' })
              }
              currentTrack={currentTrack}
              isMusicPlaying={isMusicPlaying}
              onToggleMusicPlay={handleToggleMusicPlay}
              onNextTrack={handleNextTrack}
            />
          </div>
        </section>

        {/* Core Feature Showcase */}
        <FeatureShowcase
          session={session}
          onChangeLayout={handleChangeLayout}
          onOpenCommandBar={() => setIsCommandBarOpen(true)}
          onSelectSpace={handleSelectSpace}
          onNewPrivateTab={() => {
            handleNewTab(true);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onToggleShield={() =>
            setSession((prev) => ({ ...prev, shieldEnabled: !prev.shieldEnabled }))
          }
          onToggleUserscripts={() =>
            setSession((prev) => ({
              ...prev,
              userscriptsEnabled: !prev.userscriptsEnabled,
            }))
          }
          onToggleHibernateTab={handleToggleHibernateTab}
          onToggleMuteTab={handleToggleMuteTab}
          currentTrack={currentTrack}
          isMusicPlaying={isMusicPlaying}
          trackProgressSec={trackProgressSec}
          trackDurationSec={localAudioFileName && localAudioDurationSec ? localAudioDurationSec : currentTrack.durationSec}
          volume={volume}
          localAudioFileName={localAudioFileName}
          onSelectTrack={handleSelectTrack}
          onToggleMusicPlay={handleToggleMusicPlay}
          onPrevTrack={handlePrevTrack}
          onNextTrack={handleNextTrack}
          onChangeVolume={handleChangeVolume}
          onSeekProgress={handleSeekProgress}
          onLoadLocalAudio={handleLoadLocalAudio}
          onClearLocalAudio={handleClearLocalAudio}
        />

        {/* Performance & Architecture Section */}
        <PerformanceSection />

        {/* Download, Open-Source Stack & Icon/Accent Studio */}
        <DownloadAndSourceSection
          theme={theme}
          iconStyle={iconStyle}
          accentPalette={accentPalette}
          release={release}
          selectedPlatform={selectedPlatform}
          onSelectPlatform={setSelectedPlatform}
          onSelectIconStyle={setIconStyle}
          onSelectAccentPalette={setAccentPalette}
          onOpenDownload={() => setIsDownloadModalOpen(true)}
        />
      </main>

      <Footer
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        iconStyle={iconStyle}
        sourceRepoUrl={release.sourceRepoUrl}
        onOpenDownload={() => setIsDownloadModalOpen(true)}
      />

      {/* Interactive Modals */}
      <CommandBarModal
        isOpen={isCommandBarOpen}
        onClose={() => setIsCommandBarOpen(false)}
        tabs={session.tabs}
        onSelectResult={handleSelectCommandResult}
      />

      <DownloadModal
        isOpen={isDownloadModalOpen}
        onClose={() => setIsDownloadModalOpen(false)}
        iconStyle={iconStyle}
        release={release}
        selectedPlatform={selectedPlatform}
        onSelectPlatform={setSelectedPlatform}
      />
    </div>
  );
}
