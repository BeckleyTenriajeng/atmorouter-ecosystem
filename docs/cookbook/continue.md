# Continue

The helper can merge `~/.continue/config.yaml`. It writes a secret *reference*, not the key. Put the key in `~/.continue/.env` yourself:

```bash
npx @atmorouter/helper@0.2.4 configure --target continue --model zai/glm-5.3
# Then set ATMOROUTER_API_KEY in ~/.continue/.env and keep that file out of git.
```

A manual model block looks like this (replace the model ID with one you have just confirmed in the [catalog](https://atmorouter.dev/models)):

```yaml
name: AtmoRouter
version: 1.0.0
schema: v1
models:
  - name: AtmoRouter
    provider: openai
    model: zai/glm-5.3
    apiBase: https://atmorouter.dev/v1
    apiKey: ${{ secrets.ATMOROUTER_API_KEY }}
```
