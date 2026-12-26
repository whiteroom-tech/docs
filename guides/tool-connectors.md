# Check your agents' tool calls

Run the WhiteRoom gateway in front of an MCP server. Before each tool call, it asks WhiteRoom. If WhiteRoom doesn't say yes, the server receives nothing.

The gateway runs in your own environment and holds the login to your server. WhiteRoom gets the agent, the tool's name, how the call ended and how long it took. When an agent lists its tools, WhiteRoom also gets their names, to say which are blocked. It never gets a tool's inputs, results or description.

The gateway's image is private. To get access, email [info@whiteroom.tech](mailto:info@whiteroom.tech). It runs on Intel and AMD servers, not ARM.

## Set it up

1. In the dashboard, open Settings, then Tool connectors. Add a connector: name the server and choose the agents that may use it.
2. Copy the connector key. It's shown once. Put it in your secret store.
3. Open the connector's details and copy the command. Replace `YOUR_MCP_SERVER` with your server's address and `YOUR_GATEWAY_IMAGE` with the image address we send you.
4. Set `WR_CONNECTOR_KEY` and `MCP_SERVER_AUTH_VALUE` from your secret store. The second is your login to the server and is sent exactly as written, so include `Bearer` and the space after it if your server expects them.
5. Run the gateway behind your own HTTPS.
6. Point your agent's MCP client at `https://<your-gateway>/mcp`. Send the agent's own WhiteRoom key in `X-WhiteRoom-Key`. The key must be made for that one agent.
7. Block the agent's other routes to the server. Only calls through the gateway are checked.

## Run it

- **Memory:** give the container at least 512 MB.
- **Timeouts:** set the timeout of the HTTPS proxy in front of it to 180 seconds. A shorter one can cut off long calls.
- **Stopping:** allow 200 seconds, so open calls can finish. With Docker, use `docker stop -t 200`.
- **Health:** `GET /health` answers 200 when it's up. While it's stopping, it takes no new connections.
- **Changing agents:** after you change a connector's agents, restart the gateway with the same names in `WR_AGENTS`.
- **Problems:** look in the container's log. It shows an HTTP status or error code, never what was sent.

## Rules, Pause and Stop

- Your Block tools rules apply before the tool runs. In Watch, the call runs and WhiteRoom shows what the rule would have done. Rules with targets, and rules where Resume approves the call, don't apply here.
- Rules already set to Enforce apply as soon as the connector is in use. Check them first.
- Pause and Stop block the agent's next tool call. A call already running isn't stopped.
- A paused agent's tool list is empty. After Resume, its client may need to reconnect to see the tools again.
- If WhiteRoom can't be reached, the tool doesn't run. While WhiteRoom is being updated, a check can take up to 30 seconds.

## Agents that only use tools

Some agents never call a model through WhiteRoom. In Tool connectors, choose Add a tools-only agent. Its key works for tool checks and nothing else.

## What you see

Open an agent and look at Tool calls. "Server reported OK" is the server's own word. If a connection drops after a call was sent, it says the call may have completed, and the gateway never tries it again. If the agent cancels a call and the server doesn't end it within 2 seconds, WhiteRoom shows that it doesn't know how the call ended.

## Limits

- The gateway speaks MCP version 2025-11-25 over HTTP. It passes on tool lists and tool calls, and refuses resources and prompts. Clients and servers that only speak another version, or servers that run over stdio, don't work with it.
- 1 MB a request, 10 MB a tool's reply and 120 seconds a call.
- 200 open requests, 50 for one agent. Past that the agent is told the gateway is busy, and nothing was sent.
- Your server sees the gateway's login, not each user's.
