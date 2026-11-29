import { encode } from "@msgpack/msgpack";
import type { ConfirmChannel } from "amqplib";

export async function publishJSON<T>(
  ch: ConfirmChannel,
  exchange: string,
  routingKey: string,
  value: T
): Promise<void> {
  const valueToJSON = JSON.stringify(value);
  const valueBuff = Buffer.from(valueToJSON);

  return new Promise((resolve, reject) => {
    ch.publish(
      exchange,
      routingKey,
      valueBuff,
      { contentType: "application/json"},
      (err) => {
        if (err !== null) {
          reject(new Error("Mesagge was NACKed by the broker"));
        } else {
          resolve();
        }
      },
    );
  });
}

export async function publishMsgPack<T>(
  ch: ConfirmChannel,
  exchange: string,
  routingKey: string,
  value: T
): Promise<void> {
  const encodedVal = encode(value);
  const valueBuff = Buffer.from(encodedVal);

  return new Promise((resolve, reject) => {
    ch.publish(
      exchange,
      routingKey,
      valueBuff,
      { contentType: "application/x-mskpack"},
      (err) => {
        if (err !== null) {
          reject(new Error("Mesagge was NACKed by the broker"));
        } else {
          resolve();
        }
      },
    );
  });
}
