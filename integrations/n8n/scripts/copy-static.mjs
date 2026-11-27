import { copyFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const destDir = join(root, "dist/nodes/AtmoRouter");
mkdirSync(destDir, { recursive: true });
copyFileSync(join(root, "nodes/AtmoRouter/atmorouter.svg"), join(destDir, "atmorouter.svg"));
console.log("copied icon");
