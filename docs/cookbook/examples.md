# Raw API examples

Replace the model ID with one you have confirmed at <https://atmorouter.dev/models>. These calls are billed if they succeed. Never hard-code a key.

## curl (OpenAI-compatible)

```bash
curl https://atmorouter.dev/v1/chat/completions \
  -H "Authorization: Bearer $ATMOROUTER_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "zai/glm-5.3-flash",
    "messages": [{"role": "user", "content": "Say hello in one word."}]
  }'
```

## curl (Anthropic Messages)

```bash
curl https://atmorouter.dev/v1/messages \
  -H "Authorization: Bearer $ATMOROUTER_API_KEY" \
  -H "Content-Type: application/json" \
  -H "anthropic-version: 2023-06-01" \
  -d '{
    "model": "cc/claude-haiku-5-5",
    "max_tokens": 32,
    "messages": [{"role": "user", "content": "Say hello in one word."}]
  }'
```

## Python (OpenAI SDK)

```python
from openai import OpenAI
import os

client = OpenAI(
    base_url="https://atmorouter.dev/v1",
    api_key=os.environ["ATMOROUTER_API_KEY"],
)
print(client.chat.completions.create(
    model="zai/glm-5.3-flash",
    messages=[{"role": "user", "content": "Say hello in one word."}],
).choices[0].message.content)
```

## Python (Anthropic SDK)

```python
from anthropic import Anthropic
import os

client = Anthropic(
    base_url="https://atmorouter.dev",  # no /v1 — the SDK appends it
    api_key=os.environ["ATMOROUTER_API_KEY"],
)
print(client.messages.create(
    model="cc/claude-haiku-5-5",
    max_tokens=32,
    messages=[{"role": "user", "content": "Say hello in one word."}],
).content)
```

## Node.js (official OpenAI SDK)

```js
import OpenAI from "openai";

const client = new OpenAI({
  baseURL: "https://atmorouter.dev/v1",
  apiKey: process.env.ATMOROUTER_API_KEY,
});
const res = await client.chat.completions.create({
  model: "zai/glm-5.3-flash",
  messages: [{ role: "user", content: "Say hello in one word." }],
});
console.log(res.choices[0].message.content);
```
