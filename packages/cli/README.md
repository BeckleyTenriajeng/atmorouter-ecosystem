# @atmorouter/cli

Thin command-line client for the AtmoRouter public catalog and a no-charge key check.

It does **not** configure Claude Code, Cursor, or other agents. Use the official helper for that:

```bash
npx @atmorouter/helper@0.2.4 --help
```

```bash
export ATMOROUTER_API_KEY="ar-xxxxxxxx"

atmorouter models
atmorouter models --search claude
atmorouter models --search glm --json
atmorouter check-key
```

This package is developed in the monorepo. It is not published to npm until that step is separately approved.
