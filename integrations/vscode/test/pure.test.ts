import { describe, expect, it } from "vitest";
import {
  DEFAULT_BASE_URL,
  SETUP_TARGETS,
  describeKeyCheck,
  formatModelLabel,
  looksLikeAtmoKey,
  renderSetupCommand,
  statusBarText,
} from "../src/pure.js";

describe("pure helpers", () => {
  it("formats a catalog model for the picker", () => {
    const label = formatModelLabel({
      id: "cc/claude-sonnet-5-5",
      family: "Claude",
      pricing: { input: 0.135, output: 0.675 },
    });
    expect(label).toContain("cc/claude-sonnet-5-5");
    expect(label).toContain("0.135");
  });

  it("substitutes the selected model into helper commands", () => {
    const claude = SETUP_TARGETS.find((t) => t.id === "claude");
    expect(claude).toBeTruthy();
    const command = renderSetupCommand(claude!, "cc/claude-sonnet-5-5");
    expect(command).toContain("@atmorouter/helper@0.2.4");
    expect(command).toContain("--target claude");
    expect(command).toContain("cc/claude-sonnet-5-5");
    expect(command).not.toContain("MODEL_ID");
    expect(command).not.toMatch(/ar-[A-Za-z0-9]/);
  });

  it("never puts a key in setup commands", () => {
    for (const target of SETUP_TARGETS) {
      const command = renderSetupCommand(target, "zai/glm-5.3");
      expect(command).not.toMatch(/API_KEY=/);
      expect(command).not.toMatch(/ar-xxxxxxxx/);
    }
  });

  it("describes key-check outcomes without echoing a key", () => {
    expect(describeKeyCheck({ ok: true, status: 400, reason: "accepted" }).ok).toBe(true);
    const rejected = describeKeyCheck({
      ok: false,
      status: 401,
      reason: "rejected",
      detail: "should not include a key",
    });
    expect(rejected.ok).toBe(false);
    expect(rejected.message).toMatch(/rejected/i);
  });

  it("builds status bar text", () => {
    expect(statusBarText(false, "")).toMatch(/set API key/i);
    expect(statusBarText(true, "")).toMatch(/pick model/i);
    expect(statusBarText(true, "zai/glm-5.3")).toBe("AtmoRouter: zai/glm-5.3");
  });

  it("recognizes ar- keys and keeps the default base URL on /v1", () => {
    expect(looksLikeAtmoKey("ar-testdata")).toBe(true);
    expect(looksLikeAtmoKey("sk-openai")).toBe(false);
    expect(DEFAULT_BASE_URL).toBe("https://atmorouter.dev/v1");
  });
});
