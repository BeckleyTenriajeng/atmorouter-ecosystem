# askcode

Find code by asking what it does. A single-file Python 3.9+ CLI (stdlib only) that walks a repo, sends a compact catalog to an OpenAI-compatible model, and prints ranked paths with reasons.

Default endpoint: `https://atmorouter.dev/v1`. Default model: `cb/deepseek-v4.1-flash` (confirm it is still in the [live catalog](https://atmorouter.dev/models) before you rely on it).

```bash
export ATMOROUTER_API_KEY="ar-xxxxxxxx"
chmod +x askcode
./askcode "where do we refresh expired sessions?"
./askcode "which file computes invoice totals" --json
```

This example talks to any OpenAI-compatible API if you set `ASKCODE_BASE_URL`, `ASKCODE_MODEL`, and `OPENAI_API_KEY`.

## License

MIT
