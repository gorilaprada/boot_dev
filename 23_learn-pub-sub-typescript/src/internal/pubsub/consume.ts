import { decode } from "@msgpack/msgpack";
import type { Channel, ChannelModel, ConsumeMessage, Replies } from "amqplib";
import { ExchangeDeadLetter } from "../routing/routing.js";

export enum SimpleQueueType {
  Durable,
  Transient,
}

export enum AckType {
  Ack,
  NackRequeue,
  NackDiscard,
}

export async function declareAndBind(
  conn: ChannelModel,
  exchange: string,
  queueName: string,
  key: string,
  queueType: SimpleQueueType,
): Promise<[Channel, Replies.AssertQueue]> {
  const channel = await conn.createChannel();

  const options = {
    durable: queueType === SimpleQueueType.Durable ? true : false,
    autoDelete: queueType === SimpleQueueType.Transient ? true : false,
    exclusive: queueType === SimpleQueueType.Transient ? true : false,
    arguments: {
      'x-dead-letter-exchange': ExchangeDeadLetter,
    },
  };

  const queue = await channel.assertQueue(queueName, options);
  await channel.bindQueue(queueName, exchange, key);

  return [channel, queue];
}

export function deserializerJSON<T>(data: Buffer): T {
  return JSON.parse(data.toString());
}

export function deserializerMsgPack<T>(data: Buffer): T {
  return decode(data);
}

export async function subscribe<T>(
  conn: ChannelModel,
  exchange: string,
  queueName: string,
  key: string,
  queueType: SimpleQueueType,
  handler: (data: T) => Promise<AckType> | AckType,
  deserializer: (data: Buffer) => T,
): Promise<void> {
  const [channel, queue] = await declareAndBind(
    conn,
    exchange,
    queueName,
    key,
    queueType
  );

  await channel.prefetch(10);

  await channel.consume(queue.queue, async (msg: ConsumeMessage | null) => {
    if (!msg) {
      return;
    }

    let data: T;
    try {
      data =  deserializer(msg.content);
    } catch (err) {
      console.error("Could not read message:", err);
      return;
    }

    try {
      const result = await handler(data);
      switch (result) {
        case AckType.Ack:
          channel.ack(msg);
          console.log("Ack");
          break;
        case AckType.NackDiscard:
          channel.nack(msg, false, false);
          console.log("NackDiscard");
          break;
        case AckType.NackRequeue:
          channel.nack(msg, false, true);
          console.log("NackRequeue");
          break;
        default:
          console.error("Unexpected ack type");
          return;
      }
    } catch (err) {
      console.error("Error handling message:", err);
      channel.nack(msg, false, false);
      return;
    }
  });
}

export async function subscribeJSON<T>(
  conn: ChannelModel,
  exchange: string,
  queueName: string,
  key: string,
  queueType: SimpleQueueType,
  handler: (data: T) => Promise<AckType> | AckType,
): Promise<void> {
  return subscribe(
    conn,
    exchange,
    queueName,
    key,
    queueType,
    handler,
    deserializerJSON,
  );
}

export async function subscribeMsgPack<T>(
  conn: ChannelModel,
  exchange: string,
  queueName: string,
  key: string,
  queueType: SimpleQueueType,
  handler: (data: T) => Promise<AckType> | AckType,
): Promise<void> {
  return subscribe(
    conn,
    exchange,
    queueName,
    key,
    queueType,
    handler,
    deserializerMsgPack,
  );
}
