# vault-bridge

Bridge [agent-vault](https://github.com/botiverse/agent-vault) (local secret storage for AI agent safety) with [Bitwarden Secrets Manager](https://bitwarden.com/products/secrets-manager/) (cloud secret management).

**AI agents see placeholders, humans get real values, secrets sync between local and cloud.**

## Setup

```bash
# Prerequisites
npm install -g @botiverse/agent-vault
# Install bws CLI: https://bitwarden.com/help/secrets-manager-cli/

# Install vault-bridge
cd projects/vault-bridge && npm install && npm link

# Initialize
vault-bridge init

# Store your BWS access token
agent-vault set bws-access-token
```

## Usage

### For AI agents (safe — only sees placeholders)

```bash
vault-bridge read config.env          # Read file with secrets as placeholders
vault-bridge write config.env --content 'API_KEY={{openai-api-key}}'
vault-bridge has openai-api-key       # Check if key exists
```

### Mapping local keys to BWS secrets

```bash
vault-bridge map add --local openai-api-key --bws-id bwa_abc123
vault-bridge map add --local db-password --bws-id bwa_def456 --direction push
vault-bridge map list
vault-bridge map remove --local old-key
```

### Syncing

```bash
vault-bridge sync push --all          # Push all mapped keys to BWS
vault-bridge sync pull --key db-pass  # Pull specific key from BWS
vault-bridge sync both --strategy local-wins  # Bi-directional sync
```

### Status & listing

```bash
vault-bridge status                   # Sync status for all mappings
vault-bridge list                     # All keys across both systems
```

## Configuration

Stored in `~/.vault-bridge/mappings.json`. Settings:

- **defaultProjectId** — BWS project for new secrets
- **syncStrategy** — `local-wins` | `remote-wins` | `newest`
- **autoSync** — not yet implemented

## Security

- BWS token stored encrypted in agent-vault
- Token only retrieved internally for sync operations
- AI agents never see real secret values
- Audit log at `~/.vault-bridge/audit.log`
