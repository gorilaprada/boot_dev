import { spawn } from "node:child_process";

import { Plugin } from "@opencode/plugin";

interface RunSlopResult {
  stdout: string;
  stderr: string;
  exitCode: number;
}

function runSloperator(cwd: string, file: string): Promise<RunSlopResult> {
  return new Promise((resolve) => {
    const child = spawn("uv", ["run", "--no-active", "sloperator.py", file], { cwd });

    let stdout = "";
    let stderr = "";

    child.stdout.setEncoding("utf8");
    child.stderr.setEncoding("utf8");
    child.stdout.on("data", (chunk: string) => {
      stdout += chunk;
    });
    child.stderr.on("data", (chunk: string) => {
      stderr += chunk;
    });

    child.on("error", (error) => {
      resolve({ stdout, stderr: stderr + error.message, exitCode: -1 });
    });
    child.on("close", (code) => {
      resolve({ stdout, stderr, exitCode: code ?? -1 });
    });
  });
}

export default Plugin.define({
  id: "sloperator.run-slop",
  setup: async (ctx) => {
    await ctx.tool.transform((tools) => {
      tools.add({
        name: "run_slop",
        description: "Run a SlopLang program with Sloperator and return its output",
        input: {
          type: "object",
          properties: {
            file: {
              type: "string",
              description:
                "Path to the .slop file, relative to the project root or absolute",
            },
          },
          required: ["file"],
          additionalProperties: false,
        },
        options: { codemode: false },
        execute: async (input) => {
          const { file } = input as { file: string };
          const result = await runSloperator(ctx.location.directory, file);
          return { content: JSON.stringify(result) };
        },
      });
    });

    await ctx.tool.transform((tools) => {
      tools.update("run_slop", (tool) => {
        tool.description +=
          " Use this tool to run individual .slop examples when checking language behavior. Use the test suite for regression testing.";
      });
    });
  },
});
