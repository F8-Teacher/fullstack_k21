import "dotenv/config";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "../prisma/generated/prisma/client.js";
const adapter = new PrismaMariaDb(process.env.DATABASE_URL as string);
const prisma = new PrismaClient({ adapter, log: ["error"] });
export { prisma };

//Tạo schema -> push db -> đồng bộ với db thật
//Gerated từ prisma schema sang các file ts, js để chứa các hàm truy vấn (CRUD) tương ứng với model
//Tóm lại: generated để phục cho client truy vấn, mỗi lần thay đổi schema -> phải generate lại