import process from "process";
import { type CommandsRegistry, registerCommand, runCommand, middlewareLoggedIn } from "./commands/command";
import { handlerLogin, handlerRegister, handlerListUsers } from "./commands/users";
import { handlerReset } from "./commands/reset";
import { handlerAgg } from "./commands/agg";
import { handlerAddFeed, handlerListFeeds } from "./commands/feeds";
import { handlerFollow, handlerFollowing, handlerUnfollow } from "./commands/feedFollows";
import { handlerBrowse } from "./commands/browse";


async function main(): Promise<void> {
  const input = process.argv.slice(2);
  if (input.length < 1) {
    console.log("usage: cli <command> [args...]");
    process.exit(1);
  }

  const [cmdName, ...args] = input;
  const registry: CommandsRegistry = {};

  registerCommand(registry, "login", handlerLogin)
  registerCommand(registry, "register", handlerRegister);
  registerCommand(registry, "reset", handlerReset);
  registerCommand(registry, "users", handlerListUsers);
  registerCommand(registry, "agg", handlerAgg);
  registerCommand(registry, "addfeed", middlewareLoggedIn(handlerAddFeed));
  registerCommand(registry, "feeds", handlerListFeeds);
  registerCommand(registry, "follow", middlewareLoggedIn(handlerFollow));
  registerCommand(registry, "following", middlewareLoggedIn(handlerFollowing));
  registerCommand(registry, "unfollow", middlewareLoggedIn(handlerUnfollow));
  registerCommand(registry, "browse", middlewareLoggedIn(handlerBrowse));

  try {
    await runCommand(registry, cmdName, ...args);
  } catch (err) {
    if (err instanceof Error) {
      console.error(`Error running command ${cmdName}: ${err.message}`);
    } else {
      console.log(`Error running command ${cmdName}: ${err}`)
    }
    process.exit(1);
  }
  process.exit(0);
}

main();
