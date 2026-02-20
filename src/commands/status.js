import { loadMappings } from '../lib/mappings.js';
import * as agentVault from '../lib/agent-vault.js';
import * as bws from '../lib/bws.js';

export function registerStatus(program) {
  program
    .command('status')
    .description('Show sync status for all mapped keys')
    .action(() => {
      const data = loadMappings();
      console.log('Vault Bridge Status\n');
      console.log(`  Mappings:      ${data.mappings.length}`);
      console.log(`  Sync strategy: ${data.settings.syncStrategy}`);
      console.log(`  Default proj:  ${data.settings.defaultProjectId || '(not set)'}`);
      console.log(`  Auto-sync:     ${data.settings.autoSync}\n`);

      if (!data.mappings.length) {
        console.log('No mappings. Run: vault-bridge map add --local <key> --bws-id <id>');
        return;
      }

      for (const m of data.mappings) {
        const synced = m.lastSynced ? new Date(m.lastSynced).toLocaleString() : 'never';
        const localExists = agentVault.has(m.localKey);
        console.log(`  ${m.localKey}`);
        console.log(`    Local:     ${localExists ? '✓ exists' : '✗ missing'}`);
        console.log(`    BWS ID:    ${m.bwsSecretId || '(not set)'}`);
        console.log(`    Direction: ${m.syncDirection}`);
        console.log(`    Synced:    ${synced}\n`);
      }
    });

  program
    .command('has <key>')
    .description('Check if a key exists in local vault')
    .action((key) => {
      if (agentVault.has(key)) {
        console.log(`✓ "${key}" exists in local vault`);
      } else {
        console.log(`✗ "${key}" not found in local vault`);
        process.exitCode = 1;
      }
    });

  program
    .command('list')
    .description('List all keys across both systems')
    .action(() => {
      console.log('Local vault keys:');
      try {
        const localKeys = agentVault.list();
        console.log(localKeys ? localKeys.split('\n').map(k => `  ${k}`).join('\n') : '  (empty)');
      } catch { console.log('  (unable to list)'); }

      const data = loadMappings();
      if (data.mappings.length) {
        console.log('\nMapped keys:');
        for (const m of data.mappings) {
          console.log(`  ${m.localKey} ↔ ${m.bwsSecretId || '(no BWS ID)'}`);
        }
      }

      console.log('\nRemote BWS secrets:');
      try {
        const secrets = bws.listSecrets();
        if (secrets.length) {
          const mapped = new Set(data.mappings.map(m => m.bwsSecretId));
          for (const s of secrets) {
            const status = mapped.has(s.id) ? 'mapped' : 'unmapped';
            console.log(`  ${s.key} (${s.id}) [${status}]`);
          }
        } else { console.log('  (empty)'); }
      } catch (err) { console.log(`  (unable to list: ${err.message})`); }
    });
}
