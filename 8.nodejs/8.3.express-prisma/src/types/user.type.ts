import { UserStatus } from "../prisma/generated/prisma/enums.js";

export interface UserQuery {
    q: string;
    status: UserStatus;
    limit: number;
    page: number;
}