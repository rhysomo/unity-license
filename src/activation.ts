import { join } from 'node:path';

export function activationResult(exitCode: number, output: string): ActivationResult {
  // The client exits with 0 even when it gets no seat, so the output is checked as well.
  if (refused.test(output)) return 'refused';
  if (transient.test(output)) return 'retry';

  return exitCode === 0 ? 'activated' : 'refused';
}

export function clientCandidates(editorPath: string, platform: NodeJS.Platform): string[] {
  if (platform === 'darwin') {
    return ['Frameworks', 'Helpers'].map((directory) =>
      join(
        editorPath,
        'Unity.app/Contents',
        directory,
        'UnityLicensingClient.app/Contents/MacOS/Unity.Licensing.Client',
      ),
    );
  }

  const name = platform === 'win32' ? 'Unity.Licensing.Client.exe' : 'Unity.Licensing.Client';
  return [join(editorPath, 'Editor/Data/Resources/Licensing/Client', name)];
}

export function editorVersion(projectVersion: string): string | null {
  return projectVersion.match(/^m_EditorVersion: (\S+)/m)?.[1] ?? null;
}

// Temporary failures of the Unity license server, worth another attempt.
const transient =
  /TimeoutPolicy did not complete|Access token is unavailable|License activation has failed|License is not active/;

const refused = /No seat available|No license activation|entitlement groups and 0 free entitlements/;

export type ActivationResult = 'activated' | 'retry' | 'refused';
