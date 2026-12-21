export type VisitorPlatform = 'macos' | 'ios' | 'android' | 'other';
export type DownloadPlatformId = 'macos' | 'ios' | 'android';

export interface PlatformDisplayInfo {
  id: DownloadPlatformId;
  shortName: string;
  fullName: string;
  primaryCtaLabel: string;
  navCtaLabel: string;
  requirementLine: string;
  fileExtension: string;
}

export const PLATFORM_INFO: Record<DownloadPlatformId, PlatformDisplayInfo> = {
  macos: {
    id: 'macos',
    shortName: 'macOS',
    fullName: 'macOS (Apple Silicon)',
    primaryCtaLabel: 'Download for macOS (.dmg)',
    navCtaLabel: 'Download for Mac',
    requirementLine: 'Apple Silicon M1–M4 · macOS 15 Sequoia+ · Free MIT',
    fileExtension: '.dmg',
  },
  ios: {
    id: 'ios',
    shortName: 'iOS',
    fullName: 'iOS & iPadOS',
    primaryCtaLabel: 'Get Prism Slash for iOS',
    navCtaLabel: 'Get for iOS',
    requirementLine: 'iPhone & iPad · iOS 18+ Native WebKit · Free MIT',
    fileExtension: '.ipa',
  },
  android: {
    id: 'android',
    shortName: 'Android',
    fullName: 'Android (arm64-v8a)',
    primaryCtaLabel: 'Download for Android (.apk)',
    navCtaLabel: 'Download APK',
    requirementLine: 'Android 13+ · arm64-v8a Universal APK · Free MIT',
    fileExtension: '.apk',
  },
};

/**
 * Pure deterministic visitor OS detector.
 * Identifies macOS, iOS (including iPadOS desktop-class UA via maxTouchPoints), Android, or other.
 */
export function detectVisitorPlatform(
  userAgent: string,
  maxTouchPoints = 0
): VisitorPlatform {
  const ua = userAgent || '';

  if (/android/i.test(ua)) {
    return 'android';
  }

  if (/iphone|ipad|ipod/i.test(ua)) {
    return 'ios';
  }

  // Modern iPadOS reports a Macintosh UA string with multi-touch points > 1
  if (/macintosh|mac os x/i.test(ua)) {
    if (maxTouchPoints > 1) {
      return 'ios';
    }
    return 'macos';
  }

  return 'other';
}

/**
 * Maps any visitor OS to the default highlighted download platform tab.
 * Desktop Windows/Linux visitors default to macOS (flagship Sequoia build) while
 * keeping iOS and Android one click away.
 */
export function getDefaultDownloadPlatform(visitor: VisitorPlatform): DownloadPlatformId {
  if (visitor === 'ios') return 'ios';
  if (visitor === 'android') return 'android';
  return 'macos';
}

/**
 * Safe browser-side helper that reads navigator once on mount.
 */
export function detectCurrentBrowserPlatform(): VisitorPlatform {
  if (typeof navigator === 'undefined') {
    return 'macos';
  }
  return detectVisitorPlatform(navigator.userAgent || '', navigator.maxTouchPoints || 0);
}
