<div align="center">

# ⚡ Stellar-Guard

### CAP-0077 Multi-Signature Freeze Governance for Stellar

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=for-the-badge)](LICENSE)
[![Stellar Testnet](https://img.shields.io/badge/Stellar-Testnet-7B2FBE?style=for-the-badge&logo=stellar&logoColor=white)](https://stellar.expert/explorer/testnet/contract/CCM2U2RWZVKISBKOAUBCTSYA63GIYAVC4RRBZU4Q5KKY5ZOYN45LFYN4)
[![Next.js](https://img.shields.io/badge/Next.js-14-black?style=for-the-badge&logo=next.js&logoColor=white)](https://stellar-guard-frontend.vercel.app)
[![Soroban](https://img.shields.io/badge/Soroban-Rust-orange?style=for-the-badge&logo=rust&logoColor=white)](https://soroban.stellar.org)
[![Live Demo](https://img.shields.io/badge/Live_Demo-stellar--guard--frontend.vercel.app-6366f1?style=for-the-badge&logo=vercel&logoColor=white)](https://stellar-guard-frontend.vercel.app)
[![CAP-0077](https://img.shields.io/badge/CAP--0077-Compliant-22d3ee?style=for-the-badge)](docs/CAP_0077_QUARANTINE_SPEC.md)
[![Contract CI](https://img.shields.io/github/actions/workflow/status/Virelis/Stellar-Guard/contract-ci.yml?branch=main&label=Contract%20CI&style=for-the-badge&logo=rust)](https://github.com/Virelis/Stellar-Guard/actions/workflows/contract-ci.yml)
[![Frontend CI](https://img.shields.io/github/actions/workflow/status/Virelis/Stellar-Guard/frontend-deploy.yml?branch=main&label=Frontend%20CI&style=for-the-badge&logo=next.js)](https://github.com/Virelis/Stellar-Guard/actions/workflows/frontend-deploy.yml)
[![Docker Compose](https://img.shields.io/badge/Docker-Compose-2496ED?style=for-the-badge&logo=docker&logoColor=white)](docker-compose.yml)

**On-chain, multi-signature asset freeze governance — built for institutional compliance on the Stellar network.**

[🚀 Live Dashboard](https://stellar-guard-frontend.vercel.app) · [📖 Whitepaper](docs/WHITEPAPER.md) · [🏗️ Architecture](docs/ARCHITECTURE.md) · [🔐 Threat Model](docs/THREAT_MODEL.md) · [📋 CAP-0077 Spec](docs/CAP_0077_QUARANTINE_SPEC.md)

</div>

---

## 📌 The Problem

Crypto-asset service operators on Stellar face a critical compliance gap: **there is no standard, auditable, decentralized mechanism to freeze assets** suspected of AML violations. Existing approaches rely on:

- Centralized admin keys with no multi-party oversight
- Off-chain manual processes that leave no on-chain audit trail
- No quorum requirement — a single compromised key can freeze any asset

The result is a system that is either too slow (compliance teams waiting on single signers) or too dangerous (unilateral freeze power creates insider-threat risk).

## 💡 The Solution

**Stellar-Guard** implements [CAP-0077](docs/CAP_0077_QUARANTINE_SPEC.md) — a Soroban smart contract that enforces **quorum-based, timelocked, multi-signature governance** over asset freeze operations. Every proposal is:

- Submitted on-chain with cryptographically-bound IPFS forensic evidence
- Voted on by an authorized signer committee
- Executed only after ≥66% quorum is reached and a timelock window passes
- Permanently recorded in a full, exportable audit trail

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                        STELLAR-GUARD SYSTEM                         │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│   ┌──────────────────┐         ┌──────────────────────────────┐    │
│   │  Operator Browser │         │       Freighter Wallet       │    │
│   │  (Next.js 14 UI)  │◄───────►│   (SEP-0010 WebAuth / Tx)   │    │
│   └────────┬─────────┘         └──────────────────────────────┘    │
│            │  REST + SSE                                            │
│   ┌────────▼─────────────────────────────────────────────────┐     │
│   │              Express / Node.js Backend                    │     │
│   │  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌─────────┐  │     │
│   │  │  RBAC    │  │  AML     │  │  Audit   │  │Prometheus│  │     │
│   │  │  Auth    │  │  Scoring │  │  Logger  │  │ Metrics  │  │     │
│   │  └──────────┘  └──────────┘  └──────────┘  └─────────┘  │     │
│   │  ┌──────────────────────┐    ┌─────────────────────────┐ │     │
│   │  │   SQLite (Audit DB)  │    │   IPFS Evidence Store   │ │     │
│   │  └──────────────────────┘    └─────────────────────────┘ │     │
│   └────────────────────────┬─────────────────────────────────┘     │
│                             │  Horizon RPC                          │
│   ┌─────────────────────────▼─────────────────────────────────┐    │
│   │              Soroban Smart Contract (WASM)                 │    │
│   │                                                            │    │
│   │  propose_freeze() ──► vote() ──► execute_freeze()         │    │
│   │  revoke_freeze()  ──► get_proposal() ──► get_quorum()     │    │
│   │                                                            │    │
│   │  CCM2U2RWZVKISBKOAUBCTSYA63GIYAVC4RRBZU4Q5KKY5ZOYN45LFYN4│    │
│   └────────────────────────────────────────────────────────────┘    │
│                         Stellar Testnet                             │
└─────────────────────────────────────────────────────────────────────┘
```

---

## ✨ Features

| Feature                          | Description                                                               |
| -------------------------------- | ------------------------------------------------------------------------- |
| 🔐 **CAP-0077 Quarantine**       | Propose, vote, and execute quorum-based asset freezes entirely on-chain   |
| 🗳️ **Dynamic Quorum (≥66%)**     | Configurable multi-sig threshold — no single point of freeze authority    |
| ⏱️ **Timelocked Execution**      | Mandatory delay between quorum and execution, preventing rushed freezes   |
| 🔏 **RBAC**                      | Role-based access control with operator, signer, auditor, and admin tiers |
| 🧾 **IPFS Evidence**             | Every proposal cryptographically binds IPFS-hosted forensic evidence docs |
| 🤖 **AML Risk Scoring**          | Automated risk engine flags addresses before proposals are submitted      |
| 📊 **Full Audit Trail**          | Immutable, exportable audit log with PDF export for regulators            |
| 🛡️ **SEP-0010 WebAuth**          | Stellar standard authentication — no passwords stored                     |
| 📜 **SEP-0008 Regulated Assets** | Full regulated asset lifecycle compliance                                 |
| 💼 **Freighter Wallet**          | Native browser wallet integration for signing governance transactions     |
| 📡 **Live Monitoring**           | Real-time SSE feed, Prometheus metrics endpoint, Winston structured logs  |
| 📱 **Mobile-Ready**              | Responsive operator dashboard works on any device                         |

---

## 📸 Screenshots

<div align="center">

### Operator Dashboard

![Stellar-Guard Dashboard](docs/screenshots/dashboard.svg)

### Mobile View

![Stellar-Guard Mobile](docs/screenshots/mobile_view.svg)

</div>

---

## 🚀 Quickstart

### Option A — Docker Compose (Recommended)

```bash
# Clone the repository
git clone https://github.com/Virelis/Stellar-Guard.git
cd Stellar-Guard

# Copy environment template
cp backend/.env.example backend/.env
# Edit backend/.env with your Stellar keypair and configuration

# Start everything (dashboard + backend + SQLite)
docker compose up -d

# Dashboard: http://localhost:3000
# Backend API: http://localhost:4000
# Local Stellar quickstart (Horizon + Soroban RPC): http://localhost:8000
# Prometheus metrics: http://localhost:4000/metrics
```

### Option B — Manual Setup

#### Prerequisites

- Node.js ≥ 22
- Rust + `cargo` (for contract builds)
- Stellar CLI (`stellar`) ≥ 21
- [Freighter Wallet](https://freighter.app) browser extension

#### 1. Install dependencies

```bash
# Install workspace dependencies from root
npm install

# Or per package:
cd backend && npm install
cd ../frontend && npm install
```

#### 2. Configure environment

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
```

| Variable             | Description                                                |
| -------------------- | ---------------------------------------------------------- |
| `STELLAR_NETWORK`    | `testnet` or `mainnet`                                     |
| `FREEZE_CONTRACT_ID` | `CCM2U2RWZVKISBKOAUBCTSYA63GIYAVC4RRBZU4Q5KKY5ZOYN45LFYN4` |
| `SERVER_SIGNING_KEY` | Your Stellar server signing secret key (for SEP-0010)      |
| `JWT_SECRET`         | Secret for JWT session tokens (≥ 32 chars)                 |
| `ADMIN_WALLETS`      | Comma-separated Stellar public keys with admin privileges  |

#### 3. Start the backend

```bash
cd backend
npm run dev
# API running at http://localhost:4000
```

#### 4. Start the dashboard

```bash
cd frontend
npm run dev
# Dashboard running at http://localhost:3000
```

---

## 🖥️ CLI Tool

The CLI lives in [`packages/cli`](packages/cli) and runs from the monorepo (it is not published to npm yet). It never holds secret keys: read commands query the contract directly, and write commands print the exact `stellar contract invoke` call for you to sign with your own Stellar CLI identity.

```bash
npm install
alias stellar-guard="node packages/cli/bin/stellar-guard"

# Read live governance state from the testnet contract (quorum, admins, paused, counts)
stellar-guard status
stellar-guard status --json

# Build the invoke command for a freeze proposal
stellar-guard propose GDKIJJIKXLOM2NRMPNQZUUYK24ZPVFC6426GZAEP3KUK6BUCKFOO7ZSN USDC \
  --issuer GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5 \
  --evidence ipfs://QmXf3bKvRzQp9x2n1oEvYG7VkPBspDdCLEnFDMkqE8y9Wz \
  --source my-admin

# Build the invoke command for a vote (add --reject to vote against)
stellar-guard vote GDKIJJIKXLOM2NRMPNQZUUYK24ZPVFC6426GZAEP3KUK6BUCKFOO7ZSN USDC \
  --issuer GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5 --source my-admin
```

Use `--network`, `--contract` and `--rpc` (or `STELLAR_NETWORK`, `FREEZE_CONTRACT_ID`, `SOROBAN_RPC_URL`) to target another deployment. See [docs/CLI_REFERENCE.md](docs/CLI_REFERENCE.md).

---

## 🌐 Live Deployment

| Component              | Network             | Address / URL                                                                                                                    |
| ---------------------- | ------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| **Soroban Contract**   | Stellar Testnet     | [`CCM2U2RW...LFYN4`](https://stellar.expert/explorer/testnet/contract/CCM2U2RWZVKISBKOAUBCTSYA63GIYAVC4RRBZU4Q5KKY5ZOYN45LFYN4)  |
| **Operator Dashboard** | Vercel (Production) | [stellar-guard-frontend.vercel.app](https://stellar-guard-frontend.vercel.app)                                                   |
| **Alt URL**            | Vercel (Production) | [stellar-guard-omolobamoyinoluwa-maxs-projects.vercel.app](https://stellar-guard-omolobamoyinoluwa-maxs-projects.vercel.app)     |
| **Contract WASM Hash** | —                   | `e2a544b76cfc3c002357f081c39a7af26a5c242bde8f06fec82f4d534be6b42f`                                                               |
| **WASM Size**          | —                   | 43.49 KB                                                                                                                         |
| **Init Transaction**   | Testnet             | [`bc20cb27...88b9`](https://stellar.expert/explorer/testnet/tx/bc20cb27a8dd0e21ea09d1da8ebeb77acace19b9b81f72397c112e9c228288b9) |

---

## 🔧 Tech Stack

| Layer                   | Technology                                                 |
| ----------------------- | ---------------------------------------------------------- |
| **Smart Contract**      | Soroban (Rust), Stellar Testnet                            |
| **Frontend**            | Next.js 14, TypeScript, Tailwind CSS, Glassmorphism UI     |
| **Backend**             | Express.js, Node.js, SQLite, Winston, Prometheus           |
| **Authentication**      | SEP-0010 WebAuth, JWT, Freighter Wallet                    |
| **Asset Standard**      | SEP-0008 Regulated Assets                                  |
| **Governance Protocol** | CAP-0077 Quarantine                                        |
| **Evidence Storage**    | IPFS                                                       |
| **Deployment**          | Vercel (dashboard), Docker Compose (self-hosted)           |
| **CLI**                 | `@stellar-guard/cli` (npm)                                 |
| **Monitoring**          | Prometheus metrics, Winston structured logs, SSE live feed |

---

## 📂 Project Structure

```
stellar-guard/
├── contracts/              # Soroban smart contract suite (Rust)
│   └── freeze-governance/  # CAP-0077 multisig freeze governance contract
│       ├── src/
│       │   ├── lib.rs      # Contract entrypoints & governance state machine
│       │   └── cap0077.rs  # CAP-0077 quarantine adapters & events
│       └── Cargo.toml
├── frontend/               # Next.js 14 operator UI
│   ├── src/
│   │   ├── app/            # App router pages (dashboard, proposals, audit)
│   │   └── components/     # UI, metrics, & Freighter wallet integrations
│   └── package.json
├── backend/                # Express API server
│   ├── src/
│   │   ├── routes/         # Governance, audit, auth, & webhook endpoints
│   │   ├── services/       # IPFS pinning, risk scoring, & audit storage
│   │   └── db/             # SQLite audit trail & schema
│   └── package.json
├── packages/               # Shared monorepo packages
│   └── types/              # TypeScript definitions & Soroban error mappings
├── mobile/                 # Flutter mobile operator client
├── docs/                   # Architecture, threat model, & specifications
├── docker-compose.yml
└── package.json
```

---

## 🛡️ Security

Stellar-Guard is designed with a defense-in-depth approach:

- **No unilateral freeze authority** — all freezes require ≥66% multi-sig quorum
- **Timelock execution** — mandatory delay between vote passage and execution
- **IPFS-bound evidence** — forensic evidence is immutably linked to every proposal; tampering is cryptographically detectable
- **SEP-0010 WebAuth** — authentication is challenge-response signed by your Stellar keypair; no server ever sees your secret key
- **RBAC** — least-privilege role assignments: Auditors can only read; Operators can only propose; Signers can only vote; Admins manage membership
- **On-chain audit trail** — every governance action is recorded on Stellar's ledger and mirrored in the local SQLite audit DB
- **WASM integrity** — the deployed WASM binary is verifiable against the published hash: `e2a544b7...b42f`

### Reporting Vulnerabilities

Please do **not** open public GitHub issues for security vulnerabilities. Email the security team at `security@stellar-guard.io` with the subject line `[SECURITY]`. We aim to acknowledge reports within 48 hours.

See [THREAT_MODEL.md](docs/THREAT_MODEL.md) for a full threat analysis.

---

## 🤝 Contributing

Contributions are welcome! Here's how to get started:

```bash
# Fork and clone
git clone https://github.com/Virelis/Stellar-Guard.git
cd Stellar-Guard

# Install monorepo dependencies
npm install

# Run all test suites
npm test

# Run linter
npm run lint

# Build smart contract (requires Rust + wasm32 target)
cd contracts/freeze-governance && cargo build --target wasm32-unknown-unknown --release
```

### Development Guidelines

- **Smart contract changes** must include unit tests in `contracts/freeze-governance/src/lib.rs`
- **Backend changes** must include integration tests and maintain database schema compatibility
- **Frontend changes** should preserve responsive glassmorphism styles and dark-mode standards
- All PRs require passing CI workflows before merging
- Follow [Conventional Commits](https://www.conventionalcommits.org/) for commit messages

---

## 🌊 Stellar Drips Wave & Community Contributions

Stellar-Guard participates actively in the **Stellar Drips Wave** ecosystem initiative to reward open-source builders.

We welcome community contributors across all project domains:

- **Soroban Smart Contracts**: Quorum formulas, timelock boundaries, and invariant property fuzzing.
- **Frontend & Web3 UI**: Freighter wallet interactions, proposal countdown timers, and accessibility.
- **Backend & Indexer**: Horizon event listeners, structured JSON logging, and webhook dispatching.
- **Mobile Client**: Alert views, biometric signing flows, and push notifications.

To get started, explore active contributor tasks tagged with [`drips-wave`](https://github.com/Virelis/Stellar-Guard/issues?q=is%3Aissue+is%3Aopen+label%3Adrips-wave) in our [GitHub Issues](https://github.com/Virelis/Stellar-Guard/issues). See [CONTRIBUTING.md](CONTRIBUTING.md) for contribution guidelines.

### Branch Strategy

| Branch   | Purpose               |
| -------- | --------------------- |
| `main`   | Production-ready code |
| `feat/*` | Feature branches      |
| `fix/*`  | Bug fix branches      |

---

## 📖 Documentation

| Document                                                        | Description                                               |
| --------------------------------------------------------------- | --------------------------------------------------------- |
| [WHITEPAPER.md](docs/WHITEPAPER.md)                             | Full protocol design rationale and economic model         |
| [ARCHITECTURE.md](docs/ARCHITECTURE.md)                         | Detailed system architecture and component diagrams       |
| [THREAT_MODEL.md](docs/THREAT_MODEL.md)                         | Security threat analysis, attack vectors, and mitigations |
| [CAP_0077_QUARANTINE_SPEC.md](docs/CAP_0077_QUARANTINE_SPEC.md) | CAP-0077 implementation specification                     |

---

## 📄 License

This project is licensed under the **MIT License** — see [LICENSE](LICENSE) for details.

---

<div align="center">

Built with ⚡ on [Stellar](https://stellar.org) · Secured by [Soroban](https://soroban.stellar.org) · Governed by [CAP-0077](docs/CAP_0077_QUARANTINE_SPEC.md) · [Live Dashboard](https://stellar-guard-frontend.vercel.app)

</div>
