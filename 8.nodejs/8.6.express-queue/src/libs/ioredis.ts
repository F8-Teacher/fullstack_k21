import { Redis } from "ioredis";

export const redisClient = new Redis(process.env.REDIS_URL as string);

export const redisWorker = new Redis(process.env.REDIS_URL as string, {
    maxRetriesPerRequest: null
});

export const redisSubscribe = new Redis(process.env.REDIS_URL as string);