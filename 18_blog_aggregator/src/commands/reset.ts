import { truncateTable } from "src/lib/db/queries/users";

export async function handlerReset(cmdName: string, ...args: string[]): Promise<void> {
  if (args.length !== 0) {
    throw new Error(`Usage: ${cmdName}`);
  }

  await truncateTable();
  console.log("users table was truncated successfully");
}
