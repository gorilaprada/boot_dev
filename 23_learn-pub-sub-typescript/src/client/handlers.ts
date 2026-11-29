import { GameState, type PlayingState } from "../internal/gamelogic/gamestate.js";
import { handleMove, MoveOutcome } from "../internal/gamelogic/move.js";
import { handlePause } from "../internal/gamelogic/pause.js";
import type { ArmyMove, RecognitionOfWar } from "../internal/gamelogic/gamedata.js";
import { AckType } from "../internal/pubsub/consume.js";
import type { ConfirmChannel } from "amqplib";
import { publishJSON } from "../internal/pubsub/publish.js";
import { ExchangePerilTopic, WarRecognitionsPrefix } from "../internal/routing/routing.js";
import { handleWar, WarOutcome } from "../internal/gamelogic/war.js";
import { publishGameLog } from "./index.js";

export function handlerPause(gs: GameState): (ps: PlayingState) => AckType {
  return (ps) => {
    handlePause(gs, ps);
    process.stdout.write("> ");
    return AckType.Ack;
  }
}

export function handlerMove(gs: GameState, ch: ConfirmChannel): (move: ArmyMove) => Promise<AckType> {
  return async (move: ArmyMove): Promise<AckType> => {
    try {
      const outcome = handleMove(gs, move);
      switch (outcome) {
        case MoveOutcome.MakeWar:
          const rw: RecognitionOfWar = {
            attacker: move.player,
            defender: gs.getPlayerSnap(),
          };
           try {
            await publishJSON(
              ch,
              ExchangePerilTopic,
              `${WarRecognitionsPrefix}.${gs.getUsername()}`,
              rw,
            );
          } catch (err) {
            console.error("Error publishing war recognition:", err);
            return AckType.NackRequeue;
          }
          return AckType.Ack;
        case MoveOutcome.Safe:
          return AckType.Ack;
        case MoveOutcome.SamePlayer:
        default:
          return AckType.NackDiscard;
      }
    } finally {
      process.stdout.write("> ");
    }
  };
}

export function handlerWar(gs: GameState, ch: ConfirmChannel): (rw: RecognitionOfWar) => Promise<AckType> {
  return async (rw: RecognitionOfWar): Promise<AckType> => {
    try {
      const outcome = handleWar(gs, rw);

      switch (outcome.result) {
        case WarOutcome.NotInvolved:
          return AckType.NackRequeue;
        case WarOutcome.NoUnits:
          return AckType.NackDiscard;
        case WarOutcome.OpponentWon:
          try {
            await publishGameLog(
              ch,
              gs.getUsername(),
            `${outcome.winner} won a war against ${outcome.loser}`,
            );
          } catch (err) {
            console.error("Error publishing gamelog:", err);
            return AckType.NackRequeue;
          }
          return AckType.Ack;
        case WarOutcome.YouWon:
          try {
            await publishGameLog(
              ch,
              gs.getUsername(),
            `${outcome.winner} won a war against ${outcome.loser}`,
            );
          } catch (err) {
            console.error("Error publishing gamelog:", err);
            return AckType.NackRequeue;
          } 
          return AckType.Ack;
        case WarOutcome.Draw:
          try {
            await publishGameLog(
              ch,
              gs.getUsername(),
            `A war between ${rw.attacker.username} and ${rw.defender.username} resulted in a draw`,
            );
          } catch (err) { console.error("Error publishing gamelog:", err); return AckType.NackRequeue;
          }
          return AckType.Ack;
        default:
          console.error("Error in the war");
          return AckType.NackDiscard;
      }
    } finally {
      process.stdout.write("> ");
    }
  };
}
