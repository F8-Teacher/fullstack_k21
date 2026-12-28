import path from "node:path";

export const CONFIG_APP = {
    cachePrefix: process.env.CACHE_PREFIX ?? path.basename(process.cwd()) + '_cache'
}