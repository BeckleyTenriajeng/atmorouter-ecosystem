import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const root = join(__dirname, "..");
const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));

describe("n8n package contract", () => {
  it("uses the community node naming and keywords", () => {
    expect(pkg.name).toBe("n8n-nodes-atmorouter");
    expect(pkg.keywords).toContain("n8n-community-node-package");
    expect(pkg.dependencies ?? {}).toEqual({});
    expect(pkg.peerDependencies["n8n-workflow"]).toBe("*");
  });

  it("points n8n at compiled dist/ paths", () => {
    expect(pkg.n8n.n8nNodesApiVersion).toBe(1);
    expect(pkg.n8n.credentials).toEqual(["dist/credentials/AtmoRouterApi.credentials.js"]);
    expect(pkg.n8n.nodes).toEqual(["dist/nodes/AtmoRouter/AtmoRouter.node.js"]);
    for (const p of [...pkg.n8n.credentials, ...pkg.n8n.nodes]) {
      expect(p.startsWith("dist/")).toBe(true);
    }
  });

  it("defaults the credential base URL to the public /v1 endpoint", () => {
    const source = readFileSync(join(root, "credentials/AtmoRouterApi.credentials.ts"), "utf8");
    expect(source).toContain('default: "https://atmorouter.dev/v1"');
    expect(source).toContain('url: "/models"');
  });
});
