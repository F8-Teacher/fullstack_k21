import { Request, Response } from "express";
import { prisma } from "../libs/prisma.js";
import { Prisma } from "../prisma/generated/prisma/client.js";

export const orderController = {
    async batchUpdate(req: Request, res: Response) {
        const body = req.body;

        // for (const item of body) {
        //     await prisma.order.update({
        //         where: {
        //             id: item.id
        //         },
        //         data: {
        //             quantity: item.quantity
        //         }
        //     })
        // }

        //1. Lấy danh sách các id -> Chuyển thành mảng
        const ids = body.map((val: { id: number, quantity: number }) => val.id).join(',');

        const when = body.map((val: { id: number, quantity: number }) => Prisma.sql`WHEN id = ${val.id} THEN ${val.quantity}`)

        await prisma.$executeRaw`UPDATE orders
        SET quantity =  (
            CASE
            ${Prisma.join(when, ' ')}
            END
            )
        WHERE id IN (${Prisma.join(ids, ',')})`

        return res.json({})
    }
}