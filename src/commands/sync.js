import { loadMappings, saveMappings } from '../lib/mappings.js';
import * as agentVault from '../lib/agent-vault.js';
import * as bws from '../lib/bws.js';
import { log as audit } from '../lib/audit.js';

function pushKey(mapping) {
  const value = agentVault.get(mapping.localKey, { reveal: true });
  if (!value) throw new Error(`Local key "${mapping.localKey}" not found or empty`);

  if (mapping.bwsSecretId) {
    bws.editSecret(mapping.bwsSecretId, { value });
    console.log(`  ✓ Pushed ${mapping.localKey} → BWS ${mapping.bwsSecretId}`);
  } else {
    const projectId = mapping.bwsProjectId || loadMappings().settings.defaultProjectId;
    if (!projectId) throw new Error(`No project ID for "${mapping.localKey}". Use --project-id or set default.`);
    const created = bws.createSecret(projectId, mapping.localKey, value);
    mapping.bwsSecretId = created.id;
    console.log(`  ✓ Created BWS secret for ${mapping.localKey} (${created.id})`);
  }
  mapping.lastSynced = new Date().toISOString();
  audit('push', { key: mapping.localKey, bwsId: mapping.bwsSecretId });
}

function pullKey(mapping) {
  if (!mapping.bwsSecretId) throw new Error(`No BWS secret ID for "${mapping.localKey}"`);
  const secret = bws.getSecret(mapping.bwsSecretId);
  agentVault.set(mapping.localKey, secret.value);
  mapping.lastSynced = new Date().toISOString();
  console.log(`  ✓ Pulled BWS ${mapping.bwsSecretId} → ${mapping.localKey}`);
  audit('pull', { key: mapping.localKey, bwsId: mapping.bwsSecretId });
}

function withRetry(fn) {
  try {
    fn();
  } catch (err) {
    console.error(`  ⚠ Retrying... (${err.message})`);
    try { fn(); } catch (err2) {
      throw err2;
    }
  }
}

function getTargetMappings(key, all) {
  const data = loadMappings();
  if (key) {
    const m = data.mappings.find(m => m.localKey === key);
    if (!m) { console.error(`No mapping found for "${key}"`); process.exitCode = 1; return []; }
    return [m];
  }
  if (all) return data.mappings;
  console.error('Specify --key <name> or --all');
  process.exitCode = 1;
  return [];
}

export function registerSync(program) {
  const sync = program.command('sync').description('Sync secrets between local vault and BWS');

  sync
    .command('push')
    .description('Push local secrets to Bitwarden Secrets Manager')
    .option('--key <name>', 'Specific key to push')
    .option('--all', 'Push all mapped keys')
    .option('--project-id <id>', 'BWS project ID for new secrets')
    .action((opts) => {
      const targets = getTargetMappings(opts.key, opts.all);
      if (!targets.length) return;
      const data = loadMappings();
      console.log('Pushing to BWS...');
      for (const m of targets) {
        try {
          if (m.syncDirection === 'pull') { console.log(`  ⏭ Skipping ${m.localKey} (pull-only)`); continue; }
          if (opts.projectId && !m.bwsProjectId) m.bwsProjectId = opts.projectId;
          withRetry(() => pushKey(m));
        } catch (err) { console.error(`  ✗ ${m.localKey}: ${err.message}`); process.exitCode = 1; }
      }
      saveMappings(data);
    });

  sync
    .command('pull')
    .description('Pull secrets from Bitwarden to local vault')
    .option('--key <name>', 'Specific key to pull')
    .option('--all', 'Pull all mapped keys')
    .action((opts) => {
      const targets = getTargetMappings(opts.key, opts.all);
      if (!targets.length) return;
      const data = loadMappings();
      console.log('Pulling from BWS...');
      for (const m of targets) {
        try {
          if (m.syncDirection === 'push') { console.log(`  ⏭ Skipping ${m.localKey} (push-only)`); continue; }
          withRetry(() => pullKey(m));
        } catch (err) { console.error(`  ✗ ${m.localKey}: ${err.message}`); process.exitCode = 1; }
      }
      saveMappings(data);
    });

  sync
    .command('both')
    .description('Bi-directional sync with conflict resolution')
    .option('--strategy <strategy>', 'Conflict resolution: local-wins, remote-wins, newest', '')
    .action((opts) => {
      const data = loadMappings();
      const strategy = opts.strategy || data.settings.syncStrategy || 'local-wins';
      console.log(`Bi-directional sync (strategy: ${strategy})...\n`);

      for (const m of data.mappings) {
        try {
          if (m.syncDirection === 'push') { withRetry(() => pushKey(m)); continue; }
          if (m.syncDirection === 'pull') { withRetry(() => pullKey(m)); continue; }
          // both: use strategy
          if (strategy === 'local-wins') {
            withRetry(() => pushKey(m));
          } else if (strategy === 'remote-wins') {
            withRetry(() => pullKey(m));
          } else {
            // newest: default to local-wins (timestamp comparison would need BWS metadata)
            withRetry(() => pushKey(m));
          }
        } catch (err) { console.error(`  ✗ ${m.localKey}: ${err.message}`); process.exitCode = 1; }
      }
      saveMappings(data);
    });
}
