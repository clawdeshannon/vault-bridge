import { loadMappings, addMapping, removeMapping } from '../lib/mappings.js';

export function registerMap(program) {
  const map = program.command('map').description('Manage key mappings between local vault and BWS');

  map
    .command('add')
    .description('Create a mapping between local key and BWS secret')
    .requiredOption('--local <key>', 'Local agent-vault key name')
    .requiredOption('--bws-id <id>', 'Bitwarden Secrets Manager secret ID')
    .option('--direction <dir>', 'Sync direction: both, push, pull', 'both')
    .option('--project-id <id>', 'BWS project ID')
    .action((opts) => {
      addMapping({
        localKey: opts.local,
        bwsSecretId: opts.bwsId,
        bwsProjectId: opts.projectId || null,
        syncDirection: opts.direction,
        lastSynced: null
      });
      console.log(`✓ Mapped "${opts.local}" ↔ BWS ${opts.bwsId} (${opts.direction})`);
    });

  map
    .command('list')
    .description('Show all mappings (values are never shown)')
    .action(() => {
      const data = loadMappings();
      if (!data.mappings.length) {
        console.log('No mappings configured. Use: vault-bridge map add --local <key> --bws-id <id>');
        return;
      }
      console.log('Key Mappings:\n');
      for (const m of data.mappings) {
        const synced = m.lastSynced ? new Date(m.lastSynced).toLocaleString() : 'never';
        console.log(`  ${m.localKey}`);
        console.log(`    BWS ID:    ${m.bwsSecretId || '(not set)'}`);
        console.log(`    Direction: ${m.syncDirection}`);
        console.log(`    Synced:    ${synced}\n`);
      }
    });

  map
    .command('remove')
    .description('Remove a mapping')
    .requiredOption('--local <key>', 'Local key to unmap')
    .action((opts) => {
      if (removeMapping(opts.local)) {
        console.log(`✓ Removed mapping for "${opts.local}"`);
      } else {
        console.log(`No mapping found for "${opts.local}"`);
      }
    });
}
