import * as vscode from "vscode";
import { AtmoRouter } from "@atmorouter/sdk";
import {
  CATALOG_URL,
  DASHBOARD_BALANCE_NOTE,
  DASHBOARD_USAGE_URL,
  DEFAULT_BASE_URL,
  HELPER_DOCS_URL,
  SECRET_KEY,
  SETUP_TARGETS,
  describeKeyCheck,
  formatModelDetail,
  formatModelLabel,
  looksLikeAtmoKey,
  renderSetupCommand,
  statusBarText,
} from "./pure";

let statusBar: vscode.StatusBarItem | undefined;

function baseUrl(): string {
  return (
    vscode.workspace.getConfiguration("atmorouter").get<string>("baseUrl")?.trim() ||
    DEFAULT_BASE_URL
  );
}

function selectedModel(): string {
  return vscode.workspace.getConfiguration("atmorouter").get<string>("model")?.trim() || "";
}

async function setSelectedModel(modelId: string): Promise<void> {
  await vscode.workspace.getConfiguration("atmorouter").update("model", modelId, vscode.ConfigurationTarget.Global);
}

function client(apiKey?: string): AtmoRouter {
  return new AtmoRouter({ baseUrl: baseUrl(), apiKey, userAgent: "AtmoRouter-VSCode/0.1.0" });
}

async function refreshStatus(context: vscode.ExtensionContext): Promise<void> {
  if (!statusBar) return;
  const hasKey = Boolean(await context.secrets.get(SECRET_KEY));
  statusBar.text = statusBarText(hasKey, selectedModel());
  statusBar.tooltip = hasKey
    ? "AtmoRouter: pick a model or open setup"
    : "AtmoRouter: set your API key (stored in Secret Storage)";
  statusBar.command = hasKey ? "atmorouter.pickModel" : "atmorouter.setApiKey";
}

export async function activate(context: vscode.ExtensionContext): Promise<void> {
  statusBar = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, 80);
  statusBar.show();
  context.subscriptions.push(statusBar);

  context.subscriptions.push(
    vscode.commands.registerCommand("atmorouter.setApiKey", async () => {
      const value = await vscode.window.showInputBox({
        title: "AtmoRouter API key",
        prompt: "The key is stored in VS Code Secret Storage, not in settings.json.",
        password: true,
        ignoreFocusOut: true,
        placeHolder: "ar-…",
      });
      if (value === undefined) return;
      const trimmed = value.trim();
      if (!trimmed) {
        vscode.window.showWarningMessage("No key entered.");
        return;
      }
      if (!looksLikeAtmoKey(trimmed)) {
        const proceed = await vscode.window.showWarningMessage(
          "This does not look like an AtmoRouter key (expected ar- prefix). Store it anyway?",
          "Store",
          "Cancel",
        );
        if (proceed !== "Store") return;
      }
      await context.secrets.store(SECRET_KEY, trimmed);
      await refreshStatus(context);
      vscode.window.showInformationMessage("AtmoRouter API key saved in Secret Storage.");
    }),
    vscode.commands.registerCommand("atmorouter.clearApiKey", async () => {
      await context.secrets.delete(SECRET_KEY);
      await refreshStatus(context);
      vscode.window.showInformationMessage("AtmoRouter API key removed from Secret Storage.");
    }),
    vscode.commands.registerCommand("atmorouter.checkKey", async () => {
      const apiKey = await context.secrets.get(SECRET_KEY);
      if (!apiKey) {
        const action = await vscode.window.showWarningMessage(
          "No AtmoRouter API key in Secret Storage.",
          "Set API Key",
        );
        if (action === "Set API Key") await vscode.commands.executeCommand("atmorouter.setApiKey");
        return;
      }
      const result = await client(apiKey).checkKey();
      const described = describeKeyCheck(result);
      if (described.ok) vscode.window.showInformationMessage(described.message);
      else vscode.window.showErrorMessage(described.message);
    }),
    vscode.commands.registerCommand("atmorouter.pickModel", async () => {
      const models = await vscode.window.withProgress(
        { location: vscode.ProgressLocation.Notification, title: "Loading AtmoRouter catalog…" },
        async () => client().listModels(),
      );
      const items = models.map((model) => ({
        label: formatModelLabel(model),
        description: formatModelDetail(model),
        modelId: model.id,
      }));
      const picked = await vscode.window.showQuickPick(items, {
        title: "AtmoRouter models",
        placeHolder: "Search the live catalog",
        matchOnDescription: true,
      });
      if (!picked) return;
      await setSelectedModel(picked.modelId);
      await refreshStatus(context);
      vscode.window.showInformationMessage(`Selected ${picked.modelId}. Copy it into Copilot Chat, Cline, or Roo, or run AtmoRouter: Show Client Setup.`);
    }),
    vscode.commands.registerCommand("atmorouter.copyBaseUrl", async () => {
      await vscode.env.clipboard.writeText(baseUrl());
      vscode.window.showInformationMessage(`Copied ${baseUrl()}`);
    }),
    vscode.commands.registerCommand("atmorouter.copyModelId", async () => {
      const model = selectedModel();
      if (!model) {
        const action = await vscode.window.showWarningMessage("No model selected.", "Pick Model");
        if (action === "Pick Model") await vscode.commands.executeCommand("atmorouter.pickModel");
        return;
      }
      await vscode.env.clipboard.writeText(model);
      vscode.window.showInformationMessage(`Copied ${model}`);
    }),
    vscode.commands.registerCommand("atmorouter.showSetup", async () => {
      const model = selectedModel() || "MODEL_ID";
      const picked = await vscode.window.showQuickPick(
        SETUP_TARGETS.map((target) => ({
          label: target.label,
          description: target.id,
          detail: target.notes,
          target,
        })),
        { title: "AtmoRouter client setup (official helper)", ignoreFocusOut: true },
      );
      if (!picked) return;
      const command = renderSetupCommand(picked.target, model);
      await vscode.env.clipboard.writeText(command);
      const open = await vscode.window.showInformationMessage(
        `Copied the ${picked.target.label} helper command. ${picked.target.notes}`,
        "Open helper docs",
      );
      if (open) await vscode.env.openExternal(vscode.Uri.parse(HELPER_DOCS_URL));
    }),
    vscode.commands.registerCommand("atmorouter.openDashboard", async () => {
      await vscode.env.openExternal(vscode.Uri.parse(DASHBOARD_USAGE_URL));
      vscode.window.showInformationMessage(DASHBOARD_BALANCE_NOTE);
    }),
    vscode.commands.registerCommand("atmorouter.openCatalog", async () => {
      await vscode.env.openExternal(vscode.Uri.parse(CATALOG_URL));
    }),
    vscode.commands.registerCommand("atmorouter.openHelperDocs", async () => {
      await vscode.env.openExternal(vscode.Uri.parse(HELPER_DOCS_URL));
    }),
    vscode.workspace.onDidChangeConfiguration((event) => {
      if (event.affectsConfiguration("atmorouter")) void refreshStatus(context);
    }),
  );

  await refreshStatus(context);
}

export function deactivate(): void {
  statusBar?.dispose();
  statusBar = undefined;
}
