# When a call fails

If WhiteRoom stops a call, the reply says why in `whiteroom.reason`.

## Wait and retry

A 429, a 503, or a 403 with `rate_exceeded` (one of your rate controls) is temporary. If the reply has a `Retry-After` header, wait that many seconds and try again. A 429 with `x-whiteroom-source: provider` comes from your provider, not WhiteRoom. On AWS Bedrock, the AWS SDK retries these for you.

## Don't retry

A 400, 402 or 403 means a setting needs to change:

- **400:** name your agent with the `x-whiteroom-agent` header.
- **402:** your plan or key doesn't allow the call. `whiteroom.reason` says why:
  - `quota_exceeded`: you've reached your plan's agent limit.
  - `plan_free`: Free accounts can't make live calls. Click Go live in the dashboard.
  - `suspended`: your plan has ended. Choose a plan in Settings.
  - `unclaimed`, `revoked` or `not_available`: copy your current line from the Fleet key page.
  - `sandbox_daily_limit`: your Sandbox has used today's calls. It takes calls again at `whiteroom.resetAt`.
- **403** (any other reason): the agent is paused, or one of your controls blocked the call. Check the agent in the dashboard.

Calls time out after 3 minutes.
