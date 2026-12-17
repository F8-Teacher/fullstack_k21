import { JwtPayload } from "jsonwebtoken";
import { HttpException } from "../exceptions/http.exception.js";
import { NotFoundException } from "../exceptions/not-found.exception.js";
import { UnauthorizeException } from "../exceptions/unauthorize.exception.js";
import { decodedToken, generateToken, verifyRefreshToken } from "../libs/auth.js";
import { verifyPassword } from "../libs/bcrypt.js";
import { redisClient } from "../libs/ioredis.js";
import { prisma } from "../libs/prisma.js"

export const authService = {
    async login(email: string, password: string) {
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

        //Lưu refresh token JTI vào blacklist
        const refreshTokenDecoded = decodedToken(token.refreshToken) as JwtPayload;
        const refreshTokenTtl = Math.ceil(refreshTokenDecoded.exp! - Date.now() / 1000);
        await redisClient.setex(`refreshToken:${user.id}:${refreshTokenDecoded.jti}`, refreshTokenTtl, 'true');
        await redisClient.setex(`grand:${grandId}`, refreshTokenTtl, 'true');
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

    async logout(jti: string, exp: number, grandId: string) {
        //Thêm jti vào blacklist
        // - key: blacklist:{jti}
        // - ttl: Tính thời gian của token để redis tự dọn dẹp khi token hết hạn
        const key = `blacklist:${jti}`;
        const ttl = Math.floor(exp - Date.now() / 1000);
        await redisClient.setex(key, ttl, 'true');

        //Thu hồi theo cặp
        //Đổi value của key grand thành revoked
        await redisClient.set(`grand:${grandId}`, 'revoked', 'KEEPTTL');
    },

    async refreshToken(token: string) {
        const decoded = verifyRefreshToken(token) as JwtPayload;
        if (!decoded) {
            throw new UnauthorizeException("Refresh token invalid");
        }

        //Kiểm tra xem token có nằm trên redis hay không?

        const existing = await redisClient.getdel(`refreshToken:${decoded.jti}`);
        const grand = await redisClient.getdel(`grand:${decoded.grandId}`);

        if (!existing || grand === 'revoked') {
            throw new UnauthorizeException("Refresh token invalid");
        }

        //Tạo token mới
        const newToken = generateToken({ userId: decoded.userId });

        //Thêm jti của token vào redis
        const refreshTokenDecoded = decodedToken(newToken.refreshToken) as JwtPayload;
        const refreshTokenTtl = Math.ceil(refreshTokenDecoded.exp! - Date.now() / 1000);
        await redisClient.setex(`refreshToken:${decoded.userId}:${refreshTokenDecoded.jti}`, refreshTokenTtl, 'true');
        await redisClient.setex(`grand:${decoded.grandId}`, refreshTokenTtl, 'true');

        return newToken;
    },

    async revokedToken(userId: number) {
        const keys = await redisClient.keys(`refreshToken:${userId}:*`);
        await redisClient.unlink(...keys);
    }
}

//Race Condition
// Giải pháp: 
// - Dùng getdel để lấy dữ liệu từ redis về backend, sau đó xóa luôn trên redis
// - Rủi ro: Nếu quá trình refresh token thất bại -> Đăng nhập lại
// - Nên bổ sung cơ chế phục hồi nếu refresh token thất bại -> add lại jti cũ
