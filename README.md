# WhiteRoom docs

[WhiteRoom](https://whiteroom.tech) is the independent watchkeeper for your AI agents: control, compliance and audit for insurers, investment firms and banks.

It sits between your agents and the models they call. It checks every call against your rules, shows where each agent stands against your regulations, and keeps a record you can verify. Setup is one environment variable, and your code doesn't change.

## Guides

- [Set up WhiteRoom](guides/setup.md)
- [Rules](guides/rules.md): what each rule catches, and what it doesn't
- [When a call fails](guides/errors.md): when to retry, and when to change a setting
- [Send audit events to your security tool](guides/audit-log-feed.md)
- [Report actions for your auditor](guides/action-reports.md): record what was proposed, approved and completed, and make a signed file
- [Check your agents' tool calls](guides/tool-connectors.md): run the WhiteRoom gateway in front of an MCP server
- [API reference](openapi.yaml) (OpenAPI)
- [Command line](https://github.com/whiteroom-tech/cli): test an agent in the Sandbox, or require a passing test in CI

## Security

[What WhiteRoom sees, what it stores and how it handles your keys](https://whiteroom.tech/security.html). To report a problem, see [SECURITY.md](SECURITY.md).

## Help

Email [info@whiteroom.tech](mailto:info@whiteroom.tech). To see WhiteRoom on one of your own agents, [request a two-week assessment](https://whiteroom.tech/#pilot).

## License

[Apache 2.0](LICENSE)
