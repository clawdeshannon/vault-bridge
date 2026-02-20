import { execFileSync } from 'child_process';
import * as agentVault from './agent-vault.js';

function run(args) {
  const token = agentVault.getBwsToken();
  try {
    const out = execFileSync('bws', args, {
      encoding: 'utf8',
      env: { ...process.env, BWS_ACCESS_TOKEN: token }
    });
    return out.trim();
  } catch (err) {
    const msg = err.stderr?.trim() || err.message;
    throw new Error(`bws ${args[0]} failed: ${msg}`);
  }
}

export function getSecret(id) {
  const raw = run(['secret', 'get', id]);
  return JSON.parse(raw);
}

export function listSecrets() {
  const raw = run(['secret', 'list']);
  return JSON.parse(raw);
}

export function createSecret(projectId, key, value) {
  const raw = run(['secret', 'create', projectId, key, value]);
  return JSON.parse(raw);
}

export function editSecret(id, { value, key } = {}) {
  const args = ['secret', 'edit', id];
  if (value !== undefined) args.push('--value', value);
  if (key !== undefined) args.push('--key', key);
  const raw = run(args);
  return JSON.parse(raw);
}

export function isInstalled() {
  try {
    execFileSync('which', ['bws'], { encoding: 'utf8' });
    return true;
  } catch {
    return false;
  }
}
