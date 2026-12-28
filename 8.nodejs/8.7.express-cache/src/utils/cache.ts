import { CONFIG_APP } from "../config/app.js";
import { redisCache } from "../libs/ioredis.js";

export const cache = {
    getKey(key: string) {
        return CONFIG_APP.cachePrefix + ":" + key;
    },
    async remember<T>(key: string, callback: () => T, tag: string = "", ttl = 3600) {
        const cacheKey = this.getKey(key);

        const cached = await redisCache.get(cacheKey);
        if (!cached) {
            const dataOnDb = await callback();
            await redisCache.setex(cacheKey, ttl, JSON.stringify(dataOnDb));
            if (tag) {
                redisCache.sadd(this.getKey(tag), cacheKey)
            }
            return dataOnDb;
        }
        return JSON.parse(cached!);
    },
    async forever<T>(key: string, callback: () => T) {
        const cacheKey = this.getKey(key);
        const cached = await redisCache.get(cacheKey);
        if (!cached) {
            const dataOnDb = await callback();
            await redisCache.set(cacheKey, JSON.stringify(dataOnDb))
            return dataOnDb;
        }
        return JSON.parse(cached!);
    },

    async forget(key: string | string[]) {
        const args = Array.isArray(key) ? key.map(val => this.getKey(val)) : [this.getKey(key)];
        await redisCache.unlink(...args);
    },

    async invalidateTag(tag: string) {
        const tagNormalize = this.getKey(tag);
        const keys = await redisCache.smembers(tagNormalize);
        await redisCache.unlink(keys);
        await redisCache.unlink([tagNormalize]);
    }
}