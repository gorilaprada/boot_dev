import amqp, { type ConfirmChannel } from "amqplib";
import { clientWelcome, commandStatus, getInput, getMaliciousLog, printClientHelp, printQuit } from "../internal/gamelogic/gamelogic.js";
import { GameState } from "../internal/gamelogic/gamestate.js";
import { commandMove } from "../internal/gamelogic/move.js";
import { commandSpawn } from "../internal/gamelogic/spawn.js";
import { SimpleQueueType, subscribeJSON} from "../internal/pubsub/consume.js";
import { publishJSON, publishMsgPack } from "../internal/pubsub/publish.js";
import { ArmyMovesPrefix, ExchangePerilDirect, ExchangePerilTopic, GameLogSlug, PauseKey, WarRecognitionsPrefix } from "../internal/routing/routing.js";
import { handlerMove, handlerPause, handlerWar} from "./handlers.js";
import type { GameLog } from "../internal/gamelogic/logs.js";

async function main() {
  const rabbitmqConnString = "amqp://guest:guest@localhost:5672/";
  const conn = await amqp.connect(rabbitmqConnString);
  console.log("Peril game client connected to RabbitMQ!");

  ["SIGTERM", "SIGINT"].forEach((signal: string) => {
    process.on(signal , async () => {
      console.log("Shutting down connection...");
      try {
        await conn.close();
      } catch (err) {
        console.error("Error cloding RabbitMQ connection:", err);
      } finally {
        process.exit(0);
      }
    });
  });

  const username = await clientWelcome();
  const gs = new GameState(username);
  const confirmChannel = await conn.createConfirmChannel();

  await subscribeJSON(
    conn,
    ExchangePerilDirect,
    `${PauseKey}.${username}`,
    PauseKey,
    SimpleQueueType.Transient,
    handlerPause(gs),
  );

  await subscribeJSON(
    conn,
    ExchangePerilTopic,
    `${ArmyMovesPrefix}.${username}`,
    `${ArmyMovesPrefix}.*`,
    SimpleQueueType.Transient,
    handlerMove(gs, confirmChannel),
  );

  await subscribeJSON(
    conn,
    ExchangePerilTopic,
    `${WarRecognitionsPrefix}`,
    `${WarRecognitionsPrefix}.#`,
    SimpleQueueType.Durable,
    handlerWar(gs, confirmChannel),
  );

  while (true) {
    const words = await getInput();
    if (words.length === 0) {
      continue;
    };

    const command = words[0];

    switch (command) {
      case "spawn":
        try {
          commandSpawn(gs, words);
        } catch (err) {
          console.error(err);
        }
        break;
      case "move":
        try {
          const move = commandMove(gs, words);
          publishJSON(confirmChannel, ExchangePerilTopic, `${ArmyMovesPrefix}.${username}`, move);
          console.log("Move published successfully");
        } catch (err) {
          console.error(err);
        }
        break;
      case "status":
        commandStatus(gs);
        break;
      case "help":
        printClientHelp();
        break;
      case "spam":
        if (words.length !== 2 || Number.isNaN(Number(words[1]))) {
          console.log("Wrong usage of the spam command");
          printClientHelp();
          break;
        }

        const n = Number(words[1]);

        for (let i = 0; i < n; i++) {
          const msg = getMaliciousLog()
          await publishGameLog(
            confirmChannel,
            username,
            msg,
          );
        }
        break;
      case "quit":
        printQuit();
        process.exit(0);
      default:
        console.log("Invalid command try command: help");
        break;
    };
  };
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});

export async function publishGameLog(ch: ConfirmChannel, username: string, msg: string) {
  const gameLog: GameLog = {
    currentTime: new Date(),
    message: msg,
    username: username,
  };

  await publishMsgPack(
    ch,
    ExchangePerilTopic,
    `${GameLogSlug}.${username}`,
    gameLog,
  );
}
