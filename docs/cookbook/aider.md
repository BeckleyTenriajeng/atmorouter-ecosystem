# Aider

Aider reads `OPENAI_API_BASE` (not `OPENAI_BASE_URL`).

```bash
export OPENAI_API_BASE="https://atmorouter.dev/v1"
export OPENAI_API_KEY="$ATMOROUTER_API_KEY"

# The openai/ prefix tells Aider to use the OpenAI-compatible provider.
# Replace the catalog id with one you have just confirmed.
aider --model openai/zai/glm-5.3
```

Or pass the base URL on the command line:

```bash
aider --openai-api-base https://atmorouter.dev/v1 --model openai/zai/glm-5.3
```

You can split weak/strong models the same way, using two live catalog IDs, for example `--model openai/zai/glm-5.3 --weak-model openai/zai/glm-5.3-flash`.
