import React, { useState } from 'react';
import { Moon, Sun, X } from 'lucide-react';
import type { IconStyleId } from '../utils/browserEngine';
import { BrandMark } from './BrandMark';

interface FooterProps {
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  iconStyle: IconStyleId;
  sourceRepoUrl: string;
  onOpenDownload: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  theme,
  onToggleTheme,
  iconStyle,
  sourceRepoUrl,
  onOpenDownload,
}) => {
  const [showLicense, setShowLicense] = useState(false);

  return (
    <footer className="border-t border-[rgba(15,23,42,0.09)] dark:border-[rgba(255,255,255,0.09)] py-12">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start sm:items-center gap-3">
            <BrandMark styleId={iconStyle} size={28} />
            <div className="space-y-0.5">
              <div className="text-[14px] font-semibold text-[#111318] dark:text-[#F4F4F6]">
                Prism Slash
              </div>
              <p className="text-[13px] text-[#525866] dark:text-[#A1A1AA]">
                Built natively for macOS Sequoia. 100% free, open source, and private by default.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px] font-medium text-[#525866] dark:text-[#A1A1AA]">
            <button
              type="button"
              onClick={onOpenDownload}
              className="hover:text-[#111318] dark:hover:text-[#F4F4F6] transition-colors ease-macos cursor-pointer"
            >
              Download
            </button>
            <a
              href={sourceRepoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#111318] dark:hover:text-[#F4F4F6] transition-colors ease-macos"
            >
              GitHub
            </a>
            <a
              href="#architecture-spec"
              className="hover:text-[#111318] dark:hover:text-[#F4F4F6] transition-colors ease-macos"
            >
              Architecture Spec
            </a>
            <button
              type="button"
              onClick={() => setShowLicense((prev) => !prev)}
              aria-expanded={showLicense}
              className="hover:text-[#111318] dark:hover:text-[#F4F4F6] transition-colors ease-macos cursor-pointer"
            >
              MIT License
            </button>
            <button
              type="button"
              onClick={onToggleTheme}
              className="inline-flex items-center gap-1.5 rounded-[8px] border border-[rgba(15,23,42,0.09)] dark:border-[rgba(255,255,255,0.09)] bg-white dark:bg-[#141519] px-2.5 py-1 text-[12px] text-[#111318] dark:text-[#F4F4F6] hover:bg-black/5 dark:hover:bg-white/10 transition-colors ease-macos cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
              <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
            </button>
          </div>
        </div>

        {showLicense && (
          <div className="rounded-[10px] border border-[rgba(15,23,42,0.09)] dark:border-[rgba(255,255,255,0.09)] bg-white dark:bg-[#141519] p-4 text-[12.5px] leading-relaxed text-[#525866] dark:text-[#A1A1AA]">
            <div className="flex items-center justify-between mb-2">
              <span className="font-mono text-[12px] font-semibold text-[#111318] dark:text-[#F4F4F6]">
                MIT License — Prism Slash Contributors
              </span>
              <button
                type="button"
                onClick={() => setShowLicense(false)}
                aria-label="Close MIT License text"
                className="flex h-6 w-6 items-center justify-center rounded hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <p>
              Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files, to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, subject to the standard MIT copyright notice.
            </p>
          </div>
        )}
      </div>
    </footer>
  );
};
