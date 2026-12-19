import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateMemoryFootprint,
  createInitialSessionState,
  formatDuration,
  INITIAL_BROWSER_TABS,
  MOCK_HISTORY_ENTRIES,
  normalizeUrlInput,
  reparentTabsPreserveState,
  searchCommandBar,
} from './browserEngine';

test('reparentTabsPreserveState switches Side <-> Top with zero reloads and preserved form text', () => {
  const initial = createInitialSessionState();
  const edited = { ...initial, draftNote: 'Unsaved architecture comment' };

  const compact = reparentTabsPreserveState(edited, 'compact-top');
  assert.equal(compact.layout, 'compact-top');
  assert.equal(compact.reloadCount, 0);
  assert.equal(compact.activeTabId, edited.activeTabId);
  assert.equal(compact.draftNote, 'Unsaved architecture comment');

  const classic = reparentTabsPreserveState(compact, 'classic-top');
  assert.equal(classic.layout, 'classic-top');
  assert.equal(classic.reloadCount, 0);
  assert.equal(classic.draftNote, 'Unsaved architecture comment');

  const backToSide = reparentTabsPreserveState(classic, 'sidebar');
  assert.equal(backToSide.layout, 'sidebar');
  assert.equal(backToSide.reloadCount, 0);
});

test('searchCommandBar returns sub-10ms ranked open tab and history matches', () => {
  const res = searchCommandBar('webkit', INITIAL_BROWSER_TABS, MOCK_HISTORY_ENTRIES);
  assert.ok(res.queryTimeMs > 0 && res.queryTimeMs < 10);
  assert.ok(res.results.length >= 2);
  assert.equal(res.results[0].kind, 'tab');
  assert.match(res.results[0].title.toLowerCase(), /webkit/);
});

test('searchCommandBar detects direct domains cleanly', () => {
  const res = searchCommandBar('apple.com/macos', INITIAL_BROWSER_TABS, MOCK_HISTORY_ENTRIES);
  const nav = res.results.find((r) => r.kind === 'navigate');
  assert.ok(nav);
  assert.equal(nav.url, 'https://apple.com/macos');
});

test('normalizeUrlInput distinguishes direct URLs from search queries', () => {
  const url = normalizeUrlInput('swift.org/download');
  assert.equal(url.isUrl, true);
  assert.equal(url.domain, 'swift.org');

  const query = normalizeUrlInput('swift 6 concurrency actors');
  assert.equal(query.isUrl, false);
  assert.match(query.displayUrl, /swift%206%20concurrency%20actors/);
});

test('calculateMemoryFootprint computes active and hibernated RAM savings accurately', () => {
  const mem = calculateMemoryFootprint(INITIAL_BROWSER_TABS);
  assert.equal(mem.hibernatedCount, 2);
  assert.equal(mem.activeCount, 6);
  assert.equal(mem.savedByHibernationMb, 76);
  assert.equal(mem.totalMb, mem.baseShellMb + mem.activeTabsMb + mem.hibernatedTabsMb);
});

test('formatDuration formats tabular mm:ss timestamps', () => {
  assert.equal(formatDuration(0), '0:00');
  assert.equal(formatDuration(65), '1:05');
  assert.equal(formatDuration(264), '4:24');
  assert.equal(formatDuration(-10), '0:00');
});
