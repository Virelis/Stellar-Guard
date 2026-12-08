# Stellar-Guard CLI Reference

`packages/cli` is a small command-line tool for operators. It reads governance state straight from the freeze-governance contract and builds the `stellar contract invoke` calls for proposals and votes.

The CLI never asks for or stores secret keys. Write commands print an unsigned command; you sign and submit it with your own [Stellar CLI](https://developers.stellar.org/docs/tools/cli) identity (or use the dashboard with Freighter).

## Installation

The package is not published to npm yet. Run it from the monorepo:

```bash
npm install
node packages/cli/bin/stellar-guard help

# optional
alias stellar-guard="node packages/cli/bin/stellar-guard"
```

## Choosing a network

| Flag                | Env var              | Default                                                                       |
| ------------------- | -------------------- | ----------------------------------------------------------------------------- |
| `--network <name>`  | `STELLAR_NETWORK`    | `testnet` (also `futurenet`, `mainnet`, `local`)                              |
| `--contract <C...>` | `FREEZE_CONTRACT_ID` | testnet deployment `CCM2U2RWZVKISBKOAUBCTSYA63GIYAVC4RRBZU4Q5KKY5ZOYN45LFYN4` |
| `--rpc <url>`       | `SOROBAN_RPC_URL`    | from `contracts/freeze-governance/networks.json`                              |

Flags take precedence over environment variables.

## Commands

### `stellar-guard status`

Simulates `get_governance_info` and `get_admins` against Soroban RPC and prints quorum, admins, pause state, active proposals, frozen accounts and timelock delay. No account or fee is needed.

```bash
stellar-guard status
stellar-guard status --json
stellar-guard status --network local --contract C...
stellar-guard status --mock      # offline sample data, marked "source": "mock"
```

Exits with code 1 and a readable message if the RPC is unreachable or the contract call fails.

### `stellar-guard propose <target> <assetCode>`

Builds a `propose_freeze` invocation.

```bash
stellar-guard propose G...TARGET USDC --issuer G...ISSUER --evidence ipfs://Qm... --source my-admin
```

Required: `--issuer`, `--evidence`. `--source` is the Stellar CLI identity that signs (defaults to a placeholder).

### `stellar-guard vote <target> <assetCode>`

Builds a `vote_freeze` invocation. Proposals are keyed on-chain by asset code and target, so there is no separate proposal ID.

```bash
stellar-guard vote G...TARGET USDC --issuer G...ISSUER --source my-admin
stellar-guard vote G...TARGET USDC --reject --source my-admin   # vote_against
```

### `stellar-guard inspect <targetAddress>`

Prints a sample risk report for an address. This command still uses sample data and does not query the network.

### `--json`

Every command accepts `--json` for machine-readable output.
