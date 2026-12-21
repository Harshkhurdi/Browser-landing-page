import React from 'react';

const METRICS = [
  {
    value: '< 20 MB',
    label: 'App Bundle Size',
    detail: 'No bundled Chromium or Electron runtime',
  },
  {
    value: '< 400 ms',
    label: 'Cold Launch Time',
    detail: 'Direct Swift 6 + AppKit main-thread boot',
  },
  {
    value: '< 120 MB',
    label: 'Idle Memory Footprint',
    detail: 'Shared macOS WebKit framework & hibernation',
  },
  {
    value: '< 10 ms',
    label: 'Local SQLite FTS5 Search',
    detail: 'Instant on-device ⌘K lookup via GRDB.swift',
  },
];

const COMPARISON_ROWS = [
  {
    dimension: 'App Bundle Size',
    prism: '< 20 MB universal arm64 binary',
    chromium: '350 MB – 620 MB bundled engine',
  },
  {
    dimension: 'Rendering Engine',
    prism: 'Native Apple WebKit (WKWebView) + Swift 6',
    chromium: 'Duplicated Chromium / Electron runtime',
  },
  {
    dimension: 'Ad Blocker Overhead',
    prism: 'Native C++ DFA bytecode (WKContentRuleList)',
    chromium: 'Per-tab JavaScript content script extensions',
  },
  {
    dimension: 'Thermals on Fanless MacBook Air',
    prism: 'Cool & silent · hardware media & 15m hibernation',
    chromium: 'High background wakeups & sustained memory pressure',
  },
  {
    dimension: 'Telemetry & Accounts',
    prism: 'Zero telemetry, zero accounts, zero crash pings',
    chromium: 'Cloud sync accounts & background telemetry services',
  },
  {
    dimension: 'Cost & License',
    prism: '100% Free & Open Source (MIT)',
    chromium: 'Proprietary shells or ad-supported defaults',
  },
];

export const PerformanceSection: React.FC = () => {
  return (
    <section
      id="speed"
      className="scroll-mt-16 border-t border-[rgba(15,23,42,0.08)] dark:border-[rgba(255,255,255,0.08)] py-14 sm:py-24"
    >
      <div className="mx-auto max-w-[1200px] px-3.5 sm:px-6 space-y-10 sm:space-y-14">
        <div className="max-w-2xl space-y-2.5 sm:space-y-3">
          <p className="text-[12.5px] sm:text-[13px] font-medium text-[#4B5260] dark:text-[#A4A8B2]">
            Performance &amp; Architecture
          </p>
          <h2 className="text-[clamp(1.625rem,3.6vw,2.25rem)] font-semibold tracking-[-0.03em] leading-[1.12] text-[#111318] dark:text-[#F4F4F6] text-balance">
            Engineered for Apple Silicon.
          </h2>
          <p className="text-[14.5px] sm:text-[15px] leading-relaxed text-[#4B5260] dark:text-[#A4A8B2]">
            By linking directly against the system WebKit framework already resident in macOS Sequoia memory, Prism Slash eliminates hundreds of megabytes of redundant C++ binaries.
          </p>
        </div>

        {/* 4 Crisp Tabular Metric Callouts */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {METRICS.map((metric) => (
            <div
              key={metric.label}
              className="flex h-full min-w-0 flex-col justify-between rounded-[12px] border border-[rgba(15,23,42,0.09)] dark:border-[rgba(255,255,255,0.09)] bg-white dark:bg-[#141519] p-5 sm:p-6 space-y-2"
            >
              <div className="space-y-1.5">
                <div className="font-mono text-[clamp(1.625rem,2.6vw,2.125rem)] font-semibold tracking-[-0.03em] tabular-nums whitespace-nowrap text-[#111318] dark:text-[#F4F4F6]">
                  {metric.value}
                </div>
                <div className="text-[14px] font-semibold text-[#111318] dark:text-[#F4F4F6]">
                  {metric.label}
                </div>
              </div>
              <p className="text-[13px] leading-relaxed text-[#4B5260] dark:text-[#A4A8B2]">
                {metric.detail}
              </p>
            </div>
          ))}
        </div>

        {/* Understated Architectural Comparison — Stacked Cards on Mobile (< 768px), Crisp Table on Tablet/Desktop (>= 768px) */}
        <div className="overflow-hidden rounded-[12px] border border-[rgba(15,23,42,0.09)] dark:border-[rgba(255,255,255,0.09)] bg-white dark:bg-[#141519]">
          {/* Mobile Stacked Comparison Cards (Zero horizontal scrolling) */}
          <div className="md:hidden divide-y divide-[rgba(15,23,42,0.08)] dark:divide-[rgba(255,255,255,0.08)]">
            {COMPARISON_ROWS.map((row) => (
              <div key={row.dimension} className="p-4 space-y-2.5">
                <h3 className="text-[13.5px] font-semibold text-[#111318] dark:text-[#F4F4F6]">
                  {row.dimension}
                </h3>
                <div className="space-y-2">
                  <div className="rounded-[9px] border border-[rgba(15,23,42,0.08)] dark:border-[rgba(255,255,255,0.09)] bg-[#F7F8FA] dark:bg-[#191B23] px-3 py-2.5 space-y-0.5">
                    <div className="text-[11px] font-semibold text-accent">
                      Prism Slash · Native WebKit + Swift 6
                    </div>
                    <div className="text-[13px] font-medium leading-snug text-[#111318] dark:text-[#F4F4F6] tabular-nums">
                      {row.prism}
                    </div>
                  </div>
                  <div className="px-3 py-1 space-y-0.5">
                    <div className="text-[11px] font-medium text-[#4B5260] dark:text-[#A4A8B2]">
                      Typical Chromium / Electron
                    </div>
                    <div className="text-[12.5px] leading-snug text-[#4B5260] dark:text-[#A4A8B2] tabular-nums">
                      {row.chromium}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop & Tablet Comparison Table (>= 768px) */}
          <div className="hidden md:block">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[rgba(15,23,42,0.09)] dark:border-[rgba(255,255,255,0.09)] bg-[#F7F8FA]/80 dark:bg-[#101217]/90">
                  <th className="py-3.5 px-5 text-[12.5px] font-semibold text-[#4B5260] dark:text-[#A4A8B2] w-[26%]">
                    Architecture Metric
                  </th>
                  <th className="py-3.5 px-5 text-[12.5px] font-semibold text-[#111318] dark:text-[#F4F4F6] w-[37%]">
                    Prism Slash (Native WebKit + Swift 6)
                  </th>
                  <th className="py-3.5 px-5 text-[12.5px] font-semibold text-[#4B5260] dark:text-[#A4A8B2] w-[37%]">
                    Typical Chromium / Electron Browsers
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[rgba(15,23,42,0.07)] dark:divide-[rgba(255,255,255,0.07)] text-[13.5px]">
                {COMPARISON_ROWS.map((row) => (
                  <tr
                    key={row.dimension}
                    className="hover:bg-black/[0.015] dark:hover:bg-white/[0.02] transition-colors ease-macos"
                  >
                    <td className="py-3.5 px-5 font-medium text-[#111318] dark:text-[#F4F4F6]">
                      {row.dimension}
                    </td>
                    <td className="py-3.5 px-5 font-medium text-[#111318] dark:text-[#F4F4F6] tabular-nums">
                      {row.prism}
                    </td>
                    <td className="py-3.5 px-5 text-[#4B5260] dark:text-[#A4A8B2] tabular-nums">
                      {row.chromium}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
};
