import React from 'react';
import { Github, Moon, Sun } from 'lucide-react';
import type { IconStyleId } from '../utils/browserEngine';
import { BrandMark } from './BrandMark';

interface TopNavProps {
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  iconStyle: IconStyleId;
  downloadCtaLabel: string;
  sourceRepoUrl: string;
  onOpenDownload: () => void;
}

export const TopNav: React.FC<TopNavProps> = ({
  theme,
  onToggleTheme,
  iconStyle,
  downloadCtaLabel,
  sourceRepoUrl,
  onOpenDownload,
}) => {
  return (
    <header className="sticky top-0 z-40 h-14 border-b border-[rgba(15,23,42,0.09)] dark:border-[rgba(255,255,255,0.09)] bg-[#F7F8FA]/82 dark:bg-[#0B0C10]/82 backdrop-blur-xl">
      <div className="mx-auto flex h-full max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-6 lg:gap-8">
        {/* Zone 1: Brand mark + wordmark */}
        <a
          href="#top"
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0 text-[#111318] dark:text-[#F4F4F6] focus-visible:outline-none focus-visible:ring-2 ring-accent rounded-lg py-1"
        >
          <BrandMark styleId={iconStyle} size={26} />
          <span className="text-[15px] font-semibold tracking-[-0.02em]">Prism Slash</span>
        </a>

        {/* Zone 2: Clean single-line typography links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-[13.5px] font-medium text-[#525866] dark:text-[#A1A1AA]"
        >
          <a
            href="#features"
            className="whitespace-nowrap shrink-0 py-1 hover:text-[#111318] dark:hover:text-[#F4F4F6] transition-colors ease-macos underline-offset-4 hover:underline decoration-black/25 dark:decoration-white/25"
          >
            Features
          </a>
          <a
            href="#music-player"
            className="whitespace-nowrap shrink-0 py-1 hover:text-[#111318] dark:hover:text-[#F4F4F6] transition-colors ease-macos underline-offset-4 hover:underline decoration-black/25 dark:decoration-white/25"
          >
            Music Player
          </a>
          <a
            href="#speed"
            className="whitespace-nowrap shrink-0 py-1 hover:text-[#111318] dark:hover:text-[#F4F4F6] transition-colors ease-macos underline-offset-4 hover:underline decoration-black/25 dark:decoration-white/25"
          >
            Speed
          </a>
          <a
            href="#open-source"
            className="whitespace-nowrap shrink-0 py-1 hover:text-[#111318] dark:hover:text-[#F4F4F6] transition-colors ease-macos underline-offset-4 hover:underline decoration-black/25 dark:decoration-white/25"
          >
            Open Source
          </a>
        </nav>

        {/* Zone 3: Theme switch, GitHub, and Download CTA */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="flex h-8 w-8 items-center justify-center rounded-[9px] border border-[rgba(15,23,42,0.09)] dark:border-[rgba(255,255,255,0.09)] bg-white/80 dark:bg-[#141519]/90 text-[#525866] dark:text-[#A1A1AA] hover:text-[#111318] dark:hover:text-[#F4F4F6] transition-colors ease-macos cursor-pointer focus-visible:outline-none focus-visible:ring-2 ring-accent"
          >
            {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          </button>

          <a
            href={sourceRepoUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="View Prism Slash source code on GitHub"
            className="hidden sm:flex h-8 items-center gap-1.5 rounded-[9px] border border-[rgba(15,23,42,0.09)] dark:border-[rgba(255,255,255,0.09)] bg-white/80 dark:bg-[#141519]/90 px-2.5 text-[12.5px] font-medium text-[#525866] dark:text-[#A1A1AA] hover:text-[#111318] dark:hover:text-[#F4F4F6] transition-colors ease-macos whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 ring-accent"
          >
            <Github className="h-3.5 w-3.5" />
            <span>GitHub</span>
          </a>

          <button
            type="button"
            onClick={onOpenDownload}
            className="h-8 rounded-[9px] bg-accent px-3.5 text-[12.5px] font-medium whitespace-nowrap shrink-0 transition-colors ease-macos cursor-pointer focus-visible:outline-none focus-visible:ring-2 ring-accent"
          >
            {downloadCtaLabel}
          </button>
        </div>
      </div>
    </header>
  );
};
