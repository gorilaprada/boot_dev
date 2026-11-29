import { type GameLog, writeLog } from "../internal/gamelogic/logs.js";
import { AckType } from "../internal/pubsub/consume.js";

export async function handlerLogs(log: GameLog): Promise<AckType> {
  try {
    await writeLog(log);
    process.stdout.write("> ");
  } catch (err) {
    console.error("An error ocurred logging", err);
    return AckType.NackDiscard;
  }
  return AckType.Ack;
}
