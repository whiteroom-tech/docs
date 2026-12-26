# Send audit events to your security tool

Your security tool can collect a fleet's audit events on a schedule. It works with any tool that can call a web address with a key.

## Set it up

1. In the dashboard, open Settings, then Audit log feed. Create a log key and copy it. It's shown once.
2. In your tool, add a request to the feed with that key.
3. Save the `cursor` from each reply. Send it with the next request to get only what's new.

```sh
curl "https://proxy.whiteroom.tech/api/audit-feed?cursor=<saved-cursor>" \
  -H "Authorization: Bearer <your-log-key>"
```

Leave `cursor` out the first time to start at the oldest event. If your fleet is in the EU, use `https://eu.proxy.whiteroom.tech`.

- A reply holds up to 1,000 events. If `hasMore` is true, ask again right away.
- An event can arrive twice. Each has an `id` that never changes, so drop repeats by `id`.
- You can make 60 requests a minute. On a 429 or 503, wait the seconds in `Retry-After` and send the same cursor.
- A 410 means the audit trail was reset or events were removed. The reply says what comes next and gives a `restartCursor` to carry on from. The feed never skips events without telling you.
- A log key only reads this feed. Replace or delete it in Settings, and the old one stops working at once.

## What's included

Every event has an `id`, `seq`, `type`, `time` and `details`. The details are a fixed list for each type:

- **Rules:** what a rule caught or blocked, which agent, rule, tool and model, and who changed a rule.
- **Agents:** added, removed, renamed, paused, stopped and resumed, budget changes, and who did it.
- **Keys:** added, replaced and removed keys, and calls refused for using the wrong one.
- **Approvals:** calls held for a person, and what happened to them.
- **Work:** model calls with their token counts, changes of model by a routing rule, and other steps in a run.
- **Settings and reviews:** data settings, compliance checks, job roles, sign-offs and evidence.
- **The trail itself:** resets, and any time when events may be missing.

People appear as their WhiteRoom user ID. Agents appear by name. If you don't name an agent, WhiteRoom names it from the first words of its system prompt, so name your agents if that text is private.

## What's not included

- Prompts, replies, what was sent to a tool or came back, the words in a Keywords rule, and credentials.
- Tool calls that were allowed as normal, dashboard sign-ins, and changes to your organization.
- Events from before history tracking started.

The feed leaves fields out, so it can't prove an event is unchanged. For proof, use the signed export under Settings, Audit trail.
