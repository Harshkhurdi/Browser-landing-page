import React, { useEffect, useState } from 'react';
import { ArrowRight, Check, Copy, Download, Folder, RotateCcw, ShieldCheck, X } from 'lucide-react';
import type { IconStyleId } from '../utils/browserEngine';
import { BrandMark } from './BrandMark';

interface DownloadModalProps {
  isOpen: boolean;
  onClose: () => void;
  iconStyle: IconStyleId;
}

const SHA256_HASH = 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855';

export const DownloadModal: React.FC<DownloadModalProps> = ({
  isOpen,
  onClose,
  iconStyle,
}) => {
  const [progress, setProgress] = useState(0);
  const [copiedHash, setCopiedHash] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setProgress(8);
    const timer = window.setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          window.clearInterval(timer);
          return 100;
        }
        return Math.min(100, prev + 16);
      });
    }, 170);

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('keydown', handleKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isComplete = progress >= 100;
  const downloadedMb = ((progress / 100) * 18.4).toFixed(1);

  const handleRestartDownload = () => {
    setProgress(10);
    const timer = window.setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          window.clearInterval(timer);
          return 100;
        }
        return Math.min(100, prev + 18);
      });
    }, 150);
  };

  const handleCopyHash = async () => {
    try {
      await navigator.clipboard.writeText(SHA256_HASH);
    } catch {
      // ignore
    }
    setCopiedHash(true);
    setTimeout(() => setCopiedHash(false), 1800);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Download SequoiaBrowser-arm64.dmg"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 dark:bg-black/70 backdrop-blur-sm p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-[520px] overflow-hidden rounded-[14px] border border-[rgba(15,23,42,0.14)] dark:border-[rgba(255,255,255,0.14)] bg-white/95 dark:bg-[#141519]/95 backdrop-blur-2xl shadow-[0_32px_90px_-20px_rgba(0,0,0,0.65)]">
        {/* macOS Sheet Header */}
        <div className="flex items-center justify-between border-b border-[rgba(15,23,42,0.08)] dark:border-[rgba(255,255,255,0.08)] px-5 py-4">
          <div className="flex items-center gap-3">
            <BrandMark styleId={iconStyle} size={32} />
            <div>
              <h3 className="text-[15.5px] font-semibold tracking-[-0.015em] text-[#111318] dark:text-[#F4F4F6]">
                SequoiaBrowser-arm64.dmg
              </h3>
              <p className="text-[12px] text-[#525866] dark:text-[#A1A1AA]">
                Apple Silicon M1–M4 · macOS 15 Sequoia+ · Free MIT Release
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close download modal"
            className="flex h-7 w-7 items-center justify-center rounded-[7px] text-[#525866] dark:text-[#A1A1AA] hover:bg-black/5 dark:hover:bg-white/10 transition-colors ease-macos cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {/* Simulated DMG Progress */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[12.5px]">
              <span className="font-medium text-[#111318] dark:text-[#F4F4F6] inline-flex items-center gap-1.5">
                {isComplete ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-accent" />
                    <span>Disk image ready (prototype simulation)</span>
                  </>
                ) : (
                  <>
                    <Download className="h-3.5 w-3.5 text-accent" />
                    <span>Downloading SequoiaBrowser-arm64.dmg...</span>
                  </>
                )}
              </span>
              <span className="font-mono text-[12px] tabular-nums text-[#525866] dark:text-[#A1A1AA]">
                {downloadedMb} / 18.4 MB
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-black/8 dark:bg-white/10">
              <div
                className="h-full rounded-full bg-accent transition-transform ease-macos origin-left"
                style={{ transform: `scaleX(${progress / 100})` }}
              />
            </div>
          </div>

          {/* Drag to Applications Visual Step */}
          <div className="rounded-[11px] border border-[rgba(15,23,42,0.08)] dark:border-[rgba(255,255,255,0.08)] bg-[#F7F8FA] dark:bg-[#0D0F14] p-5">
            <div className="flex items-center justify-center gap-6 sm:gap-8">
              <div className="flex flex-col items-center gap-2">
                <BrandMark styleId={iconStyle} size={52} />
                <span className="text-[12px] font-medium text-[#111318] dark:text-[#F4F4F6]">
                  Prism Slash.app
                </span>
              </div>

              <div className="flex flex-col items-center gap-1 text-[#525866] dark:text-[#A1A1AA]">
                <ArrowRight className="h-5 w-5" />
                <span className="text-[11px]">Drag to install</span>
              </div>

              <div className="flex flex-col items-center gap-2">
                <div className="flex h-[52px] w-[52px] items-center justify-center rounded-[13px] border border-[rgba(15,23,42,0.12)] dark:border-[rgba(255,255,255,0.14)] bg-white dark:bg-[#191C24] text-[#525866] dark:text-[#A1A1AA]">
                  <Folder className="h-6 w-6" />
                </div>
                <span className="text-[12px] font-medium text-[#111318] dark:text-[#F4F4F6]">
                  Applications
                </span>
              </div>
            </div>
          </div>

          {/* Ad-Hoc Local Build / GitHub Release Note */}
          <div className="rounded-[10px] border border-[rgba(15,23,42,0.08)] dark:border-[rgba(255,255,255,0.08)] bg-[#F7F8FA]/70 dark:bg-[#0E1015]/70 p-3.5 text-[12.5px] leading-relaxed text-[#525866] dark:text-[#A1A1AA] space-y-1.5">
            <div className="flex items-center gap-1.5 font-medium text-[#111318] dark:text-[#F4F4F6]">
              <ShieldCheck className="h-3.5 w-3.5 text-accent" />
              <span>Open-Source GitHub Release &amp; Ad-Hoc Local Build Note</span>
            </div>
            <p>
              Community DMG builds are published via GitHub Actions with transparent provenance. If macOS Gatekeeper prompts on an ad-hoc build, run{' '}
              <code className="font-mono text-[11.5px] text-[#111318] dark:text-[#F4F4F6]">
                xattr -cr /Applications/Prism\ Slash.app
              </code>{' '}
              or build directly in Xcode 16.
            </p>
          </div>

          {/* SHA-256 Verification Hash */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[12px]">
              <span className="font-medium text-[#525866] dark:text-[#A1A1AA]">
                SHA-256 Verification Checksum
              </span>
              <button
                type="button"
                onClick={handleCopyHash}
                className="inline-flex items-center gap-1 font-medium text-accent hover:underline cursor-pointer"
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
              {SHA256_HASH}
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={handleRestartDownload}
              className="inline-flex items-center gap-1.5 rounded-[8px] border border-[rgba(15,23,42,0.1)] dark:border-[rgba(255,255,255,0.1)] px-3 py-1.5 text-[12.5px] font-medium text-[#525866] dark:text-[#A1A1AA] hover:text-[#111318] dark:hover:text-[#F4F4F6] transition-colors ease-macos cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Re-run Download</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-[8px] bg-accent px-4 py-1.5 text-[13px] font-medium transition-colors ease-macos cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
