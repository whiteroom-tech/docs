# Set up WhiteRoom

You point your agent's API calls at WhiteRoom. Your framework, your code and your own provider key stay the same.

1. Sign in at [app.whiteroom.tech](https://app.whiteroom.tech/sign-in), open the Fleet key page and copy your line. It has your proxy key in it.
2. Paste the line into your agent's `.env`. It looks like the ones below.
3. Run your agent as usual. It shows up in the dashboard on its first call.

Keep the line out of your code and out of git, as you would any key.

## Anthropic (Claude)

```sh
export ANTHROPIC_BASE_URL=https://proxy.whiteroom.tech/<your-proxy-key>
```

## OpenAI

```sh
export OPENAI_BASE_URL=https://proxy.whiteroom.tech/<your-proxy-key>/v1
```

WhiteRoom also supports Azure OpenAI and AWS Bedrock, including streaming. Google Gemini, Mistral, Groq, Together, Fireworks and OpenRouter work through the same proxy. The Fleet key page has the line for yours.

## EU accounts

Sign in at [eu.app.whiteroom.tech](https://eu.app.whiteroom.tech/sign-in). In every address in these guides, use `https://eu.proxy.whiteroom.tech` in place of `https://proxy.whiteroom.tech`.

## Python

```python
import anthropic

client = anthropic.Anthropic(
    base_url="https://proxy.whiteroom.tech/<your-proxy-key>",
    default_headers={
        "x-whiteroom-agent": "claims-intake",  # the agent's name in the dashboard
        "x-whiteroom-run": job_id,  # calls with the same ID count as one run
    },
)
```

The headers are optional, but rules need to know which agent is calling, so name each one. Use a new run ID for each job.

## Keep the key out of the URL

Some proxies and tools log the full URL of each request. To keep your WhiteRoom key out of those logs, leave it out of the base URL and send it in the `X-WhiteRoom-Key` header. This works for Anthropic and OpenAI clients that let you add headers:

```python
import os

import anthropic

client = anthropic.Anthropic(
    base_url="https://proxy.whiteroom.tech",
    default_headers={
        "X-WhiteRoom-Key": os.environ["WHITEROOM_PROXY_KEY"],
        "x-whiteroom-agent": "claims-intake",
    },
)
```

For OpenAI, the base URL is `https://proxy.whiteroom.tech/v1`. Your provider key stays where it is.

## LangChain and CrewAI

Set the base URL before you import the framework:

```python
import os

os.environ["OPENAI_BASE_URL"] = "https://proxy.whiteroom.tech/<your-proxy-key>/v1"
```

Other frameworks work the same way, as long as you can set the base URL.

## Turn it off

Point the base URL back to your provider and use your own provider key. Your agents keep working, but WhiteRoom won't control or record those calls.

```sh
export ANTHROPIC_BASE_URL=https://api.anthropic.com
export OPENAI_BASE_URL=https://api.openai.com/v1
```
