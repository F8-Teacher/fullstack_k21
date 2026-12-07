import { Request, Response } from "express";
import { userService } from "../services/user.service.js";
import { UserQuery } from "../types/user.type.js";

export const userController = {
    async findAll(req: Request, res: Response) {
        const [data, total] = await userService.findAll(req.query as unknown as UserQuery);
        return res.json({
            message: "Get list user success",
            data,
            meta: {
                total
            }
        })
    },
    async find(req: Request, res: Response) {
        const { id } = req.params;
        console.log('Token in controller', req.token);
        const data = await userService.find(+id!);
        return res.json({
            message: "Get user success",
            data
        })
    },
    async create(req: Request, res: Response) {
        const data = await userService.create(req.body);
        return res.status(201).json({
            message: "Create user success",
            data
        });
    },
    async update(req: Request, res: Response) {
        const { id } = req.params;
        const data = await userService.update(+id!, req.body);
        return res.json({
            message: "Update user success",
            data
        });
    },

    async updateStatus(req: Request, res: Response) {
        const { id } = req.params;
        const data = await userService.updateStatus(+id!, req.body.status);
        return res.json({
            message: "Update user status success",
            data
        });
    },

    async delete(req: Request, res: Response) {
        const { id } = req.params;
        const data = await userService.delete(+id!);
        return res.json({
            message: "Delete user success",
            data
        });
    }
}

//Object/Class -> Tên Feature (Danh từ)
// - Method 1 -> Action (Động từ)
// - Method 2
// - Method 3

//Ví dụ: 
// - Controller: User
// - Actions: findAll, find, create, update, delete, deleteAll,...

//Error Handling

// - HttpException -> Tất cả các loại lỗi
// - NotFoundException -> 404
// - UnauthorizeException -> 401
// - BadRequestException -> 400
// - InternalServerException -> 500
// - ForbiddenException -> 403
// - ConflictException
// - TooManyRequestException