import { homedir } from 'os';
import { join } from 'path';

export const CONFIG_DIR = join(homedir(), '.vault-bridge');
export const MAPPINGS_FILE = join(CONFIG_DIR, 'mappings.json');
export const AUDIT_LOG = join(CONFIG_DIR, 'audit.log');

export const DEFAULT_MAPPINGS = {
  mappings: [],
  settings: {
    defaultProjectId: null,
    syncStrategy: 'local-wins',
    autoSync: false
  }
};
