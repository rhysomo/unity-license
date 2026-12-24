import { describe, expect, it } from 'vitest';
import { activationResult, clientCandidates, editorVersion } from '../src/activation.js';

describe('activationResult', () => {
  it('returns activated on exit code 0 with no error output', () => {
    expect(activationResult(0, '[200] ASSIGN_SEAT\nActivation processed successfully.')).toBe('activated');
  });

  it('returns refused on exit code 0 when no seat is available', () => {
    expect(activationResult(0, 'Found 1 entitlement groups and 0 free entitlements')).toBe('refused');
    expect(activationResult(0, 'No seat available')).toBe('refused');
  });

  it('returns retry on transient license server errors', () => {
    expect(activationResult(1, 'TimeoutPolicy did not complete')).toBe('retry');
    expect(activationResult(0, 'Access token is unavailable')).toBe('retry');
  });

  it('returns refused on non-transient errors', () => {
    expect(activationResult(1, 'Invalid username or password')).toBe('refused');
  });
});

describe('clientCandidates', () => {
  it('returns macOS app bundle client paths', () => {
    expect(clientCandidates('/Applications/Unity/Hub/Editor/6000.3.10f1', 'darwin')).toEqual([
      '/Applications/Unity/Hub/Editor/6000.3.10f1/Unity.app/Contents/Frameworks/UnityLicensingClient.app/Contents/MacOS/Unity.Licensing.Client',
      '/Applications/Unity/Hub/Editor/6000.3.10f1/Unity.app/Contents/Helpers/UnityLicensingClient.app/Contents/MacOS/Unity.Licensing.Client',
    ]);
  });

  it('returns platform-specific executable paths on Windows and Linux', () => {
    expect(clientCandidates('/editor', 'win32')[0]).toMatch(/Unity\.Licensing\.Client\.exe$/);
    expect(clientCandidates('/editor', 'linux')[0]).toMatch(/Unity\.Licensing\.Client$/);
  });
});

describe('editorVersion', () => {
  it('parses m_EditorVersion from ProjectVersion.txt', () => {
    expect(editorVersion('m_EditorVersion: 6000.3.10f1\nm_EditorVersionWithRevision: 6000.3.10f1 (abc)\n')).toBe(
      '6000.3.10f1',
    );
    expect(editorVersion('')).toBeNull();
  });
});
