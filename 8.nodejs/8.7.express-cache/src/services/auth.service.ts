import { JwtPayload } from "jsonwebtoken";
import { HttpException } from "../exceptions/http.exception.js";
import { NotFoundException } from "../exceptions/not-found.exception.js";
import { UnauthorizeException } from "../exceptions/unauthorize.exception.js";
import { decodedToken, generateToken, verifyRefreshToken } from "../libs/auth.js";
import { verifyPassword } from "../libs/bcrypt.js";
import { redisClient } from "../libs/ioredis.js";
import { prisma } from "../libs/prisma.js"
import { deviceService } from "./device.service.js";
import { Request } from "express";
import { emailQueue } from "../queue/email.queue.js";

export const authService = {
    async login(email: string, password: string, req: Request) {
        //Check email xem tồn tại hay không?
        const user = await prisma.user.findUnique({
            where: { email }
        });
        if (!user) {
            throw new HttpException("Email or password invalid", 400);
        }
        //Lấy password trên db
        const hashed = user.password;
        //Verify với password body gửi lên
        if (!verifyPassword(password, hashed!)) {
            throw new HttpException("Email or password invalid", 400);
        }
        //Tạo token
        const grandId = crypto.randomUUID();
        const token = generateToken({ userId: user.id, grandId });

        const accessTokenDecoded = decodedToken(token.accessToken) as JwtPayload;
        const device = await prisma.loginDevice.create({
            omit: {
                grandId: true,
                jti: true,
                createdAt: true,
                updatedAt: true
            },
            data: {
                jti: accessTokenDecoded.jti as string,
                grandId: grandId,
                ipAddress: deviceService.getIp(req) as string,
                browser: deviceService.getBrowserName(req.headers["user-agent"]!) as string,
                osName: deviceService.getOsName(req.headers["user-agent"]!) as string
            }
        })

        //Lưu refresh token JTI vào blacklist
        const refreshTokenDecoded = decodedToken(token.refreshToken) as JwtPayload;
        const refreshTokenTtl = Math.ceil(refreshTokenDecoded.exp! - Date.now() / 1000);
        await redisClient.setex(`refreshToken:${user.id}:${refreshTokenDecoded.jti}`, refreshTokenTtl, 'true');
        await redisClient.setex(`grand:${user.id}:${grandId}`, refreshTokenTtl, 'true');

        //Gửi email thông báo
        await emailQueue.add("send-email-notify", {
            email: user.email,
            device: device
        });

        return token;
    },

    async profile(id: number) {
        const data = await prisma.user.findUnique({
            where: { id },
            omit: {
                password: true
            }
        });
        if (!data) {
            throw new NotFoundException("User not found");
        }
        return data;
    },

    async logout(userId: number, jti: string, exp: number, grandId: string) {
        //Thêm jti vào blacklist
        // - key: blacklist:{jti}
        // - ttl: Tính thời gian của token để redis tự dọn dẹp khi token hết hạn
        const key = `blacklist:${jti}`;
        const ttl = Math.floor(exp - Date.now() / 1000);
        await redisClient.setex(key, ttl, 'true');

        //Thu hồi theo cặp
        //Xóa grand
        await redisClient.del(`grand:${userId}:${grandId}`);
    },

    async refreshToken(token: string) {
        const decoded = verifyRefreshToken(token) as JwtPayload;
        if (!decoded) {
            throw new UnauthorizeException("Refresh token invalid");
        }

        //Kiểm tra xem token có nằm trên redis hay không?

        const existing = await redisClient.getdel(`refreshToken:${decoded.userId}:${decoded.jti}`);
        const grand = await redisClient.get(`grand:${decoded.userId}:${decoded.grandId}`);

        if (!existing || !grand) {
            throw new UnauthorizeException("Refresh token invalid");
        }

        //Tạo token mới
        const newToken = generateToken({ userId: decoded.userId, grandId: decoded.grandId });

        //Check xem có request logout xen ngang không?
        // - Nếu còn grand -> Xuống bước dưới
        // - Nếu không còn grand -> Ném lỗi

        //Thêm jti của token vào redis
        const refreshTokenDecoded = decodedToken(newToken.refreshToken) as JwtPayload;
        const refreshTokenTtl = Math.ceil(refreshTokenDecoded.exp! - Date.now() / 1000);

        // await redisClient.del(`refreshToken:${decoded.userId}:${decoded.jti}`); //Xóa refresh token cũ

        await redisClient.setex(`refreshToken:${decoded.userId}:${refreshTokenDecoded.jti}`, refreshTokenTtl, 'true');
        await redisClient.expire(`grand:${decoded.userId}:${decoded.grandId}`, refreshTokenTtl); //Cập nhật lại ttl theo token mới

        return newToken;
    },

    async revokedToken(userId: number) {
        const [refreshTokenKeys, grandKeys] = await Promise.all([
            redisClient.keys(`refreshToken:${userId}:*`),
            redisClient.keys(`grand:${userId}:*`)
        ]);
        await Promise.all([
            redisClient.unlink(...refreshTokenKeys),
            redisClient.unlink(...grandKeys)
        ]);
    },
    // async updateGrandMany(keys: string[]) {
    //     for (const key of keys) {
    //         await redisClient.de(key, 'revoked', 'KEEPTTL');
    //     }
    // }
}

//Race Condition
// Giải pháp: 
// - Dùng getdel để lấy dữ liệu từ redis về backend, sau đó xóa luôn trên redis
// - Rủi ro: Nếu quá trình refresh token thất bại -> Đăng nhập lại
// - Nên bổ sung cơ chế phục hồi nếu refresh token thất bại -> add lại jti cũ

//Vấn đề (Race condition)

//Đang refresh
// - Request logout từ trình duyệt gửi lên -> Thêm blacklist, xóa grand
// - 1 lúc sau, refresh xong -> Token không sử dụng được