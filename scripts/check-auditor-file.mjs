#!/usr/bin/env node
// Checks a WhiteRoom auditor file without WhiteRoom. Needs only Node 18 or later.
//
//   node check-auditor-file.mjs signed-data.json [--csv file.csv] [--key <WhiteRoom's public key>]
//
// It checks the signature and the evidence's fingerprint, rebuilds the CSV and the counts from the signed data, and
// compares your CSV with the rebuilt one. Without --key it uses the key inside the file: that shows the file wasn't
// changed after it was signed, not who signed it. Ask WhiteRoom for the key used in your region.
//
// Exit codes: 0 every check passed and WhiteRoom's key signed it, 1 a check failed, 2 a file couldn't be read or the
// command is wrong, 3 the checks passed but not who signed it (no --key, or a temporary key).
import { createHash, createPublicKey, verify } from "node:crypto";
import { readFileSync } from "node:fs";

const usage = "Usage: node check-auditor-file.mjs signed-data.json [--csv file.csv] [--key <public key>]";
const args = process.argv.slice(2);
const option = (name) => {
  const i = args.indexOf(name);
  if (i < 0) return null;
  const [, value] = args.splice(i, 2);
  if (!value) { console.error(usage); process.exit(2); }
  return value;
};
const csvPath = option("--csv"), trustedKey = option("--key");
if (args.length !== 1) { console.error(usage); process.exit(2); }

/** JSON with every object's keys sorted and no spaces: what WhiteRoom signs and fingerprints. */
const stable = (v) => Array.isArray(v) ? `[${v.map(stable).join(",")}]`
  : v && typeof v === "object" ? `{${Object.keys(v).sort().map((k) => `${JSON.stringify(k)}:${stable(v[k])}`).join(",")}}` : JSON.stringify(v);
const sha256 = (data) => createHash("sha256").update(data).digest("hex");

const CHECKS = ["no_approval", "approval_mismatch", "approved_after", "no_receipt", "conflicting", "approval_unclear"];
const COLUMNS = ["completion_report_id", "action_id", "completions_on_action", "case_ref", "action_type", "agent_id", "version", "terms_ref", "completed_at", "receipt_ref",
  "approval_needed", "approved_at", "approver", "approver_type", "approval_ref", "reverses_action_id", ...CHECKS];

function rebuildCsv(e) {
  const reports = new Map(e.actions.flatMap((a) => a.reports).map((r) => [r.reportId, r]));
  const cell = (v) => (typeof v === "string" && /^[-=+@]/.test(v) ? `'${v}` : String(v ?? ""));
  const rows = e.completions.map((c) => {
    const r = reports.get(c.reportId);
    return [c.reportId, c.actionId, c.completionsOnAction, r.caseRef, r.actionType, r.agentId, r.version, r.termsRef, r.occurredAt, r.receiptRef,
      c.approvalNeeded, c.approval?.at, c.approval?.byRef, c.approval?.byType, c.approval?.approvalRef, c.reversesActionId, ...CHECKS.map((k) => (c.checks.includes(k) ? "yes" : "no"))].map(cell).join(",");
  });
  return [COLUMNS.join(","), ...rows].join("\r\n") + "\r\n";
}

function recount(e) {
  const reports = e.actions.flatMap((a) => a.reports);
  return {
    actions: new Set(e.completions.map((c) => c.actionId)).size, completions: e.completions.length, reports: reports.length,
    voids: reports.filter((r) => r.cancelled?.how === "voided").length, cancelledCompletions: e.cancelled.length,
    checks: Object.fromEntries(CHECKS.map((k) => [k, e.completions.filter((c) => c.checks.includes(k)).length])),
  };
}

let failed = false;
const say = (ok, what) => { failed ||= !ok; console.log(`${ok ? "OK  " : "FAIL"}  ${what}`); };
const attempt = (check) => { try { return check(); } catch { return false; } };

let file, signature;
try {
  ({ file, signature } = JSON.parse(readFileSync(args[0], "utf8")));
  if (!file?.evidence || !signature) throw new Error("it has no file or signature");
} catch (e) { console.error(`${args[0]} isn't an auditor file's signed data: ${e.message}`); process.exit(2); }
let csv = null;
if (csvPath) {
  try { csv = readFileSync(csvPath); } catch (err) { console.error(`Couldn't read ${csvPath}: ${err.message}`); process.exit(2); }
}
const e = file.evidence;
if (e.fileVersion !== 1) { console.error(`This script reads file version 1, and this file is version ${e.fileVersion}. Get the newest script.`); process.exit(2); }

if (trustedKey) say(trustedKey === signature.publicKey, "Signed with the key you gave");
say(attempt(() => signature.kind === "action_file" && signature.schema === 1 && !["kind", "schema", "signedAt"].some((k) => k in file)
  && verify(null, Buffer.from(stable({ kind: signature.kind, schema: signature.schema, ...file, signedAt: signature.signedAt })),
    createPublicKey({ key: Buffer.from(trustedKey ?? signature.publicKey, "base64"), format: "der", type: "spki" }), Buffer.from(signature.signature, "base64"))), "Signature");
say(sha256(stable(e)) === file.evidenceSha256, "Evidence fingerprint");
say(attempt(() => stable(recount(e)) === stable(e.counts)), "Counts match the reports listed");
say(attempt(() => sha256(rebuildCsv(e)) === file.csvSha256), "CSV rebuilt from the signed data has the signed fingerprint");
if (csv) say(sha256(csv) === file.csvSha256, `${csvPath} is the CSV that was signed`);

const summary = attempt(() => `\n${e.actionType}, ${e.period.from} to ${e.period.to} (${e.period.timeZone}), fleet ${e.fleetId}, up to event ${e.trail.throughSeq}. ${e.completions.length} completions. Signed ${signature.signedAt}.`);
if (summary) console.log(summary);
else say(false, "The file has its period, trail and completions");
if (!trustedKey) console.log("Checked with the key inside the file. Pass --key with WhiteRoom's published key to check who signed it.");
if (signature.ephemeralKey) console.log("Signed with a temporary key, so it can't be tied to WhiteRoom.");
process.exit(failed ? 1 : !trustedKey || signature.ephemeralKey ? 3 : 0);
