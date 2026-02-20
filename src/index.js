#!/usr/bin/env node

import { Command } from 'commander';
import { registerInit } from './commands/init.js';
import { registerRead } from './commands/read.js';
import { registerWrite } from './commands/write.js';
import { registerSync } from './commands/sync.js';
import { registerMap } from './commands/map.js';
import { registerStatus } from './commands/status.js';

const program = new Command();

program
  .name('vault-bridge')
  .description('Bridge agent-vault with Bitwarden Secrets Manager')
  .version('1.0.0');

registerInit(program);
registerRead(program);
registerWrite(program);
registerSync(program);
registerMap(program);
registerStatus(program);

program.parse();
