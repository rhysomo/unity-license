import * as core from '@actions/core';
import * as exec from '@actions/exec';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { activationResult, clientCandidates, editorVersion } from './activation.js';
import { editorPath, licenseStatus } from './unity.js';

async function main(): Promise<void> {
  const { active, licenses } = await licenseStatus();
  if (active) {
    core.info(`Unity is licensed: ${licenses.map((license) => `${license.product} (${license.type})`).join(', ')}`);
    return;
  }

  const email = core.getInput('email');
  const password = core.getInput('password', { trimWhitespace: false });
  if (!email || !password)
    throw new Error('No active Unity license found and email/password inputs were not provided.');

  core.setSecret(email);
  core.setSecret(password);

  await activate(await licensingClient(core.getInput('project-path')), email, password);
  core.info('Activated Unity Personal license.');
}

// Locate the licensing client bundled with the project's Unity Editor.
async function licensingClient(projectPath: string): Promise<string> {
  const version = editorVersion(await readFile(join(projectPath, 'ProjectSettings/ProjectVersion.txt'), 'utf8'));
  if (!version) throw new Error('Failed to read editor version from ProjectSettings/ProjectVersion.txt.');

  const candidates = clientCandidates(await editorPath(version), process.platform);
  const client = candidates.find((candidate) => existsSync(candidate));
  if (!client) throw new Error(`Unity ${version} licensing client not found in: ${candidates.join(', ')}`);

  return client;
}

async function activate(client: string, email: string, password: string): Promise<void> {
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    // Unity.Licensing.Client accepts the password only via CLI argument.
    const { exitCode, stdout, stderr } = await exec.getExecOutput(
      client,
      ['--activate-all', '--include-personal', '--username', email, '--password', password],
      { ignoreReturnCode: true },
    );

    const result = activationResult(exitCode, `${stdout}${stderr}`);
    if (result === 'activated') return;
    if (result === 'refused' || attempt === attempts) break;

    const delay = 20 * 2 ** (attempt - 1);
    core.warning(`Transient Unity license server error; retrying in ${delay}s (${attempt}/${attempts}).`);
    await sleep(delay * 1000);
  }

  throw new Error('Failed to activate Unity Personal license.');
}

const attempts = 5;

main().catch((error: unknown) => core.setFailed(error instanceof Error ? error : String(error)));
