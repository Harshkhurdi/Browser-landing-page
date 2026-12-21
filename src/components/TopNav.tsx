import React, { useEffect, useRef, useState } from 'react';
import { Github, Menu, Moon, Sun, X } from 'lucide-react';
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

const NAV_ITEMS = [
  { id: 'features', href: '#features', label: 'Features' },
  { id: 'music-player', href: '#music-player', label: 'Music Player' },
  { id: 'speed', href: '#speed', label: 'Speed' },
  { id: 'open-source', href: '#open-source', label: 'Open Source' },
] as const;

export const TopNav: React.FC<TopNavProps> = ({
  theme,
  onToggleTheme,
  iconStyle,
  downloadCtaLabel,
  sourceRepoUrl,
  onOpenDownload,
}) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeSectionId, setActiveSectionId] = useState<string | null>(null);
  const headerRef = useRef<HTMLElement | null>(null);
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);

  // Track which major section is currently in view for subtle active navigation indicator
  useEffect(() => {
    const sections = NAV_ITEMS.map((item) => document.getElementById(item.id)).filter(
      (el): el is HTMLElement => Boolean(el)
    );
    if (sections.length === 0) return;

    const updateActiveSection = () => {
      const scrollY = window.scrollY;
      if (scrollY < 260) {
        setActiveSectionId(null);
        return;
      }

      const offset = 120;
      let current: string | null = null;
      for (const section of sections) {
        const rect = section.getBoundingClientRect();
        if (rect.top <= offset) {
          current = section.id;
        }
      }
      setActiveSectionId(current);
    };

    updateActiveSection();
    window.addEventListener('scroll', updateActiveSection, { passive: true });
    return () => window.removeEventListener('scroll', updateActiveSection);
  }, []);

  // Close mobile menu on Escape, outside pointer click, or resize above compact breakpoint
  useEffect(() => {
    if (!isMobileMenuOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsMobileMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setIsMobileMenuOpen(false);
      }
    };

    const onResize = () => {
      if (window.innerWidth >= 860) {
        setIsMobileMenuOpen(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('resize', onResize);
    };
  }, [isMobileMenuOpen]);

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-40 border-b border-[rgba(15,23,42,0.09)] dark:border-[rgba(255,255,255,0.09)] bg-[#F7F8FA]/86 dark:bg-[#0B0C10]/86 backdrop-blur-xl"
    >
      <div className="mx-auto flex h-14 max-w-[1200px] items-center justify-between gap-2 sm:gap-4 px-3.5 sm:px-6 lg:gap-8">
        {/* Zone 1: Brand mark + wordmark */}
        <a
          href="#top"
          onClick={() => setIsMobileMenuOpen(false)}
          className="flex min-w-0 items-center gap-2 sm:gap-2.5 whitespace-nowrap shrink-0 text-[#111318] dark:text-[#F4F4F6] focus-visible:outline-none focus-visible:ring-2 ring-accent rounded-lg py-1"
        >
          <BrandMark styleId={iconStyle} size={26} />
          <span className="text-[14.5px] sm:text-[15px] font-semibold tracking-[-0.02em]">
            Prism Slash
          </span>
        </a>

        {/* Zone 2: Desktop single-line typography links (>= 860px prevents tablet crowding/overflow) */}
        <nav
          aria-label="Primary navigation"
          className="hidden min-[860px]:flex items-center gap-5 lg:gap-7 text-[13.5px] font-medium text-[#4B5260] dark:text-[#A4A8B2]"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeSectionId === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                aria-current={isActive ? 'location' : undefined}
                className={`relative whitespace-nowrap shrink-0 py-1.5 transition-colors ease-macos focus-visible:outline-none focus-visible:ring-2 ring-accent rounded-md ${
                  isActive
                    ? 'text-[#111318] dark:text-[#F4F4F6]'
                    : 'hover:text-[#111318] dark:hover:text-[#F4F4F6]'
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 -bottom-0.5 h-[1.5px] rounded-full transition-opacity ease-macos ${
                    isActive
                      ? 'bg-[#111318] dark:bg-[#F4F4F6] opacity-90'
                      : 'opacity-0'
                  }`}
                />
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Theme switch, GitHub, Download CTA, and compact mobile menu trigger */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="flex h-9 w-9 items-center justify-center rounded-[9px] border border-[rgba(15,23,42,0.1)] dark:border-[rgba(255,255,255,0.1)] bg-white/85 dark:bg-[#141519]/90 text-[#4B5260] dark:text-[#A4A8B2] hover:text-[#111318] dark:hover:text-[#F4F4F6] transition-colors ease-macos cursor-pointer focus-visible:outline-none focus-visible:ring-2 ring-accent"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <a
            href={sourceRepoUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="View Prism Slash source code on GitHub"
            className="hidden sm:flex h-9 items-center gap-1.5 rounded-[9px] border border-[rgba(15,23,42,0.1)] dark:border-[rgba(255,255,255,0.1)] bg-white/85 dark:bg-[#141519]/90 px-3 text-[12.5px] font-medium text-[#4B5260] dark:text-[#A4A8B2] hover:text-[#111318] dark:hover:text-[#F4F4F6] transition-colors ease-macos whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 ring-accent"
          >
            <Github className="h-3.5 w-3.5" />
            <span>GitHub</span>
          </a>

          <button
            type="button"
            onClick={() => {
              setIsMobileMenuOpen(false);
              onOpenDownload();
            }}
            aria-label={downloadCtaLabel}
            className="h-9 rounded-[9px] bg-accent px-2.5 min-[412px]:px-3.5 text-[12.5px] font-medium whitespace-nowrap shrink-0 transition-colors ease-macos cursor-pointer focus-visible:outline-none focus-visible:ring-2 ring-accent"
          >
            <span className="min-[412px]:hidden">Download</span>
            <span className="hidden min-[412px]:inline">{downloadCtaLabel}</span>
          </button>

          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-nav-menu"
            aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="flex min-[860px]:hidden h-9 w-9 items-center justify-center rounded-[9px] border border-[rgba(15,23,42,0.1)] dark:border-[rgba(255,255,255,0.1)] bg-white/85 dark:bg-[#141519]/90 text-[#111318] dark:text-[#F4F4F6] hover:bg-black/[0.04] dark:hover:bg-white/[0.06] transition-colors ease-macos cursor-pointer focus-visible:outline-none focus-visible:ring-2 ring-accent"
          >
            {isMobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Frosted macOS Mobile & Tablet Navigation Sheet (< 860px) */}
      {isMobileMenuOpen && (
        <div
          id="mobile-nav-menu"
          className="min-[860px]:hidden border-t border-[rgba(15,23,42,0.08)] dark:border-[rgba(255,255,255,0.08)] bg-[#F7F8FA]/95 dark:bg-[#0B0C10]/95 backdrop-blur-2xl"
        >
          <nav
            aria-label="Mobile navigation"
            className="mx-auto max-w-[1200px] px-3.5 sm:px-6 py-3 flex flex-col gap-1"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeSectionId === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  aria-current={isActive ? 'location' : undefined}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`flex min-h-[44px] items-center justify-between rounded-[10px] px-3 text-[14px] font-medium transition-colors ease-macos focus-visible:outline-none focus-visible:ring-2 ring-accent ${
                    isActive
                      ? 'bg-black/[0.06] dark:bg-white/[0.09] text-[#111318] dark:text-[#F4F4F6]'
                      : 'text-[#4B5260] dark:text-[#A4A8B2] hover:bg-black/[0.04] dark:hover:bg-white/[0.05] hover:text-[#111318] dark:hover:text-[#F4F4F6]'
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 rounded-full bg-[#111318] dark:bg-[#F4F4F6]"
                    />
                  )}
                </a>
              );
            })}

            <div className="sm:hidden mt-1 pt-2 border-t border-[rgba(15,23,42,0.07)] dark:border-[rgba(255,255,255,0.07)]">
              <a
                href={sourceRepoUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex min-h-[44px] items-center gap-2 rounded-[10px] px-3 text-[13.5px] font-medium text-[#4B5260] dark:text-[#A4A8B2] hover:bg-black/[0.04] dark:hover:bg-white/[0.05] hover:text-[#111318] dark:hover:text-[#F4F4F6] transition-colors ease-macos focus-visible:outline-none focus-visible:ring-2 ring-accent"
              >
                <Github className="h-4 w-4" />
                <span>View Source on GitHub</span>
              </a>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
};
