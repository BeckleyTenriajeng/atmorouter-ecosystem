import { describe, expect, it } from "vitest";
import { AtmoRouter } from "../src/client.js";

describe("live GET /v1/models", () => {
  it("returns a non-empty catalog of family/model ids", async () => {
    const client = new AtmoRouter();
    const models = await client.listModels();
    expect(models.length).toBeGreaterThan(10);
    expect(models.every((m) => typeof m.id === "string" && m.id.includes("/"))).toBe(true);
  });
});
