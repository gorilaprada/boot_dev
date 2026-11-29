import { spawn } from "node:child_process";
import { readdir } from "node:fs/promises";
import { join } from "node:path";

import { Plugin } from "@opencode/plugin";

interface ExampleOutput {
  name: string;
  exitCode: number;
  firstLine: string;
}

interface RunResult {
  stdout: string;
  exitCode: number;
}

function runSloperator(cwd: string, file: string): Promise<RunResult> {
  return new Promise((resolve) => {
    const child = spawn("uv", ["run", "--no-active", "sloperator.py", file], { cwd });

    let stdout = "";

    child.stdout.setEncoding("utf8");
    child.stdout.on("data", (chunk: string) => {
      stdout += chunk;
    });

    child.on("error", () => {
      resolve({ stdout, exitCode: -1 });
    });
    child.on("close", (code) => {
      resolve({ stdout, exitCode: code ?? -1 });
    });
  });
}

function firstLine(stdout: string): string {
  const newline = stdout.indexOf("\n");
  return newline === -1 ? stdout : stdout.slice(0, newline);
}

export default Plugin.define({
  id: "sloperator.example-outputs",
  setup: async (ctx) => {
    await ctx.tool.transform((tools) => {
      tools.add({
        name: "example_outputs",
        description:
          "Run every examples/*.slop file with Sloperator and return each example's name, exit code, and first output line",
        input: {
          type: "object",
          properties: {},
          additionalProperties: false,
        },
        options: { codemode: false },
        execute: async () => {
          const cwd = ctx.location.directory;
          const examplesDir = join(cwd, "examples");
          const files = (await readdir(examplesDir))
            .filter((file) => file.endsWith(".slop"))
            .sort();

          const examples: ExampleOutput[] = [];
          for (const file of files) {
            const result = await runSloperator(cwd, join("examples", file));
            examples.push({
              name: file,
              exitCode: result.exitCode,
              firstLine: firstLine(result.stdout),
            });
          }

          return { content: JSON.stringify({ examples }) };
        },
      });
    });
  },
});
