# Publishing AtmoRouter packages

This is the human checklist for shipping the public packages in this repository. Workflows are already in the repo. Release tags have **not** been pushed, because trusted-publisher and marketplace publisher setup is not in place yet.

Use the official AtmoRouter accounts where they already exist. Do not create a second npm owner or a second VS Code publisher ID.

| Artifact | Name | Tag to push after setup | Registry |
| --- | --- | --- | --- |
| TypeScript SDK | `@atmorouter/sdk` | `sdk-v0.1.0` (must match `packages/sdk/package.json`) | npm |
| CLI | `@atmorouter/cli` | `cli-v0.1.0` | npm — push **after** the same SDK version is on npm (the CLI depends on it) |
| n8n community node | `n8n-nodes-atmorouter` | `n8n-v0.1.0` | npm, then n8n Creator Portal |
| VS Code extension | `atmorouter.atmorouter` | `vscode-v0.1.0` | Visual Studio Marketplace and Open VSX |
| Dify plugin | `BeckleyTenriajeng/atmorouter` | no git tag | PR to `langgenius/dify-plugins` (do not open until the contact email is a monitored inbox) |

Workflows:

- npm (with `--provenance` and `id-token: write`): [`.github/workflows/publish-npm.yml`](.github/workflows/publish-npm.yml)
- VS Code Marketplace (vsce `--oidc`) and Open VSX: [`.github/workflows/publish-vscode.yml`](.github/workflows/publish-vscode.yml)

Push a tag only when the matching row below is done. A tag without setup just fails the workflow.

```bash
git tag sdk-v0.1.0
git push origin sdk-v0.1.0
```

---

## 1. npm org, first publish, and trusted publisher

**Account:** npm user `atmorouter` (the current maintainer of [`@atmorouter/helper`](https://www.npmjs.com/package/@atmorouter/helper); `_npmUser` email is `admin@atmorouter.dev`). Sign in as that user, not a personal npm account. The `@atmorouter` scope already exists; `@atmorouter/sdk`, `@atmorouter/cli`, and the unscoped name `n8n-nodes-atmorouter` were all unpublished (HTTP 404) as of 27 Nov 2026.

OIDC trusted publishing **cannot create a brand-new package**. The first version of each name needs a token (or an interactive `npm publish`). n8n verification, since 1 May 2026, requires the package to have been published **from GitHub Actions with a provenance statement**, so do not first-publish `n8n-nodes-atmorouter` from a laptop. Use the workflow plus a short-lived token, then switch to a Trusted Publisher.

### 1a. Sign in

1. Open https://www.npmjs.com/login
2. Log in as `atmorouter` (password / 2FA for `admin@atmorouter.dev`).
3. Confirm you see the `@atmorouter` packages at https://www.npmjs.com/~atmorouter or https://www.npmjs.com/settings/atmorouter/packages

### 1b. Create a granular token for the first publish only

1. Open https://www.npmjs.com/settings/atmorouter/tokens
2. Click **Generate New Token** → **Granular Access Token**.
3. Fill in:
   - **Token name:** `atmorouter-ecosystem first publish` (or similar)
   - **Expiration:** a short window (7 days is enough)
   - **Permissions:** Read and write
   - **Packages and scopes:** allow publish of `@atmorouter/sdk`, `@atmorouter/cli`, and a **new** unscoped package named `n8n-nodes-atmorouter` (npm's UI may label this as permission to publish new packages, or you select the `@atmorouter` scope plus “add package” for the unscoped name)
4. Copy the token once. Do not paste it into chat, git, or a ticket.
5. Store it as a GitHub Actions secret on this repo:
   - URL: https://github.com/BeckleyTenriajeng/atmorouter-ecosystem/settings/secrets/actions
   - **New repository secret**
   - Name: `NPM_TOKEN` (this is the name `publish-npm.yml` reads)
   - Value: the granular token
   - Account that can add the secret: GitHub user `BeckleyTenriajeng` (or anyone with admin on this repo)

### 1c. Push the npm tags (in this order)

From a clone of `main`, after the secret exists:

```bash
git tag sdk-v0.1.0 && git push origin sdk-v0.1.0
# wait until the "Publish npm" workflow is green, then:
git tag cli-v0.1.0 && git push origin cli-v0.1.0
git tag n8n-v0.1.0 && git push origin n8n-v0.1.0
```

Watch https://github.com/BeckleyTenriajeng/atmorouter-ecosystem/actions

Expected package URLs after a successful run:

- https://www.npmjs.com/package/@atmorouter/sdk
- https://www.npmjs.com/package/@atmorouter/cli
- https://www.npmjs.com/package/n8n-nodes-atmorouter

On each package page, confirm a **Provenance** attestation that names this GitHub repository and `publish-npm.yml`.

### 1d. Attach a Trusted Publisher (after each first version exists)

For each of `@atmorouter/sdk`, `@atmorouter/cli`, and `n8n-nodes-atmorouter`:

1. Open the package **Settings** (examples):
   - https://www.npmjs.com/package/@atmorouter/sdk/access
   - https://www.npmjs.com/package/@atmorouter/cli/access
   - https://www.npmjs.com/package/n8n-nodes-atmorouter/access
2. Find **Trusted Publisher** (docs: https://docs.npmjs.com/trusted-publishers).
3. Choose **GitHub Actions**.
4. Fill in:
   - **Organization or user:** `BeckleyTenriajeng`
   - **Repository:** `atmorouter-ecosystem`
   - **Workflow filename:** `publish-npm.yml` (filename only, including `.yml`)
   - **Environment name:** leave blank (the workflow does not use a GitHub environment)
   - **Allowed actions:** allow direct `npm publish` (needed by this workflow). You can also leave staged publishing enabled.
5. Save.

After all three publishers are saved, delete the `NPM_TOKEN` secret from https://github.com/BeckleyTenriajeng/atmorouter-ecosystem/settings/secrets/actions and revoke the token at https://www.npmjs.com/settings/atmorouter/tokens. Later releases only need a new matching tag.

---

## 2. Visual Studio Marketplace publisher

**Account:** a Microsoft account Sabriel controls and will keep. Prefer the same mailbox as `admin@atmorouter.dev` if that address can sign in to Microsoft. The publisher **ID must be `atmorouter`** — it is already hard-coded in `integrations/vscode/package.json` and cannot be changed later without republishing under a new identity. No publisher named `atmorouter` had any extensions as of 27 Nov 2026.

Global Azure DevOps PATs are being retired; this repo publishes with OIDC, so you should not need a long-lived Marketplace PAT.

### 2a. Create the publisher

1. Open https://marketplace.visualstudio.com/manage
2. Sign in with that Microsoft account. If Azure DevOps asks you to create an organization, complete that with the same account (https://aka.ms/SignupAzureDevOps).
3. Click **Create publisher** in the left pane (direct form: https://marketplace.visualstudio.com/manage/createpublisher).
4. Fill in:
   - **ID:** `atmorouter` (mandatory, immutable)
   - **Name:** `AtmoRouter`
   - Optional: website `https://atmorouter.dev`, support/repo `https://github.com/BeckleyTenriajeng/atmorouter-ecosystem`
5. Click **Create**.

Official walkthrough: https://code.visualstudio.com/api/working-with-extensions/publishing-extension#_create-a-publisher

### 2b. Trusted Publishing policy

1. Stay on https://marketplace.visualstudio.com/manage
2. Open the `atmorouter` publisher.
3. Select **Trusted Publishing**.
4. Expand **Create** and fill in:
   - **Policy name:** `atmorouter-ecosystem publish-vscode`
   - **Repository owner:** `BeckleyTenriajeng`
   - **Repository:** `atmorouter-ecosystem`
   - **Workflow:** `publish-vscode.yml`
   - **Environment:** leave empty
5. Click **Create**.

Docs: https://code.visualstudio.com/api/working-with-extensions/publishing-extension and https://developer.microsoft.com/blog/trusted-publishing-visual-studio-marketplace/

Do not push `vscode-v0.1.0` until this policy exists (and, if you also want Open VSX on the same tag, until section 3 is far enough along for a first publish).

Expected Marketplace URL after a successful run: https://marketplace.visualstudio.com/items?itemName=atmorouter.atmorouter

---

## 3. Eclipse account, Open VSX Publisher Agreement, and namespace

**Account:** an Eclipse Foundation account whose **GitHub Username** is `BeckleyTenriajeng`, then Open VSX logged in with that same GitHub account. The extension namespace must be `atmorouter` (the `publisher` field). The Open VSX namespace `atmorouter` returned 404 as of 27 Nov 2026.

Trusted publishing on Open VSX can only be registered **after** the first version of the extension exists. The first version is published with an access token stored as the `OVSX_PAT` repo secret. The workflow uses that secret when it is present, and `--trusted-publishing` otherwise.

### 3a. Eclipse account and Publisher Agreement

1. Register at https://accounts.eclipse.org/user/register
   - Use a monitored email Sabriel reads (for example `admin@atmorouter.dev`).
   - Set **GitHub Username** to `BeckleyTenriajeng`.
2. Log in to https://open-vsx.org with GitHub (`BeckleyTenriajeng`).
3. Open https://open-vsx.org/user-settings/profile
4. Click **Log in with Eclipse** and authorize the Eclipse account from step 1.
5. Click **Show Publisher Agreement**, read it, and click **Agree** if you consent.
   - Legal text: https://www.eclipse.org/legal/open-vsx-registry-publisher-agreement/
   - Walkthrough: https://github.com/eclipse-openvsx/openvsx/wiki/Publishing-Extensions

### 3b. Namespace and first-publish token

1. Open https://open-vsx.org/user-settings/tokens
2. Click **Generate New Token**, description `atmorouter-ecosystem first publish`, then copy the value once (it is not shown again).
3. Create the namespace (this needs the token; run it yourself, not in chat):

   ```bash
   npx ovsx create-namespace atmorouter -p PASTE_TOKEN_HERE
   ```

4. Store the same token as a GitHub Actions secret:
   - URL: https://github.com/BeckleyTenriajeng/atmorouter-ecosystem/settings/secrets/actions
   - Name: `OVSX_PAT`
5. Optional but recommended for the verified badge: claim ownership of the `atmorouter` namespace by opening an issue at https://github.com/EclipseFdn/open-vsx.org/issues following https://github.com/eclipse-openvsx/openvsx/wiki/Namespace-Access

### 3c. After the first Open VSX version is live

1. Open https://open-vsx.org/user-settings/trusted-publishers
2. Pick namespace `atmorouter` and register a GitHub Actions publisher:
   - **Organization or User name:** `BeckleyTenriajeng`
   - **Repository name:** `atmorouter-ecosystem`
   - **Workflow filename:** `publish-vscode.yml`
   - **Environment name:** leave empty
3. Delete the `OVSX_PAT` secret and revoke the token at https://open-vsx.org/user-settings/tokens

Expected Open VSX URL after a successful run: https://open-vsx.org/extension/atmorouter/atmorouter

When both the Marketplace policy (section 2b) and the Open VSX namespace + `OVSX_PAT` (section 3b) are ready, push one tag:

```bash
git tag vscode-v0.1.0 && git push origin vscode-v0.1.0
```

---

## 4. n8n Creator Portal submission

**Account:** Sabriel's n8n creator account, signed up with a monitored email. Do this only after `n8n-nodes-atmorouter` is on npm **with GitHub Actions provenance** (section 1). Reviews can take up to about four weeks. n8n Cloud only shows verified community nodes.

1. Open https://creators.n8n.io (nodes: https://creators.n8n.io/nodes)
2. Create a creator account or sign in.
3. Open **Nodes** and choose **Submit node package**.
4. Paste the full npm URL: `https://www.npmjs.com/package/n8n-nodes-atmorouter`
5. Confirm it is the right package, accept the confirmation checkbox, and submit.
6. Complete the portal's automated package check.
7. When asked for a walkthrough, record a short video (or Loom) that shows:
   - the npm package page
   - installing the community package in a local or self-hosted n8n
   - adding the AtmoRouter node, setting the credential (`https://atmorouter.dev/v1` plus an `ar-` key), running list-models or a chat call
   - a successful execution (keep the API key off screen)
8. Upload the video or paste the Loom URL in the portal.

Docs: https://docs.n8n.io/connect/create-nodes/deploy-your-node/submit-community-nodes  
Verification rules: https://docs.n8n.io/connect/create-nodes/build-your-node/reference/verification-guidelines

---

## 5. Dify Marketplace PR (prepared, not opened)

**Account:** GitHub `BeckleyTenriajeng` (this is already the `author` in `integrations/dify/manifest.yaml` and must match the PR author).

The Marketplace contact field still uses the GitHub noreply address `182411926+BeckleyTenriajeng@users.noreply.github.com`. That is not a monitored inbox. **Do not open the PR until `contact` in `integrations/dify/manifest.yaml` is a real mailbox Sabriel reads** (for example `admin@atmorouter.dev`, if that mailbox is watched). Then rebuild the `.difypkg` and replace the file on the prepared branch.

Prepared work (already on GitHub, PR not opened):

- Fork: https://github.com/BeckleyTenriajeng/dify-plugins (from `langgenius/dify-plugins`)
- Branch: `add-atmorouter-0.1.0` (commit `59bf2bf`)
- Path: `BeckleyTenriajeng/atmorouter/atmorouter-0.1.0.difypkg` (exactly one `.difypkg`, as required)
- Compare (do not open until the contact email is fixed): https://github.com/langgenius/dify-plugins/compare/main...BeckleyTenriajeng:dify-plugins:add-atmorouter-0.1.0
- Upstream docs: https://docs.dify.ai/en/develop-plugin/publishing/marketplace-listing/submit-plugin-to-marketplace
- Requirements: https://github.com/langgenius/dify-plugins/blob/main/docs/plugin-submission-requirements.md
- PR template: https://github.com/langgenius/dify-plugins/blob/main/.github/pull_request_template.md

When the email is fixed and the package is rebuilt, open a PR from `BeckleyTenriajeng/dify-plugins:add-atmorouter-0.1.0` to `langgenius/dify-plugins:main` (not draft only once the body is complete). Use the body in [docs/dify-marketplace-pr-draft.md](docs/dify-marketplace-pr-draft.md). Suggested title: `Add AtmoRouter model provider 0.1.0`. Risk level is **Medium** because the plugin sends user prompts to `atmorouter.dev`.

---

## 6. Things only a human can do (impact order)

1. Log in to npm as `atmorouter` and add the short-lived `NPM_TOKEN` secret (section 1). This unblocks `@atmorouter/sdk`, `@atmorouter/cli`, and `n8n-nodes-atmorouter`, including n8n provenance.
2. After those workflow runs succeed, attach Trusted Publishers and delete the token (section 1d).
3. Create Visual Studio Marketplace publisher `atmorouter` and the OIDC policy (section 2).
4. Create the Eclipse account, sign the Open VSX Publisher Agreement, create namespace `atmorouter`, and add `OVSX_PAT` (section 3).
5. Push `vscode-v0.1.0` once 3 and 4 are ready; then switch Open VSX to trusted publishing.
6. Submit `n8n-nodes-atmorouter` in the Creator Portal, including the walkthrough video (section 4).
7. Put a monitored email in the Dify manifest `contact` field, rebuild the `.difypkg`, and open the prepared Marketplace PR (section 5).

No npm, VSCE, OVSX, or Dify CLI credentials were present on the build box when this checklist was written, and no release tags were pushed.
