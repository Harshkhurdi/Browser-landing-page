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

  const searchResponse = useMemo(
    () => searchCommandBar(query, tabs, MOCK_HISTORY_ENTRIES),
    [query, tabs]
  );

  useEffect(() => {
    if (!isOpen) return;
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    setQuery('');
    setSelectedIndex(0);
    requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
    return () => {
      if (previousFocusRef.current && typeof previousFocusRef.current.focus === 'function') {
        previousFocusRef.current.focus();
      }
    };
  }, [isOpen]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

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

  const renderIcon = (kind: CommandSearchResult['kind']) => {
    if (kind === 'tab') return <Globe className="h-4 w-4 text-accent shrink-0" />;
    if (kind === 'history') return <Clock className="h-4 w-4 text-[#525866] dark:text-[#A1A1AA] shrink-0" />;
    if (kind === 'action') return <Sparkles className="h-4 w-4 text-accent shrink-0" />;
    return <ArrowRight className="h-4 w-4 text-[#525866] dark:text-[#A1A1AA] shrink-0" />;
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Spotlight Command Bar"
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/45 dark:bg-black/65 backdrop-blur-sm px-4 pt-[12vh]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        className="w-full max-w-[600px] overflow-hidden rounded-[14px] border border-[rgba(15,23,42,0.14)] dark:border-[rgba(255,255,255,0.14)] bg-white/94 dark:bg-[#141519]/94 backdrop-blur-2xl shadow-[0_32px_90px_-20px_rgba(0,0,0,0.65)]"
      >
        {/* Search Input Row */}
        <div className="flex items-center gap-3 border-b border-[rgba(15,23,42,0.09)] dark:border-[rgba(255,255,255,0.09)] px-4 py-3.5">
          <Search className="h-4 w-4 text-[#525866] dark:text-[#A1A1AA] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search open tabs, local SQLite FTS5 history, or enter URL..."
            aria-label="Command Bar search"
            className="flex-1 bg-transparent text-[15px] text-[#111318] dark:text-[#F4F4F6] placeholder:text-[#525866]/70 dark:placeholder:text-[#A1A1AA]/70 focus:outline-none"
          />
          <span className="font-mono text-[11px] tabular-nums text-[#525866] dark:text-[#A1A1AA] shrink-0">
            {searchResponse.queryTimeMs} ms
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Command Bar"
            className="flex h-7 w-7 items-center justify-center rounded-[7px] text-[#525866] dark:text-[#A1A1AA] hover:bg-black/5 dark:hover:bg-white/10 transition-colors ease-macos cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Results List */}
        <div className="max-h-[340px] overflow-y-auto p-2 space-y-0.5">
          {searchResponse.results.map((item, idx) => {
            const isSelected = idx === selectedIndex;
            return (
              <button
                key={item.id}
                type="button"
                onMouseEnter={() => setSelectedIndex(idx)}
                onClick={() => {
                  onSelectResult(item);
                  onClose();
                }}
                className={`w-full flex items-center justify-between gap-3 rounded-[9px] px-3 py-2.5 text-left transition-colors ease-macos cursor-pointer ${
                  isSelected
                    ? 'bg-accent-subtle text-[#111318] dark:text-[#F4F4F6]'
                    : 'text-[#111318] dark:text-[#F4F4F6] hover:bg-black/4 dark:hover:bg-white/5'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  {renderIcon(item.kind)}
                  <div className="min-w-0">
                    <div className="text-[13.5px] font-medium truncate">{item.title}</div>
                    <div className="text-[12px] text-[#525866] dark:text-[#A1A1AA] truncate">
                      {item.subtitle}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {item.shortcut ? (
                    <kbd className="font-mono text-[11px] text-[#525866] dark:text-[#A1A1AA]">
                      {item.shortcut}
                    </kbd>
                  ) : isSelected ? (
                    <CornerDownLeft className="h-3.5 w-3.5 text-[#525866] dark:text-[#A1A1AA]" />
                  ) : (
                    <span className="text-[11px] text-[#525866] dark:text-[#A1A1AA] capitalize">
                      {item.kind}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Quiet Footer Hint */}
        <div className="flex items-center justify-between border-t border-[rgba(15,23,42,0.08)] dark:border-[rgba(255,255,255,0.08)] bg-[#F7F8FA]/80 dark:bg-[#0E1015]/80 px-4 py-2 text-[11.5px] text-[#525866] dark:text-[#A1A1AA]">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <Command className="h-3 w-3" />
              <span>GRDB.swift SQLite FTS5 Index</span>
            </span>
            <span aria-hidden="true">·</span>
            <span>100% On-Device</span>
          </div>
          <div className="flex items-center gap-3 font-mono text-[11px]">
            <span>↑↓ Navigate</span>
            <span>↵ Open</span>
            <span>Esc Close</span>
          </div>
        </div>
      </div>
    </div>
  );
};
