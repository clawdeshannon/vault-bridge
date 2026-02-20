import { execFileSync } from 'child_process';

function run(args, { silent = false } = {}) {
  try {
    return execFileSync('agent-vault', args, { encoding: 'utf8' }).trim();
  } catch (err) {
    if (!silent) {
      const msg = err.stderr?.trim() || err.message;
      throw new Error(`agent-vault ${args.join(' ')} failed: ${msg}`);
    }
    return null;
  }
}

export function get(key, { reveal = false } = {}) {
  const args = ['get', key];
  if (reveal) args.push('--reveal');
  return run(args);
}

export function set(key, value) {
  return run(['set', key], { stdin: value });
}

export function has(key) {
  try {
    run(['has', key]);
    return true;
  } catch {
    return false;
  }
}

export function list() {
  return run(['list']);
}

export function read(file) {
  return run(['read', file]);
}

export function write(file, content) {
  return run(['write', file, '--content', content]);
}

export function isInstalled() {
  try {
    execFileSync('which', ['agent-vault'], { encoding: 'utf8' });
    return true;
  } catch {
    return false;
  }
}

export function getBwsToken() {
  return get('bws-access-token', { reveal: true });
}
