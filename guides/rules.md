# Rules

You set rules in Controls in the dashboard. Each rule is Off, Watch or Enforce. Watch shows what the rule would catch and stops nothing. Enforce alerts you or blocks the call.

- **Data protection:** Tool list, Keywords, Where tools can send data, Outside content, then send data, [Sensitive data](#sensitive-data) and Data deletion.
- **Procedure:** [Require a step first](#require-a-step-first) and [Limit a tool's values](#limit-a-tools-values).
- **Cost & reliability:** Spend cap, Call rate, Model allowlist, Loop breaker, Repeated blocks, Old tool results and Model routing.

Tool rules also check streamed replies and AWS Bedrock replies. Keyword rules on incoming data also check the history WhiteRoom keeps compact.

## Model routing

List the models your agents may use, strongest first, and pick the agents the rule covers. In Watch, nothing changes: you see which calls could use a cheaper model on the list and what they would have cost there. In Enforce, a call that can use a cheaper model is sent to it, and any other call goes as the agent wrote it. Routing stays with the provider the agent already calls.

You can name tools that always keep the model asked for. If too many calls on the cheaper models fail, the rule suspends itself and tells you. Performance shows what routing saved, measured against the model asked for.

## Where tools can send data

Pick the tools that send data, such as email or HTTP tools, and list the domains they may send to, up to 100. In Watch, you see where those tools send, so you can build the list. In Enforce, a send to a domain that isn't on the list alerts you or is blocked. Only the domain is stored, never what was sent.

A blocked call gets a 403 with reason `destination_not_allowed` and the message "A data rule blocked this call."

## Outside content, then send data

A web page, email or file can carry hidden instructions. You pick the tools that read outside content and the tools that send data out. This rule alerts you when an agent uses one of the first, then one of the second, in the same run. Your provider's web search and web fetch always count as outside content. It only alerts, once per run, and can't block.

## Sensitive data

This rule looks for Social Security numbers, card numbers and access keys in what your agent sends to the model. Pick any or all of the three. In Watch, you see what it finds. In Enforce, it alerts you or blocks the call before the model gets it. WhiteRoom records the kind of data and where it was found, never the value.

It reads the system prompt, user messages, tool results, tool inputs and text documents. It doesn't read images, PDFs or the results of tools your provider runs, such as web search. It can miss a number or flag one that isn't sensitive, so start in Watch.

A blocked call gets a 403 with reason `sensitive_data_found`. The conversation stays blocked until your app removes the number or key, or starts a new conversation.

## Require a step first

Pick a tool and the step that must come before it, such as `verify_identity` before `approve_payment`. If the agent asks for the tool and no result from the first step is in the conversation, the rule alerts you or blocks the reply, so the tool never runs. It checks that the step returned a result, not that it succeeded.

A blocked call gets a 403 with reason `step_missing`.

## Limit a tool's values

Pick a tool and one of its fields, then set a maximum or a list of allowed values, such as a refund `amount` up to 500. If the agent asks for more, or for a value that isn't on the list, the rule alerts you or blocks the reply. A missing value, or one it can't read, counts as over the limit.

A blocked call gets a 403 with reason `value_over_limit` or `value_unreadable`. Keep the exact limit in your payment system too.

## Data deletion

An agent with a shell or database tool can delete things you need. Pick the tools that run commands or SQL, up to 50. This rule catches a command that deletes from a database or a cloud account. In Watch, you see what it would catch. In Enforce, it alerts you, blocks the call, or pauses or stops the agent.

What it catches:

- **SQL:** `DROP TABLE`, `DROP DATABASE`, `DROP SCHEMA`, `TRUNCATE`, and `DELETE FROM` with no `WHERE`.
- **Database tools:** `dropdb`, `redis-cli FLUSHALL`, `prisma migrate reset`, `rails db:drop`, and `supabase db reset` on a remote database.
- **Cloud storage:** emptying or deleting a bucket or container with `aws`, `gsutil`, `gcloud` or `az`.
- **Cloud resources that hold data:** deleting a database, table, disk, volume or snapshot, and `kubectl delete` on a namespace or volume.
- **Whole environments:** `terraform destroy`, `pulumi destroy` and `cdk destroy`.

What it doesn't catch:

- A delete with a `WHERE`, one file removed from a bucket, a dry run, or deleting something that holds no data, like a pod.
- Commands on the agent's own files, like `rm -r`.
- A plain HTTP `DELETE` request.
- Commands it can't see in full: SQL piped in or read from a file, scripts, code run by an interpreter, and commands built from variables.
- Tools that aren't on the rule. The rule's editor suggests other tools that look like they run commands.

It catches mistakes, not commands written to hide what they do. It can't tell a test database from a live one, so start in Watch and check what it catches before you enforce it.

A blocked call gets a 403 with reason `data_deletion` and a message that names the tool and the kind of delete. The command itself is never stored.

A rule is one layer. Also give agents the least access they need, keep development and production apart, and keep backups the agent can't reach.

## Rule limits

- Up to 50 rules for all agents.
- Up to 50 rules for each named agent. Rules for all agents don't count toward this, and a rule that names several agents counts for each of them.
- Up to 1,000 rules a fleet.

## What data rules can't do

- WhiteRoom sees what the model asked a tool to do, not what the tool then sent.
- A domain inside message text, an encoded value or a shell command isn't read. If a coding agent runs `curl` through a shell tool, block the tool instead.
- Data sent to an allowed domain can be forwarded on from there.
- An address that routes with `%` or `!` before the `@`, like `sam%example.org@acme.com`, counts as acme.com. It can only leave through acme.com's own mail server.
- Each entry is a whole domain. Allowing one address at gmail.com allows all of gmail.com.
- A file name with a real domain ending, like `notes.md` or `run.sh`, can show up as a domain in "Seen, not on the list".
- Tools your provider runs itself can't be limited by domain. If you list one, every use is a match.
- Rules don't see calls with no agent name. Once a rule that can block is on, those calls are refused.
- Under Block, a streamed reply arrives all at once when the call offers one of the rule's tools.
- On native AWS Bedrock, a reply rule set to Block refuses calls that offer one of its tools.
