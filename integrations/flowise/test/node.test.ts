import { describe, expect, it } from "vitest";
import { ATMOROUTER_BASE_URL, ChatAtmoRouter_ChatModels, buildChatConfig } from "../nodes/ChatAtmoRouter/ChatAtmoRouter";

describe("ChatAtmoRouter reference node", () => {
  it("defaults the base path to the public /v1 endpoint", () => {
    expect(ATMOROUTER_BASE_URL).toBe("https://atmorouter.dev/v1");
    const config = buildChatConfig({ inputs: { modelName: "zai/glm-5.3" } }, "ar-test");
    expect(config.configuration?.baseURL).toBe("https://atmorouter.dev/v1");
    expect(config.modelName).toBe("zai/glm-5.3");
  });

  it("lets callers override the base path and requires a model id", async () => {
    const node = new ChatAtmoRouter_ChatModels();
    await expect(node.init({ inputs: { apiKey: "ar-test" } })).rejects.toThrow(/model id/i);
    const config = await node.init({
      inputs: { apiKey: "ar-test", modelName: "cc/claude-sonnet-5-5", basepath: "https://example.test/v1" },
    });
    expect((config as { configuration?: { baseURL?: string } }).configuration?.baseURL).toBe(
      "https://example.test/v1",
    );
  });
});
