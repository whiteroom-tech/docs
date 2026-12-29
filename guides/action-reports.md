# Report actions for your auditor

Your system can tell WhiteRoom when an action your agent worked on, such as a claim payment, was proposed, approved and completed. Each report is saved in your signed audit trail. You can then find any case, and make a signed file for your auditor.

## Set it up

1. In the dashboard, open Settings, then Action reports. Create a report key and copy it. It's shown once.
2. Keep the key on your server. Never give it to an agent: an agent that has it could report its own approvals.
3. Send a report at each step.

```sh
curl "https://proxy.whiteroom.tech/api/action-reports" \
  -H "Authorization: Bearer <your-report-key>" \
  -H "Content-Type: application/json" \
  -d '{
    "report_id": "rep-0001",
    "action_id": "PAY-42",
    "case_ref": "CLM-1001",
    "action_type": "claim_payment",
    "agent_id": "claims-intake",
    "status": "proposed",
    "version": 1,
    "terms_ref": "terms-81f2",
    "occurred_at": "2027-01-15T14:30:00Z",
    "approval_required": true
  }'
```

If your fleet is in the EU, use `https://eu.proxy.whiteroom.tech`.

## What to send

Every report needs the nine fields above, from `report_id` to `occurred_at`. Then, by `status`:

| Status | Also send | Optional |
|---|---|---|
| `proposed` | `approval_required` (`true` or `false`) | `reverses_action_id` |
| `approved`, `declined` | `by_ref`, and `by_type` (`person` or `system`) | `approval_ref` |
| `completed` | | `receipt_ref` |
| `failed` | | |

- **Use references, not details.** Send your own IDs, never names, amounts or account numbers. A field that isn't listed here is refused.
- **Raise `version` and change `terms_ref`** when the amount, payee or terms change. An approval counts only for the same version and the same terms.
- **A reversal is a new action.** Name the first one in its proposal's `reverses_action_id`.
- `agent_id` is the agent's name in WhiteRoom. The agent must already be in the fleet.
- `occurred_at` is when it happened, in UTC, not when you send the report.
- References are 1 to 128 characters: letters, digits and `_ . : / -`, starting with a letter or digit.

## Fix a mistake

- **Correct a report:** send the whole report again with a new `report_id`, and the old one's ID in `replaces`.
- **Void a report that should never have been sent:** send `report_id`, `voids` (the old report's ID) and `"reason": "sent_in_error"`.

Both reports stay in the trail. A void can't be undone, but you can send the report again with a new ID.

## Replies

Keep each report until you get a 200. Sending the same one again is safe.

| Reply | What to do |
|---|---|
| 200 | It's saved. `repeat` is true if it already was. |
| 400, 404 | Fix the report. Sending it again won't help. |
| 401 | Check the key. |
| 409 | Have a person look. `reason` says why. |
| 429, 503 | Wait the seconds in `Retry-After`, then send the same report. |

You can send 120 reports a minute. An action can have 20 reports, not counting corrected or voided ones.

## Make a file for your auditor

In the dashboard, open Audit, then Audit trail. Under Action reports, choose the action type, the days and a time zone. You get a page to read or print, a CSV with one row for each completion, and the signed data.

A file covers up to 92 days, 1,000 completions and 20,000 reports. Past that, choose fewer days.

**Compare the CSV with your own records, both ways.** WhiteRoom lists the reports it received. It can't know about a payment your system never reported.

## Check a file without WhiteRoom

[check-auditor-file.mjs](../scripts/check-auditor-file.mjs) checks the signature, rebuilds the CSV and the counts from the signed data, and says what doesn't match. It needs only Node 18 or later.

```sh
node check-auditor-file.mjs signed-data.json --csv file.csv --key <WhiteRoom's public key>
```

If you run it from another script, check the exit code:

| Exit code | Meaning |
|---|---|
| 0 | Every check passed, and the key you gave signed the file. |
| 1 | A check failed. |
| 2 | A file couldn't be read, or the command is wrong. |
| 3 | The checks passed, but not who signed the file: you left out `--key`, or it was signed with a temporary key. |
