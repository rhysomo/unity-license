import * as exec from '@actions/exec';

interface License {
  product: string;
  type: string;
}

interface CliResult<T> {
  success: boolean;
  data: T;
  errors: { message: string }[];
}

/** Unity CLI를 JSON 출력으로 실행하고 `data`를 돌려줍니다. */
async function unity<T>(...args: string[]): Promise<T> {
  const { stdout } = await exec.getExecOutput('unity', [...args, '--json', '--no-banner'], {
    silent: true,
    ignoreReturnCode: true,
  });

  const result = JSON.parse(stdout) as CliResult<T>;
  if (!result.success) throw new Error(`unity ${args.join(' ')} failed: ${result.errors[0]?.message}`);

  return result.data;
}

export function licenseStatus(): Promise<{ active: boolean; licenses: License[] }> {
  return unity('license', 'status');
}

export async function editorPath(version: string): Promise<string> {
  return (await unity<{ path: string }>('editors', 'path', version)).path;
}
