import { CACHE_KEYS, CACHE_TAGS, CACHE_TTL } from "../constants/cache.constant.js";
import { prisma } from "../libs/prisma.js"
import { Post } from "../prisma/generated/prisma/client.js";
import { PostQuery } from "../types/post.type.js";
import { cache } from "../utils/cache.js";
import { eventEmitter } from "../utils/event.js";

export const postService = {
    async findAll(query: PostQuery) {
        const { q, page = 1, limit = 10 } = query;
        const where = {
            ...(q && {
                title: {
                    contains: q
                }
            })
        }

        // const version = (await redisCache.get(`posts:list:version`)) ?? (await redisCache.incr(`posts:list:version`));

        return cache.remember(CACHE_KEYS.POSTS.LIST(query as unknown as URLSearchParams), () => Promise.all([
            prisma.post.findMany({
                where,
                take: +limit,
                skip: (page - 1) * limit,
                omit: {
                    content: true
                }
            }),
            prisma.post.count({ where })
        ]), CACHE_TAGS.POSTS.LIST, CACHE_TTL.POSTS.LIST);
    },

    async find(id: number) {
        return cache.remember(CACHE_KEYS.POSTS.DETAIL(id), () => prisma.post.findUnique({
            where: { id }
        }), "", CACHE_TTL.POSTS.DETAIL)
    },

    async create(body: Post) {
        const data = await prisma.post.create({
            data: body
        });
        // await cache.forget(`posts:list`); //invalida cache
        // await redisCache.incr(`posts:list:version`);
        // await cache.invalidateTag(CACHE_TAGS.POSTS.LIST);
        eventEmitter.emit(`posts:created`);

        return data;
    },

    async update(body: Post, id: number) {
        const data = await prisma.post.update({
            where: { id },
            data: body
        });
        // await cache.forget([`posts:list`, `posts:detail:${id}`]); //invalida cache
        await cache.invalidateTag(CACHE_TAGS.POSTS.LIST);
        await cache.forget(CACHE_KEYS.POSTS.DETAIL(id));
        return data;
    }
}

//findUnique -> Chỉ dùng khi field trong where là unique, findFirst -> Dùng tất cả các trường hợp
//create -> Thêm 1 bản ghi, createMany -> Thêm nhiều bản ghi (data phải là mảng)
//update -> Chỉ chấp nhận field trong where là Unique, updateMany --> Tất cả trường hợp
//delete -> Chỉ chấp nhận field trong where là Unique, deleteMany --> Tất cả các trường hợp