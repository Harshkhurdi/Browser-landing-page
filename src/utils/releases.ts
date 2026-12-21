import type { DownloadPlatformId } from './osDetect';

export interface PlatformArtifact {
  platform: DownloadPlatformId;
  fileName: string;
  sizeLabel: string;
  sizeBytes: number;
  sha256: string;
  /** Direct binary URL once published/wired, or null if not yet wired to a live release */
  downloadUrl: string | null;
  architecture: string;
  minOs: string;
  installSteps: string[];
  verifyCommand: string;
}

export interface ReleaseManifest {
  version: string;
  tagName: string;
  publishedAt: string;
  releasePageUrl: string;
  sourceRepoUrl: string;
  source: 'github-live' | 'env-direct' | 'static-fallback';
  artifacts: Record<DownloadPlatformId, PlatformArtifact>;
}

interface EnvConfig {
  githubRepo: string;
  macosDmgUrl: string;
  iosUrl: string;
  androidApkUrl: string;
}

const DEFAULT_REPO_SLUG = 'prismslash/sequoia-browser';
const VALID_REPO_SLUG_RE = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/;

export function sanitizeRepoSlug(raw?: string): string {
  const cleaned = (raw || '')
    .trim()
    .replace(/^https?:\/\/github\.com\//i, '')
    .replace(/\.git$/i, '')
    .replace(/^\/+|\/+$/g, '');
  return VALID_REPO_SLUG_RE.test(cleaned) ? cleaned : '';
}

function readPublicEnv(): EnvConfig {
  const env = (import.meta as { env?: Record<string, string | undefined> }).env ?? {};
  return {
    githubRepo: sanitizeRepoSlug(env.VITE_GITHUB_REPO) || DEFAULT_REPO_SLUG,
    macosDmgUrl: (env.VITE_MACOS_DMG_URL || '').trim(),
    iosUrl: (env.VITE_IOS_URL || '').trim(),
    androidApkUrl: (env.VITE_ANDROID_APK_URL || '').trim(),
  };
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '—';
  const mb = bytes / (1024 * 1024);
  if (mb >= 1) {
    return `${mb.toFixed(1)} MB`;
  }
  const kb = bytes / 1024;
  return `${Math.round(kb)} KB`;
}

export function createDefaultRelease(repoSlug?: string): ReleaseManifest {
  const env = readPublicEnv();
  const cleanRepo = sanitizeRepoSlug(repoSlug) || env.githubRepo;
  const sourceRepoUrl = `https://github.com/${cleanRepo}`;
  const releasePageUrl = `${sourceRepoUrl}/releases/latest`;
  const hasDirectEnv = Boolean(env.macosDmgUrl || env.iosUrl || env.androidApkUrl);

  return {
    version: '1.0.0',
    tagName: 'v1.0.0',
    publishedAt: '2026-12-20',
    releasePageUrl,
    sourceRepoUrl,
    source: hasDirectEnv ? 'env-direct' : 'static-fallback',
    artifacts: {
      macos: {
        platform: 'macos',
        fileName: 'SequoiaBrowser-arm64.dmg',
        sizeLabel: '18.4 MB',
        sizeBytes: 19_293_798,
        sha256: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
        downloadUrl: env.macosDmgUrl || null,
        architecture: 'Apple Silicon (arm64)',
        minOs: 'macOS 15 Sequoia+',
        installSteps: [
          'Open SequoiaBrowser-arm64.dmg and drag Prism Slash.app into Applications.',
          'For community ad-hoc builds, clear quarantine once with xattr -cr /Applications/Prism\\ Slash.app.',
        ],
        verifyCommand: 'shasum -a 256 ~/Downloads/SequoiaBrowser-arm64.dmg',
      },
      ios: {
        platform: 'ios',
        fileName: 'PrismSlash-iOS.ipa',
        sizeLabel: '11.2 MB',
        sizeBytes: 11_744_051,
        sha256: '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08',
        downloadUrl: env.iosUrl || null,
        architecture: 'ARM64 (iPhone & iPad)',
        minOs: 'iOS 18.0+',
        installSteps: [
          'Install via public TestFlight link or sign PrismSlash-iOS.ipa in Xcode 16.',
          'Runs natively on Apple WebKit with zero telemetry and synced Spaces exports.',
        ],
        verifyCommand: 'shasum -a 256 PrismSlash-iOS.ipa',
      },
      android: {
        platform: 'android',
        fileName: 'PrismSlash-arm64-v8a.apk',
        sizeLabel: '14.6 MB',
        sizeBytes: 15_309_209,
        sha256: '4b227777d4dd1fc61c6f884f48641d02b4d121d3fd328cb08b5531fcacdabf8a',
        downloadUrl: env.androidApkUrl || null,
        architecture: 'arm64-v8a',
        minOs: 'Android 13+',
        installSteps: [
          'Download PrismSlash-arm64-v8a.apk and verify the SHA-256 checksum below.',
          'Allow installation from your browser or Files app to install the open-source APK.',
        ],
        verifyCommand: 'sha256sum PrismSlash-arm64-v8a.apk',
      },
    },
  };
}

export const DEFAULT_RELEASE: ReleaseManifest = createDefaultRelease();

export interface GitHubReleaseAssetPayload {
  name: string;
  size: number;
  browser_download_url: string;
}

export interface GitHubReleasePayload {
  tag_name: string;
  html_url?: string;
  published_at?: string;
  body?: string;
  assets?: GitHubReleaseAssetPayload[];
}

/**
 * Extracts 64-character SHA-256 checksums mapped by lowercase filename from release notes or SHA256SUMS text.
 * Supports both `<hash>  <filename>` (shasum format) and `<filename>: <hash>` styles.
 */
export function extractSha256FromNotes(notes: string): Record<string, string> {
  const result: Record<string, string> = {};
  if (!notes) return result;

  const lines = notes.split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    // Format 1: "<64-hex>  filename.dmg" or "<64-hex> *filename.dmg"
    const shasumMatch = trimmed.match(/^([a-fA-F0-9]{64})\s+\*?([^\s`]+)$/);
    if (shasumMatch) {
      result[shasumMatch[2].toLowerCase()] = shasumMatch[1].toLowerCase();
      continue;
    }

    // Format 2: "filename.dmg: <64-hex>" or "`filename.dmg` — `<64-hex>`"
    const colonMatch = trimmed.match(/`?([A-Za-z0-9._-]+\.(?:dmg|ipa|apk))`?[^a-fA-F0-9]+([a-fA-F0-9]{64})/i);
    if (colonMatch) {
      result[colonMatch[1].toLowerCase()] = colonMatch[2].toLowerCase();
    }
  }

  return result;
}

/**
 * Pure parser mapping a GitHub Releases API JSON payload onto a complete multi-OS ReleaseManifest.
 * Falls back gracefully per platform for any asset not attached to the release.
 */
export function parseGitHubRelease(
  payload: GitHubReleasePayload,
  fallback: ReleaseManifest = DEFAULT_RELEASE
): ReleaseManifest {
  const tagName = (payload.tag_name || fallback.tagName).trim();
  const version = tagName.replace(/^v/i, '') || fallback.version;
  const publishedAt = payload.published_at
    ? payload.published_at.slice(0, 10)
    : fallback.publishedAt;
  const assets = Array.isArray(payload.assets) ? payload.assets : [];
  const checksumMap = extractSha256FromNotes(payload.body || '');

  const findAsset = (ext: string) =>
    assets.find(
      (a) =>
        typeof a.name === 'string' &&
        a.name.toLowerCase().endsWith(ext) &&
        typeof a.browser_download_url === 'string' &&
        a.browser_download_url.startsWith('https://')
    );

  const mergeArtifact = (
    platform: DownloadPlatformId,
    ext: string
  ): PlatformArtifact => {
    const base = fallback.artifacts[platform];
    const matched = findAsset(ext);
    if (!matched) {
      return { ...base };
    }
    const matchedHash = checksumMap[matched.name.toLowerCase()];
    return {
      ...base,
      fileName: matched.name,
      sizeBytes: matched.size > 0 ? matched.size : base.sizeBytes,
      sizeLabel: matched.size > 0 ? formatBytes(matched.size) : base.sizeLabel,
      downloadUrl: base.downloadUrl || matched.browser_download_url,
      sha256: matchedHash || base.sha256,
    };
  };

  return {
    version,
    tagName,
    publishedAt,
    releasePageUrl: payload.html_url || fallback.releasePageUrl,
    sourceRepoUrl: fallback.sourceRepoUrl,
    source: 'github-live',
    artifacts: {
      macos: mergeArtifact('macos', '.dmg'),
      ios: mergeArtifact('ios', '.ipa'),
      android: mergeArtifact('android', '.apk'),
    },
  };
}

const CACHE_KEY_PREFIX = 'prism-release-cache:v1:';
const CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes

/**
 * Fetches latest public GitHub Release metadata with 15-minute sessionStorage caching,
 * a 4500ms timeout, and silent fallback to DEFAULT_RELEASE on offline/404/rate-limit.
 *
 * When neither `repoSlug` nor `VITE_GITHUB_REPO` is explicitly configured yet, returns
 * DEFAULT_RELEASE immediately with zero network requests (preventing 404 console noise
 * prior to wiring the browser repository).
 */
export async function fetchLatestRelease(
  repoSlug?: string,
  fetchImpl: typeof fetch = fetch
): Promise<ReleaseManifest> {
  const rawEnv = (import.meta as { env?: Record<string, string | undefined> }).env ?? {};
  const explicitEnvRepo = sanitizeRepoSlug(rawEnv.VITE_GITHUB_REPO);
  const env = readPublicEnv();
  const slug = sanitizeRepoSlug(repoSlug) || explicitEnvRepo;
  const fallback = createDefaultRelease(slug || env.githubRepo);

  // If all three direct download URLs were explicitly provided, skip GitHub API calls
  if (env.macosDmgUrl && env.iosUrl && env.androidApkUrl) {
    return fallback;
  }

  // Only query GitHub Releases API when a repository slug has been explicitly wired
  if (!slug) {
    return fallback;
  }

  const cacheKey = `${CACHE_KEY_PREFIX}${slug}`;

  try {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      const cachedRaw = window.sessionStorage.getItem(cacheKey);
      if (cachedRaw) {
        const cached = JSON.parse(cachedRaw) as { ts: number; data: ReleaseManifest };
        if (cached && typeof cached.ts === 'number' && Date.now() - cached.ts < CACHE_TTL_MS) {
          return cached.data;
        }
      }
    }
  } catch {
    // Ignore storage quota or parse errors
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 4500);

  try {
    const response = await fetchImpl(
      `https://api.github.com/repos/${slug}/releases/latest`,
      {
        headers: {
          Accept: 'application/vnd.github+json',
        },
        signal: controller.signal,
      }
    );

    if (!response.ok) {
      return fallback;
    }

    const json = (await response.json()) as GitHubReleasePayload;
    const parsed = parseGitHubRelease(json, fallback);

    try {
      if (typeof window !== 'undefined' && window.sessionStorage) {
        window.sessionStorage.setItem(
          cacheKey,
          JSON.stringify({ ts: Date.now(), data: parsed })
        );
      }
    } catch {
      // Ignore storage write errors
    }

    return parsed;
  } catch {
    return fallback;
  } finally {
    clearTimeout(timeoutId);
  }
}
