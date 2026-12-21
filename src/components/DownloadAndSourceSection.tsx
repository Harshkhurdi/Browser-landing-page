import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy, Download, Laptop, Smartphone, Terminal } from 'lucide-react';
import {
  ACCENT_PALETTES,
  ICON_STYLES,
  type AccentPaletteId,
  type IconStyleId,
} from '../utils/browserEngine';
import { PLATFORM_INFO, type DownloadPlatformId } from '../utils/osDetect';
import type { ReleaseManifest } from '../utils/releases';
import { BrandMark } from './BrandMark';

interface DownloadAndSourceSectionProps {
  theme: 'dark' | 'light';
  iconStyle: IconStyleId;
  accentPalette: AccentPaletteId;
  release: ReleaseManifest;
  selectedPlatform: DownloadPlatformId;
  onSelectPlatform: (platform: DownloadPlatformId) => void;
  onSelectIconStyle: (style: IconStyleId) => void;
  onSelectAccentPalette: (accent: AccentPaletteId) => void;
  onOpenDownload: () => void;
}

const PLATFORMS: DownloadPlatformId[] = ['macos', 'ios', 'android'];

const STACK_ITEMS = [
  { name: 'Swift 6', role: 'Strict concurrency, zero data races' },
  { name: 'SwiftUI + AppKit', role: 'Native vibrancy, NSWindow & WKWebView reparenting' },
  { name: 'Apple WebKit', role: 'System WKWebView & C++ WKContentRuleList shield' },
  { name: 'GRDB.swift v7 (MIT)', role: 'Local SQLite FTS5 sub-10ms search & persistence' },
  { name: 'XcodeGen', role: 'Clean, reproducible YAML project generation' },
  { name: 'EasyList + EasyPrivacy', role: 'Pre-compiled native ad & tracker rule lists' },
];

export const DownloadAndSourceSection: React.FC<DownloadAndSourceSectionProps> = ({
  theme,
  iconStyle,
  accentPalette,
  release,
  selectedPlatform,
  onSelectPlatform,
  onSelectIconStyle,
  onSelectAccentPalette,
  onOpenDownload,
}) => {
  const [sourceTab, setSourceTab] = useState<'build' | 'stack' | 'spec'>('build');
  const [copiedCmd, setCopiedCmd] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const artifact = release.artifacts[selectedPlatform];
  const buildCommands = `git clone ${release.sourceRepoUrl}.git
cd ${release.sourceRepoUrl.split('/').pop() || 'sequoia-browser'}
brew install xcodegen
xcodegen generate
xcodebuild -scheme SequoiaBrowser -configuration Release -arch arm64`;

  const handleCopyCommand = async () => {
    try {
      await navigator.clipboard.writeText(buildCommands);
    } catch {
      // Fallback for non-secure contexts
    }
    setCopiedCmd(true);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedCmd(false);
      copyTimerRef.current = null;
    }, 1800);
  };

  return (
    <section
      id="open-source"
      className="scroll-mt-16 border-t border-[rgba(15,23,42,0.08)] dark:border-[rgba(255,255,255,0.08)] py-14 sm:py-24"
    >
      <div className="mx-auto max-w-[1200px] px-3.5 sm:px-6 space-y-8 sm:space-y-12">
        {/* Primary Frosted Download & Build-from-Source Card */}
        <div className="rounded-[14px] border border-[rgba(15,23,42,0.09)] dark:border-[rgba(255,255,255,0.09)] bg-white dark:bg-[#141519] p-5 sm:p-8 lg:p-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 sm:gap-8 lg:gap-10 items-start">
            {/* Left: Multi-OS Direct Download */}
            <div className="lg:col-span-5 min-w-0 space-y-5">
              <div className="flex items-center gap-3.5">
                <BrandMark styleId={iconStyle} size={48} />
                <div className="min-w-0">
                  <h2 className="text-[22px] sm:text-[28px] font-semibold tracking-[-0.03em] leading-tight text-[#111318] dark:text-[#F4F4F6]">
                    Download Prism Slash
                  </h2>
                  <p className="mt-0.5 text-[12.5px] sm:text-[13px] text-[#4B5260] dark:text-[#A4A8B2] tabular-nums">
                    v{release.version} · {artifact.minOs} · {artifact.sizeLabel}
                  </p>
                </div>
              </div>

              {/* Clean Segmented Platform Selector */}
              <div
                role="tablist"
                aria-label="Select target operating system"
                className="grid grid-cols-3 gap-1 rounded-[9px] border border-[rgba(15,23,42,0.09)] dark:border-[rgba(255,255,255,0.09)] bg-[#F7F8FA] dark:bg-[#0E1015] p-1"
              >
                {PLATFORMS.map((pid) => {
                  const active = selectedPlatform === pid;
                  const Icon = pid === 'macos' ? Laptop : Smartphone;
                  return (
                    <button
                      key={pid}
                      role="tab"
                      type="button"
                      aria-selected={active}
                      onClick={() => onSelectPlatform(pid)}
                      className={`inline-flex min-h-[34px] items-center justify-center gap-1.5 rounded-[6px] px-2 sm:px-2.5 py-1.5 text-[12px] font-medium whitespace-nowrap transition-colors ease-macos cursor-pointer focus-visible:outline-none focus-visible:ring-2 ring-accent ${
                        active
                          ? 'bg-white dark:bg-[#1D202A] text-[#111318] dark:text-[#F4F4F6] shadow-2xs'
                          : 'text-[#4B5260] dark:text-[#A4A8B2] hover:text-[#111318] dark:hover:text-[#F4F4F6]'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5 shrink-0" />
                      <span>{PLATFORM_INFO[pid].shortName}</span>
                    </button>
                  );
                })}
              </div>

              <p className="text-[14px] sm:text-[14.5px] leading-relaxed text-[#4B5260] dark:text-[#A4A8B2]">
                100% free and MIT-licensed. Zero paid SDKs, zero analytics, zero login walls. Download the native {artifact.architecture} release or compile directly from source in under 30 seconds.
              </p>

              <div className="flex flex-col gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={onOpenDownload}
                  aria-label={`Download ${artifact.fileName}`}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[10px] bg-accent px-4 sm:px-5 text-[13.5px] sm:text-[14px] font-medium whitespace-nowrap transition-colors ease-macos cursor-pointer focus-visible:outline-none focus-visible:ring-2 ring-accent"
                >
                  <Download className="h-4 w-4 shrink-0" />
                  <span className="sm:hidden">Download for {PLATFORM_INFO[selectedPlatform].shortName}</span>
                  <span className="hidden sm:inline truncate">Download {artifact.fileName}</span>
                </button>
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11.5px] sm:text-[12px] font-mono text-[#4B5260] dark:text-[#A4A8B2] px-0.5">
                  <span className="sm:hidden truncate max-w-full">{artifact.fileName}</span>
                  <span className="hidden sm:inline">MIT License · Open Source</span>
                  <span className="tabular-nums">SHA-256 verified</span>
                </div>
              </div>
            </div>

            {/* Right: Build from Source & Transparent Stack Tabs */}
            <div id="architecture-spec" className="lg:col-span-7 min-w-0 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div
                  role="tablist"
                  aria-label="Open-source build details"
                  className="grid grid-cols-3 sm:inline-flex w-full sm:w-auto items-center gap-1 rounded-[9px] border border-[rgba(15,23,42,0.09)] dark:border-[rgba(255,255,255,0.09)] bg-[#F7F8FA] dark:bg-[#0E1015] p-1"
                >
                  {(
                    [
                      { id: 'build', label: 'Build from Source', shortLabel: 'Build' },
                      { id: 'stack', label: 'Open-Source Stack', shortLabel: 'Stack' },
                      { id: 'spec', label: 'Architecture Spec', shortLabel: 'Architecture' },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      role="tab"
                      type="button"
                      aria-selected={sourceTab === tab.id}
                      aria-label={tab.label}
                      onClick={() => setSourceTab(tab.id)}
                      className={`min-h-[34px] rounded-[6px] px-2 sm:px-3 py-1.5 text-[11.5px] sm:text-[12px] font-medium whitespace-nowrap text-center transition-colors ease-macos cursor-pointer focus-visible:outline-none focus-visible:ring-2 ring-accent ${
                        sourceTab === tab.id
                          ? 'bg-white dark:bg-[#1D202A] text-[#111318] dark:text-[#F4F4F6] shadow-2xs'
                          : 'text-[#4B5260] dark:text-[#A4A8B2] hover:text-[#111318] dark:hover:text-[#F4F4F6]'
                      }`}
                    >
                      <span className="sm:hidden">{tab.shortLabel}</span>
                      <span className="hidden sm:inline">{tab.label}</span>
                    </button>
                  ))}
                </div>

                {sourceTab === 'build' && (
                  <button
                    type="button"
                    onClick={handleCopyCommand}
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-[7px] border border-[rgba(15,23,42,0.1)] dark:border-[rgba(255,255,255,0.1)] px-2.5 py-1 text-[12px] font-medium text-[#4B5260] dark:text-[#A4A8B2] hover:text-[#111318] dark:hover:text-[#F4F4F6] transition-colors ease-macos cursor-pointer focus-visible:outline-none focus-visible:ring-2 ring-accent"
                  >
                    {copiedCmd ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-accent" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copy commands</span>
                      </>
                    )}
                  </button>
                )}
              </div>

              {sourceTab === 'build' && (
                <div className="rounded-[10px] border border-[rgba(15,23,42,0.09)] dark:border-[rgba(255,255,255,0.09)] bg-[#F7F8FA] dark:bg-[#0B0C10] p-3.5 sm:p-4 overflow-x-auto">
                  <div className="flex items-center gap-2 text-[11.5px] font-mono text-[#4B5260] dark:text-[#A4A8B2] mb-2.5">
                    <Terminal className="h-3.5 w-3.5 shrink-0" />
                    <span>macOS 15 Sequoia · Xcode 16+ · Swift 6</span>
                  </div>
                  <pre className="font-mono text-[12px] sm:text-[12.5px] leading-[1.7] text-[#111318] dark:text-[#E4E6EC] whitespace-pre">
                    <code>{buildCommands}</code>
                  </pre>
                </div>
              )}

              {sourceTab === 'stack' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {STACK_ITEMS.map((item) => (
                    <div
                      key={item.name}
                      className="rounded-[10px] border border-[rgba(15,23,42,0.08)] dark:border-[rgba(255,255,255,0.08)] bg-[#F7F8FA] dark:bg-[#0E1015] p-3.5"
                    >
                      <div className="font-mono text-[12.5px] font-semibold text-[#111318] dark:text-[#F4F4F6]">
                        {item.name}
                      </div>
                      <div className="mt-1 text-[12.5px] leading-snug text-[#4B5260] dark:text-[#A4A8B2]">
                        {item.role}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {sourceTab === 'spec' && (
                <div className="rounded-[10px] border border-[rgba(15,23,42,0.08)] dark:border-[rgba(255,255,255,0.08)] bg-[#F7F8FA] dark:bg-[#0E1015] p-4 space-y-3 text-[13px] leading-relaxed text-[#4B5260] dark:text-[#A4A8B2]">
                  <p>
                    <strong className="text-[#111318] dark:text-[#F4F4F6]">Tab Reparenting Engine:</strong>{' '}
                    A single persistent <code className="font-mono text-[12px]">WKWebViewHostController</code> retains live web views in memory while SwiftUI transitions the chrome between sidebar (216px), compact top (42px), and classic top (36px + 38px).
                  </p>
                  <p>
                    <strong className="text-[#111318] dark:text-[#F4F4F6]">Zero-Latency Search:</strong>{' '}
                    Local browsing history and bookmarks are tokenized into a WAL-mode SQLite FTS5 database via <code className="font-mono text-[12px]">GRDB.swift</code>, keeping 99th-percentile queries under 10 ms.
                  </p>
                  <p>
                    <strong className="text-[#111318] dark:text-[#F4F4F6]">Space Isolation &amp; Audio:</strong>{' '}
                    Every Space maps to a dedicated UUID-keyed <code className="font-mono text-[12px]">WKWebsiteDataStore</code>. The built-in player uses <code className="font-mono text-[12px]">AVAudioEngine</code> and hooks macOS hardware media keys via <code className="font-mono text-[12px]">MPRemoteCommandCenter</code>.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Community Icon Styles & Native Accent Palettes Studio Switcher */}
        <div
          id="studio"
          className="rounded-[14px] border border-[rgba(15,23,42,0.09)] dark:border-[rgba(255,255,255,0.09)] bg-white dark:bg-[#141519] p-5 sm:p-8"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 sm:gap-8 items-start">
            {/* 4 Open-Source Community Icon Styles */}
            <div className="lg:col-span-7 min-w-0 space-y-4">
              <div>
                <h3 className="text-[16px] font-semibold tracking-[-0.015em] text-[#111318] dark:text-[#F4F4F6]">
                  Community Icon Styles
                </h3>
                <p className="text-[13px] text-[#4B5260] dark:text-[#A4A8B2]">
                  Select an open-source macOS dock icon—updates the live app mark across this page.
                </p>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {ICON_STYLES.map((style) => {
                  const active = iconStyle === style.id;
                  return (
                    <button
                      key={style.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => onSelectIconStyle(style.id)}
                      className={`flex min-w-0 flex-col items-center gap-2.5 rounded-[10px] border p-3 sm:p-3.5 text-center transition-all ease-macos cursor-pointer focus-visible:outline-none focus-visible:ring-2 ring-accent ${
                        active
                          ? 'border-[rgba(15,23,42,0.24)] dark:border-[rgba(255,255,255,0.26)] bg-[#F7F8FA] dark:bg-[#1B1E27]'
                          : 'border-[rgba(15,23,42,0.08)] dark:border-[rgba(255,255,255,0.08)] hover:bg-black/[0.02] dark:hover:bg-white/[0.03]'
                      }`}
                    >
                      <BrandMark styleId={style.id} size={42} />
                      <div className="min-w-0">
                        <div className="text-[12.5px] font-semibold leading-snug text-[#111318] dark:text-[#F4F4F6]">
                          {style.name}
                        </div>
                        <div className="mt-0.5 text-[11px] leading-snug text-[#4B5260] dark:text-[#A4A8B2]">
                          {style.tagline}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 5 Native Accent Palettes */}
            <div className="lg:col-span-5 min-w-0 space-y-4">
              <div>
                <h3 className="text-[16px] font-semibold tracking-[-0.015em] text-[#111318] dark:text-[#F4F4F6]">
                  Native Accent Palettes
                </h3>
                <p className="text-[13px] text-[#4B5260] dark:text-[#A4A8B2]">
                  Calibrated for both Sequoia Dark and Light appearances.
                </p>
              </div>
              <div className="space-y-1.5">
                {ACCENT_PALETTES.map((palette) => {
                  const active = accentPalette === palette.id;
                  const swatchColor = theme === 'dark' ? palette.swatchDark : palette.swatchLight;
                  return (
                    <button
                      key={palette.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => onSelectAccentPalette(palette.id)}
                      className={`w-full min-h-[40px] flex items-center justify-between gap-3 rounded-[9px] border px-3.5 py-2 text-left transition-all ease-macos cursor-pointer focus-visible:outline-none focus-visible:ring-2 ring-accent ${
                        active
                          ? 'border-[rgba(15,23,42,0.22)] dark:border-[rgba(255,255,255,0.24)] bg-[#F7F8FA] dark:bg-[#1B1E27]'
                          : 'border-[rgba(15,23,42,0.07)] dark:border-[rgba(255,255,255,0.07)] hover:bg-black/[0.02] dark:hover:bg-white/[0.03]'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 text-[13px] font-medium text-[#111318] dark:text-[#F4F4F6]">
                        <span
                          className="h-3.5 w-3.5 rounded-full border border-black/15 dark:border-white/20 shrink-0"
                          style={{ backgroundColor: swatchColor }}
                        />
                        <span>{palette.name}</span>
                      </span>
                      {active && <Check className="h-3.5 w-3.5 text-accent shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
