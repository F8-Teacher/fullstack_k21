import { hashParam } from "../utils/param.js";
const CACHE_VERSION = 1;
export const CACHE_KEYS = {
    POSTS: {
        VERSION: 2,
        LIST(query: URLSearchParams) {
            return `v${CACHE_VERSION}:posts:v${this.VERSION}:list:${hashParam(query)}`
        },
        DETAIL(id: number) {
            return `v${CACHE_VERSION}:posts:v${this.VERSION}:detail:${id}`
        }
    },

    PRODUCTS: {
        VERSION: 1,
        LIST(query: URLSearchParams) {
            return `v${CACHE_VERSION}:products:v${this.VERSION}:list:${hashParam(query)}`
        },
        DETAIL(id: number) {
            return `v${CACHE_VERSION}:products:v${this.VERSION}:detail:${id}`
        }
    }
}

export const CACHE_TAGS = {
    POSTS: {
        LIST: `tags:posts:list`
    }
}

export const CACHE_TTL = {
    POSTS: {
        LIST: 3600,
        DETAIL: 1800
    }
}