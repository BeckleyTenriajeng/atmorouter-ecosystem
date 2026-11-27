# Dify Marketplace PR draft

Do not open this PR until `integrations/dify/manifest.yaml` `contact` is a monitored email and the `.difypkg` on the fork branch has been rebuilt from that manifest.

- Base: `langgenius/dify-plugins` `main`
- Head: `BeckleyTenriajeng/dify-plugins` `add-atmorouter-0.1.0`
- Compare: https://github.com/langgenius/dify-plugins/compare/main...BeckleyTenriajeng:dify-plugins:add-atmorouter-0.1.0
- Title: `Add AtmoRouter model provider 0.1.0`

Paste the following as the PR body (replace `CONTACT_EMAIL_HERE`).

---

# Plugin Submission

## Plugin information

- **Author**: BeckleyTenriajeng
- **Plugin name**: atmorouter
- **Version**: 0.1.0
- **Source repository**: https://github.com/BeckleyTenriajeng/atmorouter-ecosystem/tree/main/integrations/dify
- **Contact**: CONTACT_EMAIL_HERE

## Submission type

- [x] New plugin
- [ ] Version update

## What changed

New model-provider plugin for the AtmoRouter OpenAI-compatible gateway (`https://atmorouter.dev/v1`). Users configure an `ar-` API key and a live catalog model ID such as `zai/glm-5.3` or `cc/claude-sonnet-5-5`. The official `langgenius/openai_api_compatible` provider already works with AtmoRouter; this plugin exists so AtmoRouter is discoverable in the Marketplace with the correct base URL and docs.

## Risk level

- [ ] Low risk
- [x] Medium risk
- [ ] High risk

The plugin sends user prompts and conversation content to the fixed HTTPS API at `atmorouter.dev`. It does not execute user-controlled code, commands, SQL, filesystem operations, browser automation, or arbitrary URLs.

## Required checks

- [x] I have read and followed the [Marketplace submission requirements](https://github.com/langgenius/dify-plugins/blob/main/docs/plugin-submission-requirements.md).
- [x] I have read and comply with the [Plugin Development Guidelines](https://docs.dify.ai/en/develop-plugin/publishing/standards/contributor-covenant-code-of-conduct).
- [ ] I tested this plugin on Dify Community Edition and Dify Cloud, or documented any limitation below.
- [x] The package contains only files needed at runtime.
- [x] The package does not contain secrets, local credentials, `.env` files, `.git` directories, virtual environments, caches, logs, or IDE files.
- [x] The package does not contain executables or bundled binaries, or I explained why they are required below.
- [x] The plugin README includes setup steps, usage instructions, required APIs or credentials, connection requirements, and the source repository link.
- [x] The plugin includes `PRIVACY.md` or a hosted privacy policy, and `manifest.yaml` references it.
- [x] All user-facing text is primarily in English, with any localized README files following the [i18n guidance](https://docs.dify.ai/en/develop-plugin/features-and-specs/plugin-types/multilingual-readme).

## Security and privacy notes

None of the high-risk capabilities apply. The plugin forwards model requests to `atmorouter.dev` using the user-supplied API key. No other user data is collected by the plugin. See `PRIVACY.md` in the package.

## Local validation

```bash
python3 validator/validate-difypkg.py atmorouter-0.1.0.difypkg --output-dir ./validation-report
```

The marketplace toolkit reported 0 blocking failures. Expected warnings include the declared outbound domain `atmorouter.dev`.

## Reviewer notes

- `author` is `BeckleyTenriajeng` to match the GitHub account opening this PR.
- Manifest `repo` is https://github.com/BeckleyTenriajeng/atmorouter-ecosystem (plugin source lives in `integrations/dify`).
- Before opening: replace the GitHub noreply `contact` with a monitored email and rebuild the `.difypkg`.
- Testing on Dify Community Edition / Dify Cloud still needs to be confirmed by the maintainer; leave that checkbox unchecked until that is done.
