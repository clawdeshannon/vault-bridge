import { existsSync, mkdirSync, writeFileSync } from 'fs';
import { CONFIG_DIR, MAPPINGS_FILE, DEFAULT_MAPPINGS } from '../lib/config.js';
import * as agentVault from '../lib/agent-vault.js';
import * as bws from '../lib/bws.js';

export function registerInit(program) {
  program
    .command('init')
    .description('Initialize vault-bridge configuration')
    .action(() => {
      console.log('Initializing vault-bridge...\n');

      // Check prerequisites
      const avOk = agentVault.isInstalled();
      console.log(`  agent-vault: ${avOk ? '✓ installed' : '✗ not found — install with: npm i -g @botiverse/agent-vault'}`);

      const bwsOk = bws.isInstalled();
      console.log(`  bws:         ${bwsOk ? '✓ installed' : '✗ not found — install from: https://bitwarden.com/help/secrets-manager-cli/'}`);

      // Create config dir
      if (!existsSync(CONFIG_DIR)) {
        mkdirSync(CONFIG_DIR, { recursive: true });
        console.log(`\n  Created ${CONFIG_DIR}`);
      }

      // Create mappings file
      if (!existsSync(MAPPINGS_FILE)) {
        writeFileSync(MAPPINGS_FILE, JSON.stringify(DEFAULT_MAPPINGS, null, 2) + '\n');
        console.log(`  Created ${MAPPINGS_FILE}`);
      } else {
        console.log(`\n  ${MAPPINGS_FILE} already exists`);
      }

      console.log('\n✓ vault-bridge initialized');

      if (!avOk || !bwsOk) {
        process.exitCode = 1;
        console.log('\n⚠ Install missing prerequisites before using sync commands.');
      }
    });
}
