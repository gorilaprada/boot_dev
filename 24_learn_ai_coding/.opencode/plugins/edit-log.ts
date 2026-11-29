import { appendFile, mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";

import { Plugin } from "@opencode/plugin";

const LOGGED_TOOLS = new Set(["edit", "write", "patch"]);

export default Plugin.define({
  id: "sloperator.edit-log",
  setup: async (ctx) => {
    const logPath = join(ctx.location.directory, "logs", "plugin-tools.log");

    await ctx.tool.hook("execute.after", async (event) => {
      if (!LOGGED_TOOLS.has(event.tool)) return;
      if (event.status !== "completed") return;

      const entry = {
        timestamp: new Date().toISOString(),
        sessionID: event.sessionID,
        tool: event.tool,
        status: event.status,
      };

      try {
        await mkdir(dirname(logPath), { recursive: true });
        await appendFile(logPath, `${JSON.stringify(entry)}\n`);
      } catch (error) {
        console.error("could not write tool log:", error);
      }
    });
  },
});
