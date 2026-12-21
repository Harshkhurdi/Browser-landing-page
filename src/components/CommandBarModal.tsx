import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Clock,
  Command,
  CornerDownLeft,
  Globe,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import {
  MOCK_HISTORY_ENTRIES,
  searchCommandBar,
  type BrowserTab,
  type CommandSearchResult,
} from '../utils/browserEngine';

interface CommandBarModalProps {
  isOpen: boolean;
  onClose: () => void;
  tabs: BrowserTab[];
  onSelectResult: (result: CommandSearchResult) => void;
}

export const CommandBarModal: React.FC<CommandBarModalProps> = ({
  isOpen,
  onClose,
  tabs,
  onSelectResult,
}) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const dialogRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const searchResponse = useMemo(
    () => searchCommandBar(query, tabs, MOCK_HISTORY_ENTRIES),
    [query, tabs]
  );

  // Lock background page scroll and manage focus lifecycle
  useEffect(() => {
    if (!isOpen) return;
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    setQuery('');
    setSelectedIndex(0);
    requestAnimationFrame(() => {
      inputRef.current?.focus();
    });

    return () => {
      document.body.style.overflow = prevOverflow;
      if (previousFocusRef.current && typeof previousFocusRef.current.focus === 'function') {
        previousFocusRef.current.focus();
      }
    };
  }, [isOpen]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  // Keep keyboard-selected result smoothly in view inside the scrollable list
  useEffect(() => {
    if (!isOpen) return;
    const activeEl = optionRefs.current[selectedIndex];
    if (activeEl && typeof activeEl.scrollIntoView === 'function') {
      activeEl.scrollIntoView({ block: 'nearest' });
    }
  }, [isOpen, selectedIndex]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'Tab' && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input, [tabindex]:not([tabindex="-1"])'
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
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) =>
          searchResponse.results.length > 0 ? (prev + 1) % searchResponse.results.length : 0
        );
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) =>
          searchResponse.results.length > 0
            ? (prev - 1 + searchResponse.results.length) % searchResponse.results.length
            : 0
        );
      } else if (e.key === 'Enter') {
        const chosen = searchResponse.results[selectedIndex];
        if (chosen) {
          e.preventDefault();
          onSelectResult(chosen);
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, onSelectResult, searchResponse.results, selectedIndex]);

  if (!isOpen) return null;

  const selectedResult = searchResponse.results[selectedIndex];
  const activeDescendantId = selectedResult ? `command-option-${selectedResult.id}` : undefined;

  const renderIcon = (kind: CommandSearchResult['kind']) => {
    if (kind === 'tab') return <Globe className="h-4 w-4 text-accent shrink-0" />;
    if (kind === 'history') return <Clock className="h-4 w-4 text-[#4B5260] dark:text-[#A4A8B2] shrink-0" />;
    if (kind === 'action') return <Sparkles className="h-4 w-4 text-accent shrink-0" />;
    return <ArrowRight className="h-4 w-4 text-[#4B5260] dark:text-[#A4A8B2] shrink-0" />;
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Spotlight Command Bar"
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/45 dark:bg-black/65 backdrop-blur-sm p-3 sm:p-4 pt-[max(1rem,6dvh)] sm:pt-[12vh] pb-[max(1rem,env(safe-area-inset-bottom))]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        className="flex max-h-[calc(100dvh-2.5rem)] sm:max-h-[min(560px,calc(100dvh-16vh))] w-full max-w-[600px] flex-col overflow-hidden rounded-[14px] border border-[rgba(15,23,42,0.14)] dark:border-[rgba(255,255,255,0.14)] bg-white/95 dark:bg-[#141519]/95 backdrop-blur-2xl shadow-[0_32px_90px_-20px_rgba(0,0,0,0.65)]"
      >
        {/* Search Input Row */}
        <div className="flex shrink-0 items-center gap-2.5 sm:gap-3 border-b border-[rgba(15,23,42,0.09)] dark:border-[rgba(255,255,255,0.09)] px-3.5 sm:px-4 py-2.5 sm:py-3">
          <Search className="h-4 w-4 text-[#4B5260] dark:text-[#A4A8B2] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-autocomplete="list"
            aria-controls="command-bar-results"
            aria-activedescendant={activeDescendantId}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tabs, history, or enter URL..."
            aria-label="Command Bar search"
            className="min-w-0 flex-1 bg-transparent text-[14.5px] sm:text-[15px] text-[#111318] dark:text-[#F4F4F6] placeholder:text-[#4B5260]/80 dark:placeholder:text-[#A4A8B2]/80 focus:outline-none"
          />
          <span className="font-mono text-[11px] tabular-nums text-[#4B5260] dark:text-[#A4A8B2] shrink-0">
            {searchResponse.queryTimeMs} ms
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Command Bar"
            className="flex h-9 w-9 items-center justify-center rounded-[8px] text-[#4B5260] dark:text-[#A4A8B2] hover:bg-black/5 dark:hover:bg-white/10 hover:text-[#111318] dark:hover:text-[#F4F4F6] transition-colors ease-macos cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 ring-accent"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Independent Scrollable Results List */}
        <div
          id="command-bar-results"
          role="listbox"
          aria-label="Command Bar results"
          className="min-h-0 flex-1 overflow-y-auto p-2 space-y-0.5"
        >
          {searchResponse.results.map((item, idx) => {
            const isSelected = idx === selectedIndex;
            return (
              <button
                key={item.id}
                id={`command-option-${item.id}`}
                ref={(el) => {
                  optionRefs.current[idx] = el;
                }}
                role="option"
                aria-selected={isSelected}
                type="button"
                onMouseEnter={() => setSelectedIndex(idx)}
                onClick={() => {
                  onSelectResult(item);
                  onClose();
                }}
                className={`w-full min-h-[44px] flex items-center justify-between gap-2.5 sm:gap-3 rounded-[9px] px-3 py-2 text-left transition-colors ease-macos cursor-pointer focus-visible:outline-none focus-visible:ring-2 ring-accent ${
                  isSelected
                    ? 'bg-accent-subtle text-[#111318] dark:text-[#F4F4F6]'
                    : 'text-[#111318] dark:text-[#F4F4F6] hover:bg-black/4 dark:hover:bg-white/5'
                }`}
              >
                <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                  {renderIcon(item.kind)}
                  <div className="min-w-0">
                    <div className="text-[13.5px] font-medium truncate">{item.title}</div>
                    <div className="text-[12px] text-[#4B5260] dark:text-[#A4A8B2] truncate">
                      {item.subtitle}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {item.shortcut ? (
                    <kbd className="hidden sm:inline font-mono text-[11px] text-[#4B5260] dark:text-[#A4A8B2]">
                      {item.shortcut}
                    </kbd>
                  ) : isSelected ? (
                    <CornerDownLeft className="h-3.5 w-3.5 text-[#4B5260] dark:text-[#A4A8B2]" />
                  ) : (
                    <span className="text-[11px] text-[#4B5260] dark:text-[#A4A8B2] capitalize">
                      {item.kind}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Quiet Footer Hint (hides desktop keyboard legend on narrow mobile) */}
        <div className="flex shrink-0 items-center justify-between gap-2 border-t border-[rgba(15,23,42,0.08)] dark:border-[rgba(255,255,255,0.08)] bg-[#F7F8FA]/85 dark:bg-[#0E1015]/85 px-3.5 sm:px-4 py-2 text-[11.5px] text-[#4B5260] dark:text-[#A4A8B2]">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3 truncate">
            <span className="inline-flex items-center gap-1 truncate">
              <Command className="h-3 w-3 shrink-0" />
              <span className="truncate">GRDB.swift SQLite FTS5</span>
            </span>
            <span aria-hidden="true">·</span>
            <span className="shrink-0">On-Device</span>
          </div>
          <div className="hidden sm:flex items-center gap-3 font-mono text-[11px] shrink-0">
            <span>↑↓ Navigate</span>
            <span>↵ Open</span>
            <span>Esc Close</span>
          </div>
        </div>
      </div>
    </div>
  );
};
