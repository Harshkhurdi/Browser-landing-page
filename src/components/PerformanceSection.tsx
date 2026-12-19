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
      className="scroll-mt-16 border-t border-[rgba(15,23,42,0.08)] dark:border-[rgba(255,255,255,0.08)] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 space-y-14">
        <div className="max-w-2xl space-y-3">
          <p className="text-[13px] font-medium text-[#525866] dark:text-[#A1A1AA]">
            Performance &amp; Architecture
          </p>
          <h2
            className="text-[28px] sm:text-[36px] font-semibold tracking-[-0.03em] leading-[1.12] text-[#111318] dark:text-[#F4F4F6]"
            style={{ textWrap: 'balance' }}
          >
            Engineered for Apple Silicon.
          </h2>
          <p className="text-[15px] leading-relaxed text-[#525866] dark:text-[#A1A1AA]">
            By linking directly against the system WebKit framework already resident in macOS Sequoia memory, Prism Slash eliminates hundreds of megabytes of redundant C++ binaries.
          </p>
        </div>

        {/* 4 Crisp Tabular Metric Callouts */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {METRICS.map((metric) => (
            <div
              key={metric.label}
              className="rounded-[12px] border border-[rgba(15,23,42,0.09)] dark:border-[rgba(255,255,255,0.09)] bg-white dark:bg-[#141519] p-6 space-y-2"
            >
              <div className="font-mono text-[30px] sm:text-[34px] font-semibold tracking-[-0.03em] tabular-nums text-[#111318] dark:text-[#F4F4F6]">
                {metric.value}
              </div>
              <div className="text-[14px] font-semibold text-[#111318] dark:text-[#F4F4F6]">
                {metric.label}
              </div>
              <p className="text-[13px] leading-relaxed text-[#525866] dark:text-[#A1A1AA]">
                {metric.detail}
              </p>
            </div>
          ))}
        </div>

        {/* Understated Architectural Comparison Table */}
        <div className="overflow-hidden rounded-[12px] border border-[rgba(15,23,42,0.09)] dark:border-[rgba(255,255,255,0.09)] bg-white dark:bg-[#141519]">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[640px]">
              <thead>
                <tr className="border-b border-[rgba(15,23,42,0.09)] dark:border-[rgba(255,255,255,0.09)] bg-[#F7F8FA]/80 dark:bg-[#101217]/90">
                  <th className="py-3.5 px-5 text-[12.5px] font-semibold text-[#525866] dark:text-[#A1A1AA] w-[26%]">
                    Architecture Metric
                  </th>
                  <th className="py-3.5 px-5 text-[12.5px] font-semibold text-[#111318] dark:text-[#F4F4F6] w-[37%]">
                    Prism Slash (Native WebKit + Swift 6)
                  </th>
                  <th className="py-3.5 px-5 text-[12.5px] font-semibold text-[#525866] dark:text-[#A1A1AA] w-[37%]">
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
                    <td className="py-3.5 px-5 text-[#525866] dark:text-[#A1A1AA] tabular-nums">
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
