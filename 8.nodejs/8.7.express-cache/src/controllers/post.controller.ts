import { Request, Response } from "express";
import { postService } from "../services/post.service.js"
import { PostQuery } from "../types/post.type.js";

export const postController = {
    async findAll(req: Request, res: Response) {
        const [data, total] = await postService.findAll(req.query as unknown as PostQuery);
        return res.json({ data, meta: { total } })
    },

    async find(req: Request, res: Response) {
        const { id } = req.params;
        const data = await postService.find(+id!);
        return res.json({ data })
    },

    async create(req: Request, res: Response) {
        const data = await postService.create(req.body);
        return res.json({ data })
    },

    async update(req: Request, res: Response) {
        const { id } = req.params;
        const data = await postService.update(req.body, +id!);
        return res.json({ data })
    }
}