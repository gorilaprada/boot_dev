import amqp from "amqplib";
import { publishJSON } from "../internal/pubsub/publish.js";
import { GameLogSlug, ExchangePerilDirect, ExchangePerilTopic, PauseKey } from "../internal/routing/routing.js";
import type { PlayingState } from "../internal/gamelogic/gamestate.js";
import { getInput, printServerHelp } from "../internal/gamelogic/gamelogic.js";
import { SimpleQueueType, subscribeMsgPack } from "../internal/pubsub/consume.js";
import { handlerLogs } from "./handlers.js";

async function main() {
  console.log("Starting Peril server...");
  const rabbitmqConnString = "amqp://guest:guest@localhost:5672/";
  const conn = await amqp.connect(rabbitmqConnString);
 
  console.log("Connection was sucessful");

  ["SIGTERM", "SIGINT"].forEach((signal: string) => {
    process.on(signal , async () => {
      console.log("Shutting down connection...");
      try {
        await conn.close();
      } catch (err) {
        console.error("Error closing RabbitMQ connection:", err);
      } finally {
        process.exit(0);
      }
    });
  });

  await subscribeMsgPack(
    conn,
    ExchangePerilTopic,
    GameLogSlug,
    `${GameLogSlug}.*`,
    SimpleQueueType.Durable,
    handlerLogs,
  )

  const confirmChannel = await conn.createConfirmChannel();
  const playingState: PlayingState = {
    isPaused: true,
  };

  if (!process.stdin.isTTY) {
    console.log("Non-interactive mode: skipping command input.");
    return;
  }
  printServerHelp();

  while (true) {
    const words = await getInput();
    if (words.length === 0) {
      continue;
    };

    const command = words[0];

    switch (command) {
      case "pause":
        console.log("Sending pause message");
        publishJSON(confirmChannel, ExchangePerilDirect, PauseKey, playingState);
        break;
      case "resume":
        console.log("Sending resume message");
        playingState.isPaused = false;
        publishJSON(confirmChannel, ExchangePerilDirect, PauseKey, playingState);
        break;
      case "help":
        printServerHelp();
        break;
      case "quit":
        console.log("Exiting");
        process.exit(0);
      default:
        console.log("Command not found, please try again");
        break;
    };
  };

}

main().catch((err) => {
  console.error("Fatal error:", err);

  process.exit(1);
});
