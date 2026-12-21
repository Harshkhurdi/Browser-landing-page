import test from 'node:test';
import assert from 'node:assert/strict';
import {
  detectVisitorPlatform,
  getDefaultDownloadPlatform,
} from './osDetect';

test('detectVisitorPlatform identifies macOS desktop Safari/Chrome', () => {
  const macUa =
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15';
  assert.equal(detectVisitorPlatform(macUa, 0), 'macos');
  assert.equal(getDefaultDownloadPlatform('macos'), 'macos');
});

test('detectVisitorPlatform identifies iPhone and iPadOS desktop-class UA', () => {
  const iphoneUa =
    'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
  const ipadDesktopUa =
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15';

  assert.equal(detectVisitorPlatform(iphoneUa, 5), 'ios');
  assert.equal(detectVisitorPlatform(ipadDesktopUa, 5), 'ios');
  assert.equal(getDefaultDownloadPlatform('ios'), 'ios');
});

test('detectVisitorPlatform identifies Android devices', () => {
  const androidUa =
    'Mozilla/5.0 (Linux; Android 15; Pixel 9 Pro) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36';
  assert.equal(detectVisitorPlatform(androidUa, 5), 'android');
  assert.equal(getDefaultDownloadPlatform('android'), 'android');
});

test('detectVisitorPlatform falls back to macOS default tab for Windows and Linux visitors', () => {
  const winUa =
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36';
  const linuxUa =
    'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Firefox/132.0';

  assert.equal(detectVisitorPlatform(winUa, 0), 'other');
  assert.equal(detectVisitorPlatform(linuxUa, 0), 'other');
  assert.equal(getDefaultDownloadPlatform('other'), 'macos');
});
