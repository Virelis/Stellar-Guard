const path = require("path");
const { execFileSync } = require("child_process");

const cliRoot = path.resolve(__dirname, "..", "packages", "cli");
const cliBin = path.join(cliRoot, "bin", "stellar-guard");
const sdk = require(require.resolve("@stellar/stellar-sdk", { paths: [cliRoot] }));
const {
  readContract,
  resolveNetwork,
  DEFAULT_TESTNET_CONTRACT_ID,
} = require("../packages/cli/src/network");
const { fetchStatus } = require("../packages/cli/src/commands/status");

const TARGET = "GDKIJJIKXLOM2NRMPNQZUUYK24ZPVFC6426GZAEP3KUK6BUCKFOO7ZSN";
const ISSUER = "GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5";

function runCli(args) {
  try {
    return {
      code: 0,
      out: execFileSync("node", [cliBin, ...args], { encoding: "utf-8", stdio: "pipe" }),
    };
  } catch (err) {
    return { code: err.status, out: String(err.stdout) + String(err.stderr) };
  }
}

function rpcReturning(native, opts) {
  const retval = sdk.nativeToScVal(native, opts).toXDR("base64");
  return jest.fn(async () => ({
    ok: true,
    json: async () => ({ jsonrpc: "2.0", id: 1, result: { results: [{ xdr: retval }] } }),
  }));
}

describe("CLI network resolution", () => {
  test("defaults to the testnet deployment", () => {
    const net = resolveNetwork([]);
    expect(net.name).toBe("testnet");
    expect(net.contractId).toBe(DEFAULT_TESTNET_CONTRACT_ID);
    expect(net.rpcUrl).toBe("https://soroban-testnet.stellar.org");
  });

  test("flags override defaults and unknown networks are rejected", () => {
    const net = resolveNetwork([
      "--network",
      "futurenet",
      "--contract",
      "CXYZ",
      "--rpc",
      "http://localhost:8000",
    ]);
    expect(net).toMatchObject({
      name: "futurenet",
      contractId: "CXYZ",
      rpcUrl: "http://localhost:8000",
    });
    expect(() => resolveNetwork(["--network", "nope"])).toThrow(/Unknown network/);
  });
});

describe("readContract", () => {
  const net = resolveNetwork([]);

  test("simulates the call over JSON-RPC and decodes the return value", async () => {
    const fetchFn = rpcReturning(7, { type: "u32" });
    await expect(readContract(net, "get_quorum", { fetchFn })).resolves.toBe(7);

    const [url, init] = fetchFn.mock.calls[0];
    expect(url).toBe(net.rpcUrl);
    const body = JSON.parse(init.body);
    expect(body.method).toBe("simulateTransaction");
    const tx = sdk.TransactionBuilder.fromXDR(body.params.transaction, net.networkPassphrase);
    expect(tx.operations[0].func.invokeContract().functionName().toString()).toBe("get_quorum");
  });

  test("surfaces simulation errors", async () => {
    const fetchFn = jest.fn(async () => ({
      ok: true,
      json: async () => ({ result: { error: "HostError: boom" } }),
    }));
    await expect(readContract(net, "get_quorum", { fetchFn })).rejects.toThrow(/HostError: boom/);
  });
});

describe("status", () => {
  test("maps on-chain governance info to the status shape", async () => {
    const read = jest.fn(async (_net, method) =>
      method === "get_admins"
        ? [TARGET, ISSUER]
        : {
            quorum: 2,
            admin_count: 2,
            is_paused: false,
            active_proposal_count: 1,
            frozen_accounts_count: 3,
            timelock_delay: 60n,
          }
    );
    const status = await fetchStatus(resolveNetwork([]), read);
    expect(status).toMatchObject({
      source: "chain",
      quorumThreshold: 2,
      activeAdminsCount: 2,
      admins: [TARGET, ISSUER],
      activeProposals: 1,
      frozenAccounts: 3,
      timelockDelaySeconds: 60,
    });
  });
});

describe("propose / vote", () => {
  test("propose prints an unsigned stellar contract invoke command", () => {
    const { code, out } = runCli([
      "propose",
      TARGET,
      "USDC",
      "--issuer",
      ISSUER,
      "--evidence",
      "ipfs://Qm1",
      "--json",
    ]);
    expect(code).toBe(0);
    const result = JSON.parse(out);
    expect(result.mode).toBe("unsigned");
    expect(result.command).toContain(`--id ${DEFAULT_TESTNET_CONTRACT_ID}`);
    expect(result.command).toContain(
      `propose_freeze --caller <your-admin-identity> --asset_code USDC --issuer ${ISSUER} --target ${TARGET}`
    );
    expect(result.command).toContain('--evidence_hash "ipfs://Qm1"');
  });

  test("vote --reject maps to vote_against without an issuer", () => {
    const result = JSON.parse(
      runCli(["vote", TARGET, "USDC", "--reject", "--source", "alice", "--json"]).out
    );
    expect(result.decision).toBe("REJECT");
    expect(result.command).toContain(
      `vote_against --caller alice --asset_code USDC --target ${TARGET} --is_unfreeze false`
    );
  });

  test("invalid input exits non-zero with usage", () => {
    const { code, out } = runCli(["vote", "not-an-address", "USDC"]);
    expect(code).toBe(1);
    expect(out).toContain("Usage: stellar-guard vote");
  });
});
