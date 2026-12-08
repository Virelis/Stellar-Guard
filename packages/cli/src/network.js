/**
 * Network configuration and read-only Soroban contract access for the CLI.
 *
 * Reads are done by simulating a contract call against Soroban RPC, so no
 * secret key, funded account or transaction fee is needed.
 */

const path = require("path");
const fs = require("fs");

const DEFAULT_TESTNET_CONTRACT_ID = "CCM2U2RWZVKISBKOAUBCTSYA63GIYAVC4RRBZU4Q5KKY5ZOYN45LFYN4";

function loadNetworks() {
  const file = path.resolve(
    __dirname,
    "..",
    "..",
    "..",
    "contracts",
    "freeze-governance",
    "networks.json"
  );
  try {
    return JSON.parse(fs.readFileSync(file, "utf-8")).networks;
  } catch {
    // Fallback when the CLI is installed outside the monorepo.
    return {
      testnet: {
        rpcUrl: "https://soroban-testnet.stellar.org",
        networkPassphrase: "Test SDF Network ; September 2015",
      },
    };
  }
}

function getFlag(args, name) {
  const i = args.indexOf(name);
  return i >= 0 && i + 1 < args.length ? args[i + 1] : undefined;
}

/**
 * Resolve network, RPC URL, passphrase and contract ID from flags and env vars.
 * Precedence: CLI flag > environment variable > networks.json / built-in default.
 */
function resolveNetwork(args = []) {
  const name = getFlag(args, "--network") || process.env.STELLAR_NETWORK || "testnet";
  const networks = loadNetworks();
  const net = networks[name];
  if (!net) {
    throw new Error(
      `Unknown network '${name}'. Expected one of: ${Object.keys(networks).join(", ")}`
    );
  }

  const contractId =
    getFlag(args, "--contract") ||
    process.env.FREEZE_CONTRACT_ID ||
    (name === "testnet" ? DEFAULT_TESTNET_CONTRACT_ID : undefined);

  if (!contractId) {
    throw new Error(
      `No contract ID for network '${name}'. Pass --contract <C...> or set FREEZE_CONTRACT_ID.`
    );
  }

  return {
    name,
    rpcUrl: getFlag(args, "--rpc") || process.env.SOROBAN_RPC_URL || net.rpcUrl,
    networkPassphrase: net.networkPassphrase,
    contractId,
  };
}

/**
 * Simulate a read-only contract call and return the decoded native value.
 *
 * Uses raw JSON-RPC instead of SorobanRpc.Server: the pinned SDK (11.x) cannot
 * parse the full simulateTransaction response from current protocol versions,
 * but it can still build the transaction and decode the returned ScVal.
 */
async function readContract(
  net,
  method,
  { sdk = require("@stellar/stellar-sdk"), fetchFn = fetch } = {}
) {
  const { Contract, TransactionBuilder, Account, Keypair, BASE_FEE, scValToNative, xdr } = sdk;

  // Simulation does not check the source account, so a throwaway key works.
  const source = new Account(Keypair.random().publicKey(), "0");
  const tx = new TransactionBuilder(source, {
    fee: BASE_FEE,
    networkPassphrase: net.networkPassphrase,
  })
    .addOperation(new Contract(net.contractId).call(method))
    .setTimeout(30)
    .build();

  const res = await fetchFn(net.rpcUrl, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: 1,
      method: "simulateTransaction",
      params: { transaction: tx.toXDR() },
    }),
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`RPC ${net.rpcUrl} returned HTTP ${res.status}`);

  const body = await res.json();
  if (body.error) throw new Error(`${method}: ${body.error.message || JSON.stringify(body.error)}`);
  if (body.result.error) throw new Error(`${method} simulation failed: ${body.result.error}`);

  const retval = body.result.results && body.result.results[0] && body.result.results[0].xdr;
  if (!retval) throw new Error(`${method} returned no result`);
  return scValToNative(xdr.ScVal.fromXDR(retval, "base64"));
}

module.exports = { resolveNetwork, readContract, getFlag, DEFAULT_TESTNET_CONTRACT_ID };
