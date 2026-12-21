import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_RELEASE,
  extractSha256FromNotes,
  fetchLatestRelease,
  formatBytes,
  parseGitHubRelease,
} from './releases';

test('formatBytes renders crisp MB and KB labels', () => {
  assert.equal(formatBytes(19_293_798), '18.4 MB');
  assert.equal(formatBytes(512 * 1024), '512 KB');
  assert.equal(formatBytes(0), '—');
});

test('extractSha256FromNotes parses both shasum and colon release note formats', () => {
  const macHash = 'a'.repeat(64);
  const apkHash = 'b'.repeat(64);
  const notes = [
    '### Checksums',
    `${macHash}  SequoiaBrowser-v1.2.0-arm64.dmg`,
    '`PrismSlash-v1.2.0-arm64-v8a.apk`: ' + apkHash,
  ].join('\n');

  const map = extractSha256FromNotes(notes);
  assert.equal(map['sequoiabrowser-v1.2.0-arm64.dmg'], macHash);
  assert.equal(map['prismslash-v1.2.0-arm64-v8a.apk'], apkHash);
});

test('parseGitHubRelease maps macOS .dmg, iOS .ipa, and Android .apk assets with checksums', () => {
  const macHash = 'c'.repeat(64);
  const parsed = parseGitHubRelease({
    tag_name: 'v1.4.2',
    html_url: 'https://github.com/prismslash/sequoia-browser/releases/tag/v1.4.2',
    published_at: '2026-12-20T12:00:00Z',
    body: `${macHash}  SequoiaBrowser-1.4.2-arm64.dmg`,
    assets: [
      {
        name: 'SequoiaBrowser-1.4.2-arm64.dmg',
        size: 18_874_368,
        browser_download_url:
          'https://github.com/prismslash/sequoia-browser/releases/download/v1.4.2/SequoiaBrowser-1.4.2-arm64.dmg',
      },
      {
        name: 'PrismSlash-1.4.2-arm64-v8a.apk',
        size: 14_680_064,
        browser_download_url:
          'https://github.com/prismslash/sequoia-browser/releases/download/v1.4.2/PrismSlash-1.4.2-arm64-v8a.apk',
      },
    ],
  });

  assert.equal(parsed.source, 'github-live');
  assert.equal(parsed.version, '1.4.2');
  assert.equal(parsed.tagName, 'v1.4.2');
  assert.equal(parsed.artifacts.macos.fileName, 'SequoiaBrowser-1.4.2-arm64.dmg');
  assert.equal(parsed.artifacts.macos.sizeLabel, '18.0 MB');
  assert.equal(parsed.artifacts.macos.sha256, macHash);
  assert.match(parsed.artifacts.macos.downloadUrl || '', /\.dmg$/);
  assert.equal(parsed.artifacts.android.fileName, 'PrismSlash-1.4.2-arm64-v8a.apk');
  assert.equal(parsed.artifacts.android.sizeLabel, '14.0 MB');
  // Unattached iOS artifact falls back cleanly
  assert.equal(parsed.artifacts.ios.fileName, DEFAULT_RELEASE.artifacts.ios.fileName);
});

test('fetchLatestRelease skips network call when unwired and falls back silently on 404/offline when wired', async () => {
  let called = 0;
  const spyFetch = (async () => {
    called += 1;
    return { ok: false, status: 404 };
  }) as unknown as typeof fetch;

  const unwired = await fetchLatestRelease(undefined, spyFetch);
  assert.equal(called, 0);
  assert.equal(unwired.source, 'static-fallback');

  const res404 = await fetchLatestRelease('prismslash/sequoia-browser', spyFetch);
  assert.equal(called, 1);
  assert.equal(res404.source, 'static-fallback');
  assert.equal(res404.artifacts.macos.fileName, 'SequoiaBrowser-arm64.dmg');

  const mockOffline = (async () => {
    throw new Error('Network unreachable');
  }) as unknown as typeof fetch;
  const resOffline = await fetchLatestRelease('prismslash/sequoia-browser', mockOffline);
  assert.equal(resOffline.source, 'static-fallback');
  assert.equal(resOffline.version, DEFAULT_RELEASE.version);
});

test('sanitizeRepoSlug and createDefaultRelease handle blank, whitespace, bare github.com, and full URLs safely', async () => {
  const { createDefaultRelease, sanitizeRepoSlug } = await import('./releases');
  assert.equal(sanitizeRepoSlug(''), '');
  assert.equal(sanitizeRepoSlug('   '), '');
  assert.equal(sanitizeRepoSlug('https://github.com/'), '');
  assert.equal(sanitizeRepoSlug('https://github.com/harsh/prism-browser.git'), 'harsh/prism-browser');
  assert.equal(createDefaultRelease('https://github.com/').sourceRepoUrl, 'https://github.com/prismslash/sequoia-browser');
  assert.equal(createDefaultRelease('https://github.com/harsh/prism-browser').sourceRepoUrl, 'https://github.com/harsh/prism-browser');
});

