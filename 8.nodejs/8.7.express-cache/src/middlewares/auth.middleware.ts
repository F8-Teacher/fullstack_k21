import { NextFunction, Request, Response } from "express";
import { verifyToken } from "../libs/auth.js";
import { UnauthorizeException } from "../exceptions/unauthorize.exception.js";
import { authService } from "../services/auth.service.js";
import { JwtPayload } from "jsonwebtoken";
import { redisClient } from "../libs/ioredis.js";

export const authMiddleware = async (req: Request, res: Response, next: NextFunction) => {
    const token = req.headers.authorization?.split(' ').at(-1);

    const decoded = verifyToken(token!) as JwtPayload;

    if (!decoded) {
        throw new UnauthorizeException('Token invalid');
    }

    //Check blacklist
    // console.log(decoded.grandId);

    if (await redisClient.exists(`blacklist:${decoded.jti}`) || !(await redisClient.exists(`grand:${decoded.userId}:${decoded.grandId}`))) {
        throw new UnauthorizeException('Token invalid');
    }

    //Gọi db lấy thông tin đầy đủ
    const user = await authService.profile(decoded.userId);
    if (!user) {
        throw new UnauthorizeException('User not found');
    }

    //Đưa thông tin user vào request
    req.user = user;
    req.token = {
        jti: decoded.jti!,
        exp: decoded.exp!,
        grandId: decoded.grandId
    }

    next();
}