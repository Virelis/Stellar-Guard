/**
 * stellar-guard status command
 *
 * Reads live governance state from the deployed freeze-governance contract
 * via Soroban RPC simulation. Pass --mock for offline sample output.
 */

const { resolveNetwork, readContract } = require("../network");

const MOCK_STATUS = {
  source: "mock",
  network: "testnet",
  contractAddress: "CAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD2KM",
  quorumThreshold: 2,
  activeAdminsCount: 3,
  admins: [
    "GA7QYNF7SOWQ3GLR2BGMZEHXAVIRZA4KVWLTJJFC7MGXUA74P7UJVAAA",
    "GBNDL7H7L5B2M77EQV6W32R3W6K47D2P25G5CVL45C4QZQ3R6T2QBAAA",
    "GC3K5B632KM5L4XQOAZ3W2K4D2P25G5CVL45C4QZQ3R6T2QBAAAMCAAA",
  ],
  paused: false,
  activeProposals: 1,
  frozenAccounts: 4,
  timelockDelaySeconds: 0,
};

async function fetchStatus(net, read = readContract) {
  const [info, admins] = await Promise.all([
    read(net, "get_governance_info"),
    read(net, "get_admins"),
  ]);
  return {
    source: "chain",
    network: net.name,
    rpcUrl: net.rpcUrl,
    contractAddress: net.contractId,
    quorumThreshold: Number(info.quorum),
    activeAdminsCount: Number(info.admin_count),
    admins: admins.map(String),
    paused: Boolean(info.is_paused),
    activeProposals: Number(info.active_proposal_count),
    frozenAccounts: Number(info.frozen_accounts_count),
    timelockDelaySeconds: Number(info.timelock_delay),
  };
}

function print(status) {
  const pct = status.activeAdminsCount
    ? Math.round((status.quorumThreshold / status.activeAdminsCount) * 100)
    : 0;
  console.log("==================================================");
  console.log(" Stellar-Guard On-Chain Governance Status");
  if (status.source === "mock") console.log(" (MOCK DATA - not read from the network)");
  console.log("==================================================");
  console.log(` Network:            ${status.network.toUpperCase()}`);
  console.log(` Contract:           ${status.contractAddress}`);
  console.log(
    ` Quorum:             ${status.quorumThreshold} of ${status.activeAdminsCount} admins (${pct}%)`
  );
  console.log(` Paused:             ${status.paused ? "YES" : "no"}`);
  console.log(` Active proposals:   ${status.activeProposals}`);
  console.log(` Frozen accounts:    ${status.frozenAccounts}`);
  console.log(` Timelock delay:     ${status.timelockDelaySeconds}s`);
  console.log("--------------------------------------------------");
  console.log(" Admins:");
  for (const admin of status.admins) console.log(`  - ${admin}`);
  console.log("==================================================");
}

async function handleStatus(args = [], read = readContract) {
  const isJson = args.includes("--json");
  let status;

  if (args.includes("--mock")) {
    status = MOCK_STATUS;
  } else {
    try {
      status = await fetchStatus(resolveNetwork(args), read);
    } catch (err) {
      console.error(`Failed to read contract state: ${err.message}`);
      console.error(
        "Use --rpc <url> or --contract <id> to override, or --mock for offline sample output."
      );
      process.exitCode = 1;
      return;
    }
  }

  if (isJson) console.log(JSON.stringify(status, null, 2));
  else print(status);
}

module.exports = { handleStatus, fetchStatus, MOCK_STATUS };
