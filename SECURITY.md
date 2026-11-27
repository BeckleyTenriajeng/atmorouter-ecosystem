# Security

If you believe you have found a security issue in this repository or in the AtmoRouter service, please **do not** open a public GitHub issue.

Email the AtmoRouter team through the contact options on [atmorouter.dev](https://atmorouter.dev), and include steps to reproduce. Do not attach live API keys, session cookies, or unredacted request logs that contain prompts.

This monorepo's packages talk to `https://atmorouter.dev`. Treat `ar-` keys as secrets. The dashboard Management API (`/api/dashboard/*`) authenticates with a login session, not an inference key — client tools in this repo must not try to scrape a session cookie to show balance.
