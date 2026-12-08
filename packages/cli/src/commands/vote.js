/**
 * stellar-guard vote command
 *
 * Proposals are keyed on-chain by asset code and target. Approvals call
 * vote_freeze (which also takes the issuer); --reject calls vote_against.
 */

const { buildInvoke, output } = require("./invoke");

const USAGE =
  "stellar-guard vote <target> <assetCode> (--issuer <G...> | --reject) [--source <identity>] [--network <name>] [--json]";

function handleVote(args = []) {
  const reject = args.includes("--reject");
  const result = reject
    ? buildInvoke(args, {
        usage: USAGE,
        method: "vote_against",
        withIssuer: false,
        extra: [{ flag: "--is_unfreeze", param: "is_unfreeze", value: false }],
      })
    : buildInvoke(args, { usage: USAGE, method: "vote_freeze" });
  if (result) result.decision = reject ? "REJECT" : "APPROVE";
  output(result, args, reject ? "Vote against freeze" : "Vote for freeze");
}

module.exports = { handleVote };
