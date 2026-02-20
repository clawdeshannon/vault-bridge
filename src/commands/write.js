import * as agentVault from '../lib/agent-vault.js';

export function registerWrite(program) {
  program
    .command('write <file>')
    .description('Write file replacing placeholders with real values')
    .requiredOption('--content <content>', 'Content to write')
    .action((file, opts) => {
      try {
        agentVault.write(file, opts.content);
        console.log(`✓ Written to ${file}`);
      } catch (err) {
        console.error(`Error: ${err.message}`);
        process.exitCode = 1;
      }
    });
}
