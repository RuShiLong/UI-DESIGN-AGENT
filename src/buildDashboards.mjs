// Static interactive previews use the existing sandboxed /templates route.
import { mkdir, writeFile } from "node:fs/promises";
import { dashboardFrames } from "./dashboardFrames.js";
await mkdir("dist/templates/dashboard-003", { recursive: true });
for (const frame of dashboardFrames)
  await writeFile("dist" + frame.previewUrl, frame.html);
