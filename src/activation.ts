import { join } from 'node:path';

const transient =
  /TimeoutPolicy did not complete|Access token is unavailable|License activation has failed|License is not active/;
const refused = /No seat available|No license activation|entitlement groups and 0 free entitlements/;

export type ActivationResult = 'activated' | 'retry' | 'refused';

/**
 * 라이선싱 클라이언트의 활성화 결과를 판별합니다.
 *
 * - 클라이언트는 좌석을 얻지 못해도 0으로 끝나므로 출력도 함께 봅니다.
 * - `retry`는 Unity 라이선스 서버의 일시적 오류로 보여 다시 시도할 만한 경우입니다.
 */
export function activationResult(exitCode: number, output: string): ActivationResult {
  if (refused.test(output)) return 'refused';
  if (transient.test(output)) return 'retry';

  return exitCode === 0 ? 'activated' : 'refused';
}

/** 에디터 설치 폴더 아래에서 라이선싱 클라이언트가 있을 수 있는 경로입니다. */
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

/** `ProjectVersion.txt`의 내용에서 에디터 버전을 읽습니다. 없으면 null입니다. */
export function editorVersion(projectVersion: string): string | null {
  return projectVersion.match(/^m_EditorVersion: (\S+)/m)?.[1] ?? null;
}
