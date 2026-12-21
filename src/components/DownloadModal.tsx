import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  Copy,
  Download,
  ExternalLink,
  Folder,
  Laptop,
  ShieldCheck,
  Smartphone,
  Terminal,
  X,
} from 'lucide-react';
import type { IconStyleId } from '../utils/browserEngine';
import { PLATFORM_INFO, type DownloadPlatformId } from '../utils/osDetect';
import type { ReleaseManifest } from '../utils/releases';
import { BrandMark } from './BrandMark';

interface DownloadModalProps {
  isOpen: boolean;
  onClose: () => void;
  iconStyle: IconStyleId;
  release: ReleaseManifest;
  selectedPlatform: DownloadPlatformId;
  onSelectPlatform: (platform: DownloadPlatformId) => void;
}

const PLATFORMS: DownloadPlatformId[] = ['macos', 'ios', 'android'];

export const DownloadModal: React.FC<DownloadModalProps> = ({
  isOpen,
  onClose,
  iconStyle,
  release,
  selectedPlatform,
  onSelectPlatform,
}) => {
  const [copiedHash, setCopiedHash] = useState(false);
  const [downloadStarted, setDownloadStarted] = useState(false);

  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  const artifact = release.artifacts[selectedPlatform];
  const platformInfo = PLATFORM_INFO[selectedPlatform];
  const isDirectReleaseWired = Boolean(artifact.downloadUrl);

  // Reset transient feedback when platform changes or modal re-opens
  useEffect(() => {
    setCopiedHash(false);
    setDownloadStarted(false);
  }, [selectedPlatform, isOpen]);

  // Cleanup any active copy feedback timeout on unmount
  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  // Focus management + background scroll lock: save trigger, trap Tab inside dialog, restore focus on close
  useEffect(() => {
    if (!isOpen) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }

      if (e.key === 'Tab' && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey) {
          if (document.activeElement === first || !dialogRef.current.contains(document.activeElement)) {
            e.preventDefault();
            last.focus();
          }
        } else if (document.activeElement === last || !dialogRef.current.contains(document.activeElement)) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      if (previousFocusRef.current && typeof previousFocusRef.current.focus === 'function') {
        previousFocusRef.current.focus();
      }
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleCopyHash = async () => {
    try {
      await navigator.clipboard.writeText(artifact.sha256);
    } catch {
      // Ignore clipboard failures in restricted contexts
    }
    setCopiedHash(true);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedHash(false);
      copyTimerRef.current = null;
    }, 1800);
  };

  const handleJumpToBuildFromSource = () => {
    onClose();
    requestAnimationFrame(() => {
      document.getElementById('open-source')?.scrollIntoView({ behavior: 'smooth' });
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="download-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 dark:bg-black/70 backdrop-blur-sm p-3 sm:p-4 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        className="flex max-h-[calc(100dvh-1.5rem)] sm:max-h-[90dvh] w-full max-w-[540px] flex-col overflow-hidden rounded-[14px] border border-[rgba(15,23,42,0.14)] dark:border-[rgba(255,255,255,0.14)] bg-white/95 dark:bg-[#141519]/95 backdrop-blur-2xl shadow-[0_32px_90px_-20px_rgba(0,0,0,0.65)]"
      >
        {/* Sticky macOS Sheet Header */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[rgba(15,23,42,0.08)] dark:border-[rgba(255,255,255,0.08)] px-4 sm:px-5 py-3.5 sm:py-4">
          <div className="flex items-center gap-3 min-w-0">
            <BrandMark styleId={iconStyle} size={32} />
            <div className="min-w-0">
              <h3
                id="download-modal-title"
                className="text-[15px] sm:text-[15.5px] font-semibold tracking-[-0.015em] text-[#111318] dark:text-[#F4F4F6] truncate"
              >
                {artifact.fileName}
              </h3>
              <p className="text-[12px] text-[#4B5260] dark:text-[#A4A8B2] truncate tabular-nums">
                v{release.version} · {artifact.architecture} · {artifact.sizeLabel}
              </p>
            </div>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close download modal"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] text-[#4B5260] dark:text-[#A4A8B2] hover:bg-black/5 dark:hover:bg-white/10 hover:text-[#111318] dark:hover:text-[#F4F4F6] transition-colors ease-macos cursor-pointer focus-visible:outline-none focus-visible:ring-2 ring-accent"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 sm:space-y-5">
          {/* Multi-OS Segmented Platform Switcher */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div
              role="tablist"
              aria-label="Choose download platform"
              className="grid grid-cols-3 sm:inline-flex items-center gap-1 rounded-[9px] border border-[rgba(15,23,42,0.09)] dark:border-[rgba(255,255,255,0.09)] bg-[#F7F8FA] dark:bg-[#0E1015] p-1 w-full sm:w-auto"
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
                    className={`inline-flex items-center justify-center gap-1.5 rounded-[6px] px-3 py-1.5 text-[12px] font-medium whitespace-nowrap transition-colors ease-macos cursor-pointer focus-visible:outline-none focus-visible:ring-2 ring-accent ${
                      active
                        ? 'bg-white dark:bg-[#1D202A] text-[#111318] dark:text-[#F4F4F6] shadow-2xs'
                        : 'text-[#525866] dark:text-[#A1A1AA] hover:text-[#111318] dark:hover:text-[#F4F4F6]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span>{PLATFORM_INFO[pid].shortName}</span>
                  </button>
                );
              })}
            </div>

            <span className="font-mono text-[11.5px] tabular-nums text-[#525866] dark:text-[#A1A1AA]">
              {artifact.minOs} · MIT License
            </span>
          </div>

          {/* Primary Release Action Box */}
          <div className="rounded-[11px] border border-[rgba(15,23,42,0.09)] dark:border-[rgba(255,255,255,0.09)] bg-[#F7F8FA] dark:bg-[#0E1015] p-4 space-y-3">
            <div className="flex items-center justify-between gap-2 text-[12.5px]">
              <span className="font-medium text-[#111318] dark:text-[#F4F4F6]">
                {platformInfo.fullName}
              </span>
              <span className="font-mono text-[11.5px] tabular-nums text-[#525866] dark:text-[#A1A1AA]">
                {isDirectReleaseWired ? 'Direct GitHub Release' : 'GitHub Releases Channel'}
              </span>
            </div>

            {isDirectReleaseWired && artifact.downloadUrl ? (
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                <a
                  href={artifact.downloadUrl}
                  download={artifact.fileName}
                  onClick={() => setDownloadStarted(true)}
                  className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-[9px] bg-accent px-4 text-[13px] font-medium whitespace-nowrap transition-colors ease-macos focus-visible:outline-none focus-visible:ring-2 ring-accent"
                >
                  {downloadStarted ? (
                    <>
                      <Check className="h-4 w-4" />
                      <span>Download started ({artifact.sizeLabel})</span>
                    </>
                  ) : (
                    <>
                      <Download className="h-4 w-4" />
                      <span>Download {artifact.fileName}</span>
                    </>
                  )}
                </a>
                <a
                  href={release.releasePageUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-[9px] border border-[rgba(15,23,42,0.1)] dark:border-[rgba(255,255,255,0.1)] bg-white dark:bg-[#171921] px-3.5 text-[12.5px] font-medium text-[#111318] dark:text-[#F4F4F6] hover:bg-black/5 dark:hover:bg-white/10 transition-colors ease-macos whitespace-nowrap"
                >
                  <span>Release Notes</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-[12.5px] leading-relaxed text-[#525866] dark:text-[#A1A1AA]">
                  Official <strong className="text-[#111318] dark:text-[#F4F4F6]">{platformInfo.shortName}</strong> packages (<code className="font-mono text-[11.5px] text-[#111318] dark:text-[#F4F4F6]">{artifact.fileName}</code>) are distributed free via GitHub Releases with transparent provenance and verifiable SHA-256 checksums.
                </p>
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                  <a
                    href={release.releasePageUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-[9px] bg-accent px-4 text-[13px] font-medium whitespace-nowrap transition-colors ease-macos focus-visible:outline-none focus-visible:ring-2 ring-accent"
                  >
                    <Download className="h-4 w-4" />
                    <span>Open GitHub Releases</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                  <button
                    type="button"
                    onClick={handleJumpToBuildFromSource}
                    className="inline-flex h-10 items-center justify-center gap-1.5 rounded-[9px] border border-[rgba(15,23,42,0.1)] dark:border-[rgba(255,255,255,0.1)] bg-white dark:bg-[#171921] px-3.5 text-[12.5px] font-medium text-[#111318] dark:text-[#F4F4F6] hover:bg-black/5 dark:hover:bg-white/10 transition-colors ease-macos whitespace-nowrap cursor-pointer"
                  >
                    <Terminal className="h-3.5 w-3.5" />
                    <span>Build from Source</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Platform-Specific Install Visual / Steps */}
          {selectedPlatform === 'macos' ? (
            <div className="rounded-[11px] border border-[rgba(15,23,42,0.08)] dark:border-[rgba(255,255,255,0.08)] bg-[#F7F8FA] dark:bg-[#0D0F14] p-3.5 sm:p-4 space-y-4">
              <div className="flex items-center justify-center gap-3 min-[380px]:gap-6 sm:gap-8 py-1">
                <div className="flex flex-col items-center gap-2 text-center">
                  <BrandMark styleId={iconStyle} size={46} />
                  <span className="text-[11.5px] sm:text-[12px] font-medium text-[#111318] dark:text-[#F4F4F6]">
                    Prism Slash.app
                  </span>
                </div>

                <div className="flex flex-col items-center gap-1 text-[#4B5260] dark:text-[#A4A8B2] shrink-0">
                  <ArrowRight className="h-4 w-4 sm:h-5 sm:w-5" />
                  <span className="text-[10.5px] sm:text-[11px] whitespace-nowrap">Drag to install</span>
                </div>

                <div className="flex flex-col items-center gap-2 text-center">
                  <div className="flex h-[46px] w-[46px] items-center justify-center rounded-[12px] border border-[rgba(15,23,42,0.12)] dark:border-[rgba(255,255,255,0.14)] bg-white dark:bg-[#191C24] text-[#4B5260] dark:text-[#A4A8B2]">
                    <Folder className="h-5 w-5" />
                  </div>
                  <span className="text-[11.5px] sm:text-[12px] font-medium text-[#111318] dark:text-[#F4F4F6]">
                    Applications
                  </span>
                </div>
              </div>

              <div className="pt-3 border-t border-[rgba(15,23,42,0.07)] dark:border-[rgba(255,255,255,0.07)] text-[12px] leading-relaxed text-[#4B5260] dark:text-[#A4A8B2] space-y-1">
                <div className="flex items-center gap-1.5 font-medium text-[#111318] dark:text-[#F4F4F6]">
                  <ShieldCheck className="h-3.5 w-3.5 text-accent shrink-0" />
                  <span>Open-Source Gatekeeper &amp; Ad-Hoc Build Note</span>
                </div>
                <p className="break-words">
                  If macOS Gatekeeper prompts on an unsigned community build, run{' '}
                  <code className="font-mono text-[11px] text-[#111318] dark:text-[#F4F4F6] break-all">
                    xattr -cr /Applications/Prism\ Slash.app
                  </code>{' '}
                  or compile locally in Xcode 16.
                </p>
              </div>
            </div>
          ) : (
            <div className="rounded-[11px] border border-[rgba(15,23,42,0.08)] dark:border-[rgba(255,255,255,0.08)] bg-[#F7F8FA] dark:bg-[#0D0F14] p-3.5 sm:p-4 space-y-2.5">
              <div className="flex items-center gap-1.5 text-[12.5px] font-medium text-[#111318] dark:text-[#F4F4F6]">
                <ShieldCheck className="h-3.5 w-3.5 text-accent shrink-0" />
                <span>{platformInfo.shortName} Installation Steps</span>
              </div>
              <ol className="list-decimal list-inside space-y-1.5 text-[12.5px] leading-relaxed text-[#4B5260] dark:text-[#A4A8B2]">
                {artifact.installSteps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            </div>
          )}

          {/* SHA-256 Verification Hash */}
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[12px]">
              <span className="font-medium text-[#4B5260] dark:text-[#A4A8B2]">
                SHA-256 Verification Checksum
              </span>
              <button
                type="button"
                onClick={handleCopyHash}
                className="inline-flex min-h-[28px] items-center gap-1 font-medium text-accent hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 ring-accent rounded"
              >
                {copiedHash ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    <span>Copied SHA-256</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy hash</span>
                  </>
                )}
              </button>
            </div>
            <div className="rounded-[8px] border border-[rgba(15,23,42,0.08)] dark:border-[rgba(255,255,255,0.08)] bg-[#F7F8FA] dark:bg-[#0B0C10] px-3 py-2 font-mono text-[11px] text-[#111318] dark:text-[#D4D6DC] break-all select-all">
              {artifact.sha256}
            </div>
            <p className="font-mono text-[11px] text-[#4B5260] dark:text-[#A4A8B2] break-words">
              Verify locally: <span className="text-[#111318] dark:text-[#D4D6DC] break-all">{artifact.verifyCommand}</span>
            </p>
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-between gap-3 pt-2 border-t border-[rgba(15,23,42,0.07)] dark:border-[rgba(255,255,255,0.07)]">
            <span className="text-[11.5px] text-[#4B5260] dark:text-[#A4A8B2]">
              Zero telemetry · Zero accounts
            </span>
            <button
              type="button"
              onClick={onClose}
              className="min-h-[36px] rounded-[8px] border border-[rgba(15,23,42,0.12)] dark:border-[rgba(255,255,255,0.12)] bg-white dark:bg-[#191B23] px-4 py-1.5 text-[13px] font-medium text-[#111318] dark:text-[#F4F4F6] hover:bg-black/5 dark:hover:bg-white/10 transition-colors ease-macos cursor-pointer focus-visible:outline-none focus-visible:ring-2 ring-accent"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
