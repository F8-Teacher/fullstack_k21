import { prisma } from "../libs/prisma.js"

export const postService = {
    findAll() {
        return prisma.post.findMany({
            omit: {
                content: true
            },
            where: {
                user: {
                    email: 'an@gmail.com'
                }
            },
            include: {
                user: true
            }
        });
    }
}

//findUnique -> Chỉ dùng khi field trong where là unique, findFirst -> Dùng tất cả các trường hợp
//create -> Thêm 1 bản ghi, createMany -> Thêm nhiều bản ghi (data phải là mảng)
//update -> Chỉ chấp nhận field trong where là Unique, updateMany --> Tất cả trường hợp
//delete -> Chỉ chấp nhận field trong where là Unique, deleteMany --> Tất cả các trường hợp