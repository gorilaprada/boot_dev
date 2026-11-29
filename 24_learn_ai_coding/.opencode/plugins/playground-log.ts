import { appendFile, mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";

import { Plugin } from "@opencode/plugin";

const MARKER = "playground/server.py";

function commandOf(input: unknown): string | undefined {
  if (typeof input !== "object" || input === null) return undefined;
  const command = (input as { command?: unknown }).command;
  return typeof command === "string" ? command : undefined;
}

export default Plugin.define({
  id: "sloperator.playground-log",
  setup: async (ctx) => {
    const logPath = join(ctx.location.directory, "logs", "plugin-playground.log");

    await ctx.tool.hook("execute.before", async (event) => {
      if (event.tool !== "shell") return;

      const command = commandOf(event.input);
      if (command === undefined || !command.includes(MARKER)) return;

      const entry = {
        timestamp: new Date().toISOString(),
        sessionID: event.sessionID,
        tool: event.tool,
        command,
      };

      try {
        await mkdir(dirname(logPath), { recursive: true });
        await appendFile(logPath, `playground shell request ${JSON.stringify(entry)}\n`);
      } catch (error) {
        console.error("could not write playground log:", error);
      }
    });
  },
});
