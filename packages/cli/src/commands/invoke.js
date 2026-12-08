/**
 * Shared builder for write commands (propose / vote).
 *
 * The CLI never holds secret keys. Instead of pretending to submit, it prints
 * the exact `stellar contract invoke` command so the operator can sign it with
 * their own Stellar CLI identity or hardware wallet.
 */

const { resolveNetwork, getFlag } = require("../network");

const STRKEY_ACCOUNT = /^G[A-Z2-7]{55}$/;
const ASSET_CODE = /^[A-Za-z0-9]{1,12}$/;

function buildInvoke(args, { usage, method, extra = [], withIssuer = true }) {
  const [target, assetCode] = args;
  const issuer = withIssuer ? getFlag(args, "--issuer") : undefined;
  const sourceIdentity = getFlag(args, "--source") || "<your-admin-identity>";

  const problems = [];
  if (!target || !STRKEY_ACCOUNT.test(target))
    problems.push("<target> must be a G... account address");
  if (!assetCode || !ASSET_CODE.test(assetCode))
    problems.push("<assetCode> must be 1-12 alphanumeric characters");
  if (withIssuer && (!issuer || !STRKEY_ACCOUNT.test(issuer)))
    problems.push("--issuer must be a G... account address");
  for (const e of extra) if (e.value === undefined) problems.push(`${e.flag} is required`);

  if (problems.length) {
    console.error(`Usage: ${usage}`);
    for (const p of problems) console.error(`  - ${p}`);
    process.exitCode = 1;
    return null;
  }

  const net = resolveNetwork(args);
  const fnArgs = [
    `--caller ${sourceIdentity}`,
    `--asset_code ${assetCode}`,
    ...(withIssuer ? [`--issuer ${issuer}`] : []),
    `--target ${target}`,
    ...extra.map(
      (e) => `--${e.param} ${typeof e.value === "string" ? JSON.stringify(e.value) : e.value}`
    ),
  ];
  const command = [
    "stellar contract invoke",
    `--id ${net.contractId}`,
    `--source ${sourceIdentity}`,
    `--network ${net.name}`,
    "--",
    method,
    ...fnArgs,
  ].join(" ");

  return {
    mode: "unsigned",
    network: net.name,
    contractId: net.contractId,
    method,
    target,
    assetCode,
    issuer,
    command,
  };
}

function output(result, args, title) {
  if (!result) return;
  if (args.includes("--json")) {
    console.log(JSON.stringify(result, null, 2));
    return;
  }
  console.log(`${title} (not submitted)`);
  console.log("Sign and submit with the Stellar CLI:\n");
  console.log(`  ${result.command}\n`);
  console.log("Or use the operator dashboard to sign with Freighter.");
}

module.exports = { buildInvoke, output };
