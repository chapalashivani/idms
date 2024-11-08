import { Injectable } from "@nestjs/common";
import { createClient, RedisClientType } from "redis";

@Injectable()
export class RedisService {
  private client: RedisClientType;

  constructor() {
    this.client = createClient({
      url: `redis://${process.env.REDIS_HOST}:${process.env.REDIS_PORT}`,
    });

    this.client.on("error", (err) => console.error("Redis Client Error", err));

    this.connectClient();
  }

  async connectClient() {
    await this.client.connect();
  }

  async setLoginAttempt(
    key: string,
    value: string,
    expirationInSeconds: number
  ) {
    await this.client.set(key, value, {
      EX: expirationInSeconds,
    });
  }

  async get(key: string): Promise<any> {
    return await this.client.get(key);
  }
}
