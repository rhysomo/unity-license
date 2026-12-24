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
  if (!email || !password) throw new Error('Unity has no active license, and no account was given to activate one.');

  core.setSecret(email);
  core.setSecret(password);

  await activate(await licensingClient(core.getInput('project-path')), email, password);
  core.info('Activated a Unity Personal license.');
}

// The licensing client ships inside the editor the project uses.
async function licensingClient(projectPath: string): Promise<string> {
  const version = editorVersion(await readFile(join(projectPath, 'ProjectSettings/ProjectVersion.txt'), 'utf8'));
  if (!version) throw new Error('Could not read the editor version from ProjectSettings/ProjectVersion.txt.');

  const candidates = clientCandidates(await editorPath(version), process.platform);
  const client = candidates.find((candidate) => existsSync(candidate));
  if (!client) throw new Error(`Could not find the licensing client of Unity ${version}: ${candidates.join(', ')}`);

  return client;
}

async function activate(client: string, email: string, password: string): Promise<void> {
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    // The licensing client accepts the password only as a command argument.
    const { exitCode, stdout, stderr } = await exec.getExecOutput(
      client,
      ['--activate-all', '--include-personal', '--username', email, '--password', password],
      { ignoreReturnCode: true },
    );

    const result = activationResult(exitCode, `${stdout}${stderr}`);
    if (result === 'activated') return;
    if (result === 'refused' || attempt === attempts) break;

    const delay = 20 * 2 ** (attempt - 1);
    core.warning(
      `The Unity license server seems to be failing temporarily. Retrying in ${delay} seconds (${attempt}/${attempts}).`,
    );
    await sleep(delay * 1000);
  }

  throw new Error('Could not activate a Unity Personal license.');
}

const attempts = 5;

main().catch((error: unknown) => core.setFailed(error instanceof Error ? error : String(error)));
