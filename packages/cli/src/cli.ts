#!/usr/bin/env node
import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import { AtmoRouter, AtmoRouterError, DEFAULT_BASE_URL, type Model } from "@atmorouter/sdk";

const HELP = `AtmoRouter CLI — catalog and key check

Usage:
  atmorouter models [--search <text>] [--json]
  atmorouter check-key
  atmorouter --help

Environment:
  ATMOROUTER_API_KEY   Inference key (required for check-key)
  ATMOROUTER_BASE_URL  Override API base (default ${DEFAULT_BASE_URL})

This CLI does not configure coding agents. Use the official helper instead:

  npx @atmorouter/helper@0.2.4 --help

Model IDs must be copied from the live catalog (GET /v1/models).
`;

export interface RunOptions {
  argv?: string[];
  env?: NodeJS.ProcessEnv;
  stdout?: (line: string) => void;
  stderr?: (line: string) => void;
  client?: AtmoRouter;
}

function formatModel(model: Model): string {
  const input = model.pricing?.input;
  const output = model.pricing?.output;
  const price =
    input != null && output != null ? `  in $${input}/M  out $${output}/M` : "";
  const ctx = model.context_length ? `  ctx ${model.context_length}` : "";
  return `${model.id}${price}${ctx}`;
}

export async function run(options: RunOptions = {}): Promise<number> {
  const argv = options.argv ?? process.argv.slice(2);
  const env = options.env ?? process.env;
  const out = options.stdout ?? console.log;
  const err = options.stderr ?? ((line: string) => console.error(line));

  let parsed;
  try {
    parsed = parseArgs({
      args: argv,
      allowPositionals: true,
      strict: true,
      options: {
        help: { type: "boolean", short: "h" },
        search: { type: "string", short: "s" },
        json: { type: "boolean" },
        "base-url": { type: "string" },
      },
    });
  } catch (e) {
    err(e instanceof Error ? e.message : String(e));
    err(HELP);
    return 2;
  }

  if (parsed.values.help || parsed.positionals.length === 0) {
    out(HELP.trimEnd());
    return parsed.values.help || parsed.positionals.length === 0 ? (parsed.values.help ? 0 : 2) : 0;
  }

  const command = parsed.positionals[0];
  const client =
    options.client ??
    new AtmoRouter({
      baseUrl: (parsed.values["base-url"] as string | undefined) ?? env.ATMOROUTER_BASE_URL ?? DEFAULT_BASE_URL,
      apiKey: env.ATMOROUTER_API_KEY,
    });

  try {
    if (command === "models") {
      const search = parsed.values.search;
      const models = search ? await client.findModels(search) : await client.listModels();
      if (parsed.values.json) {
        out(JSON.stringify(models, null, 2));
      } else if (models.length === 0) {
        err(search ? `No models matched ${JSON.stringify(search)}.` : "The catalog returned no models.");
        return 1;
      } else {
        out(`${models.length} model(s):`);
        for (const model of models) out(formatModel(model));
      }
      return 0;
    }

    if (command === "check-key") {
      if (!env.ATMOROUTER_API_KEY && !options.client) {
        err("Missing ATMOROUTER_API_KEY. Create a key at https://atmorouter.dev and export it.");
        return 2;
      }
      const result = await client.checkKey();
      if (result.ok) {
        out(`Key accepted (HTTP ${result.status}, no inference billed).`);
        return 0;
      }
      err(`Key check ${result.reason} (HTTP ${result.status}): ${result.detail}`);
      return result.reason === "rejected" ? 1 : 3;
    }

    err(`Unknown command: ${command}`);
    err(HELP);
    return 2;
  } catch (e) {
    if (e instanceof AtmoRouterError) {
      err(e.message);
      return 1;
    }
    err(e instanceof Error ? e.message : String(e));
    return 1;
  }
}

if (isInvokedAsCli()) {
  run().then((code) => {
    process.exitCode = code;
  });
}

function isInvokedAsCli(): boolean {
  if (!process.argv[1]) return false;
  return import.meta.url === pathToFileURL(process.argv[1]).href;
}
