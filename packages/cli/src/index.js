/**
 * Stellar-Guard Enterprise CLI Command Dispatcher
 */

const args = process.argv.slice(2);
const command = args[0];

function printHelp() {
  console.log(`
Stellar-Guard Enterprise CLI (v1.0.0)
CAP-0077 Quorum Freeze & RWA Asset Protection on Stellar

USAGE:
  stellar-guard <command> [options]

COMMANDS:
  status                   Read live governance state from the deployed contract
  propose <target> <asset> Build the signed-invoke command for a freeze proposal
  vote <target> <asset>    Build the signed-invoke command for a vote (--reject to vote against)
  inspect <targetAddress>  Inspect account risk score and trustline status (sample data)
  version                  Display version information
  help                     Display this help menu

OPTIONS:
  --network <name>         Target network: testnet | futurenet | mainnet | local (default: testnet)
  --contract <id>          Contract ID (default: FREEZE_CONTRACT_ID, or the testnet deployment)
  --rpc <url>              Custom Soroban RPC URL (default: SOROBAN_RPC_URL or networks.json)
  --issuer <G...>          Asset issuer (propose / vote)
  --evidence <hash>        Evidence hash or IPFS URI (propose)
  --source <identity>      Stellar CLI identity that signs (propose / vote)
  --mock                   Print sample data instead of reading the network (status)
  --json                   Output results in structured JSON format
`);
}

function runSafely(fn) {
  try {
    fn();
  } catch (err) {
    console.error(err.message);
    process.exitCode = 1;
  }
}

function run() {
  if (!command || command === "help" || command === "--help" || command === "-h") {
    printHelp();
    process.exit(0);
  }

  if (command === "version" || command === "--version" || command === "-v") {
    console.log("stellar-guard v1.0.0");
    process.exit(0);
  }

  switch (command) {
    case "status": {
      const { handleStatus } = require("./commands/status");
      handleStatus(args.slice(1)).catch((err) => {
        console.error(err.message);
        process.exitCode = 1;
      });
      break;
    }
    case "propose": {
      const { handlePropose } = require("./commands/propose");
      runSafely(() => handlePropose(args.slice(1)));
      break;
    }
    case "vote": {
      const { handleVote } = require("./commands/vote");
      runSafely(() => handleVote(args.slice(1)));
      break;
    }
    case "inspect": {
      const { handleInspect } = require("./commands/inspect");
      handleInspect(args.slice(1));
      break;
    }
    default: {
      console.error(
        `Unknown command: '${command}'. Run 'stellar-guard help' for available commands.`
      );
      process.exit(1);
    }
  }
}

if (require.main === module) {
  run();
}

module.exports = { run, printHelp };
