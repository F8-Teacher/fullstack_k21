import { User } from "../prisma/generated/prisma/client.ts";

declare global {
    declare namespace Express {
        export interface Request {
            user?: Omit<User, 'password'>,
            token?: {
                jti: string;
                exp: number;
                grandId: string;
            }
        }
    }
}
