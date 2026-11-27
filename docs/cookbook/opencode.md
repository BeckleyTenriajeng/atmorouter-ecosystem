# OpenCode

```bash
export ATMOROUTER_API_KEY="ar-xxxxxxxx"
npx @atmorouter/helper@0.2.4 configure --target opencode --model zai/glm-5.3
```

OpenCode reads `ATMOROUTER_API_KEY`. The helper merges settings and does not write the key. Confirm the model ID in the [live catalog](https://atmorouter.dev/models).
