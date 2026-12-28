import { Redis } from "ioredis";

export const redisClient = new Redis(process.env.REDIS_URL as string);

export const redisCache = new Redis(process.env.REDIS_URL as string);
redisCache.select(1); //Chọn DB 1

export const redisWorker = new Redis(process.env.REDIS_URL as string, {
    maxRetriesPerRequest: null
});

export const redisSubscribe = new Redis(process.env.REDIS_URL as string);