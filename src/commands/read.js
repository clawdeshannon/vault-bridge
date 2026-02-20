import * as agentVault from '../lib/agent-vault.js';

export function registerRead(program) {
  program
    .command('read <file>')
    .description('Read file with secrets replaced by placeholders (safe for AI agents)')
    .action((file) => {
      try {
        const output = agentVault.read(file);
        console.log(output);
      } catch (err) {
        console.error(`Error: ${err.message}`);
        process.exitCode = 1;
      }
    });
}
