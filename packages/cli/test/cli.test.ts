import { describe, expect, it, vi } from "vitest";
import { AtmoRouter } from "@atmorouter/sdk";
import { run } from "../src/cli.js";

function mockClient(impl: Partial<AtmoRouter>): AtmoRouter {
  return impl as AtmoRouter;
}

describe("cli", () => {
  it("prints help and exits 0 for --help", async () => {
    const lines: string[] = [];
    const code = await run({ argv: ["--help"], stdout: (l) => lines.push(l) });
    expect(code).toBe(0);
    expect(lines.join("\n")).toMatch(/@atmorouter\/helper/);
    expect(lines.join("\n")).toMatch(/atmorouter models/);
  });

  it("lists models and supports --search and --json", async () => {
    const client = mockClient({
      listModels: vi.fn(async () => [
        { id: "zai/glm-5.3", pricing: { input: 0.0035, output: 0.011 } },
        { id: "cc/claude-sonnet-5-5" },
      ]),
      findModels: vi.fn(async (q: string) =>
        q.includes("claude") ? [{ id: "cc/claude-sonnet-5-5" }] : [],
      ),
    });
    const lines: string[] = [];
    const code = await run({
      argv: ["models", "--search", "claude", "--json"],
      stdout: (l) => lines.push(l),
      client,
    });
    expect(code).toBe(0);
    expect(JSON.parse(lines.join("\n"))).toEqual([{ id: "cc/claude-sonnet-5-5" }]);
  });

  it("check-key reports acceptance", async () => {
    const client = mockClient({
      checkKey: vi.fn(async () => ({ ok: true as const, status: 400, reason: "accepted" as const })),
    });
    const lines: string[] = [];
    const code = await run({
      argv: ["check-key"],
      env: { ATMOROUTER_API_KEY: "ar-test" },
      stdout: (l) => lines.push(l),
      client,
    });
    expect(code).toBe(0);
    expect(lines.join("\n")).toMatch(/Key accepted/);
  });

  it("check-key without a key exits 2", async () => {
    const err: string[] = [];
    const code = await run({
      argv: ["check-key"],
      env: {},
      stderr: (l) => err.push(l),
    });
    expect(code).toBe(2);
    expect(err.join("\n")).toMatch(/ATMOROUTER_API_KEY/);
  });
});
