import { HttpException } from "../exceptions/http.exception.js";
import { generateToken } from "../libs/auth.js";
import { verifyPassword } from "../libs/bcrypt.js";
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
        const accessToken = generateToken({ userId: user.id });

        return {
            accessToken
        }
    }
}