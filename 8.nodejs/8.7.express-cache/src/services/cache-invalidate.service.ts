import { eventEmitter } from "../utils/event.js";
import { CACHE_TAGS } from "../constants/cache.constant.js";
import { cache } from "../utils/cache.js";

eventEmitter.on(`posts:created`, async () => {
    //invalidate
    await cache.invalidateTag(CACHE_TAGS.POSTS.LIST);
})