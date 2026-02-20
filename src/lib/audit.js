import { appendFileSync, existsSync, mkdirSync } from 'fs';
import { dirname } from 'path';
import { AUDIT_LOG } from './config.js';

export function log(action, details = {}) {
  const dir = dirname(AUDIT_LOG);
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
  const entry = {
    timestamp: new Date().toISOString(),
    action,
    ...details
  };
  appendFileSync(AUDIT_LOG, JSON.stringify(entry) + '\n');
}
