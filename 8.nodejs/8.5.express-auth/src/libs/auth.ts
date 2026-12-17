import jwt, { JwtPayload } from "jsonwebtoken";

export const generateToken = (payload: JwtPayload) => {
    const accessToken = jwt.sign({
        ...payload,
        jti: crypto.randomUUID()
    }, process.env.JWT_SECRET!, {
        expiresIn: process.env.JWT_EXPIRE as unknown as number
    });

    const refreshToken = jwt.sign({
        ...payload,
        jti: crypto.randomUUID()
    }, process.env.JWT_REFRESH_SECRET!, {
        expiresIn: process.env.JWT_REFRESH_EXPIRE as unknown as number
    });

    return {
        accessToken, refreshToken
    }
}

export const verifyToken = (token: string) => {
    try {
        return jwt.verify(token, process.env.JWT_SECRET!);
    } catch (error) {
        console.log(error);
        return false;
    }
}

export const decodedToken = (token: string) => {
    return jwt.decode(token);
}

export const verifyRefreshToken = (token: string) => {
    try {
        return jwt.verify(token, process.env.JWT_REFRESH_SECRET!);
    } catch (error) {
        console.log(error);
        return false;
    }
}