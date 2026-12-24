import { describe, expect, it } from 'vitest';
import { activationResult, clientCandidates, editorVersion } from '../src/activation.js';

describe('activationResult', () => {
  it('treats a clean exit as activated', () => {
    expect(activationResult(0, '[200] ASSIGN_SEAT\nActivation processed successfully.')).toBe('activated');
  });

  it('treats a clean exit without a seat as refused', () => {
    expect(activationResult(0, 'Found 1 entitlement groups and 0 free entitlements')).toBe('refused');
    expect(activationResult(0, 'No seat available')).toBe('refused');
  });

  it('retries temporary license server failures', () => {
    expect(activationResult(1, 'TimeoutPolicy did not complete')).toBe('retry');
    expect(activationResult(0, 'Access token is unavailable')).toBe('retry');
  });

  it('does not retry an unknown failure', () => {
    expect(activationResult(1, 'Invalid username or password')).toBe('refused');
  });
});

describe('clientCandidates', () => {
  it('looks inside the editor app bundle on macOS', () => {
    expect(clientCandidates('/Applications/Unity/Hub/Editor/6000.3.10f1', 'darwin')).toEqual([
      '/Applications/Unity/Hub/Editor/6000.3.10f1/Unity.app/Contents/Frameworks/UnityLicensingClient.app/Contents/MacOS/Unity.Licensing.Client',
      '/Applications/Unity/Hub/Editor/6000.3.10f1/Unity.app/Contents/Helpers/UnityLicensingClient.app/Contents/MacOS/Unity.Licensing.Client',
    ]);
  });

  it('uses the executable name of the platform', () => {
    expect(clientCandidates('/editor', 'win32')[0]).toMatch(/Unity\.Licensing\.Client\.exe$/);
    expect(clientCandidates('/editor', 'linux')[0]).toMatch(/Unity\.Licensing\.Client$/);
  });
});

describe('editorVersion', () => {
  it('reads the editor version of the project', () => {
    expect(editorVersion('m_EditorVersion: 6000.3.10f1\nm_EditorVersionWithRevision: 6000.3.10f1 (abc)\n')).toBe(
      '6000.3.10f1',
    );
    expect(editorVersion('')).toBeNull();
  });
});
