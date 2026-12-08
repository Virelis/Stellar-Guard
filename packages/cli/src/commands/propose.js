/**
 * stellar-guard propose command
 */

const { getFlag } = require("../network");
const { buildInvoke, output } = require("./invoke");

const USAGE =
  "stellar-guard propose <target> <assetCode> --issuer <G...> --evidence <hash-or-ipfs-uri> [--source <identity>] [--network <name>] [--json]";

function handlePropose(args = []) {
  const result = buildInvoke(args, {
    usage: USAGE,
    method: "propose_freeze",
    extra: [{ flag: "--evidence", param: "evidence_hash", value: getFlag(args, "--evidence") }],
  });
  output(result, args, "Freeze proposal");
}

module.exports = { handlePropose };
