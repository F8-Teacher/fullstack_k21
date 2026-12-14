// import { readFileSync } from "fs";

import { NotFoundException } from "../exceptions/not-found.exception.js";
import { prisma } from "../libs/prisma.js";
import { User, UserStatus } from "../prisma/generated/prisma/client.js";
import { UserQuery } from "../types/user.type.js";

export const userService = {
    async findAll(query: UserQuery) {
        const { q, status, page = 1, limit = 10 } = query;
        const where = {
            ...(q && {
                OR: [
                    {
                        name: {
                            contains: q
                        }
                    },
                    {
                        email: {
                            contains: q
                        }
                    },
                    {
                        phone: {
                            phone: {
                                contains: q
                            }
                        }
                    }
                ]
            }),
            ...(status && {
                status: status.toUpperCase() as UserStatus
            }),
        }

        const [data, count] = await Promise.all([
            prisma.user.findMany({
                orderBy: {
                    createdAt: 'desc'
                },
                where,
                take: +limit,
                skip: (page - 1) * limit,
                include: {
                    phone: true,
                },

            }),
            prisma.user.count({
                where
            })
        ]);

        return [data, count];

    },

    //Tìm users có tiêu đề bài viết chứa từ "f8"

    async find(id: number) {
        const user = await prisma.user.findUnique({
            where: {
                id
            },
            include: {
                phone: true
            }
        });
        if (!user) {
            throw new NotFoundException('User not found');
        }
        return user;
    },

    create({ phone, ...userData }: User & { phone: string }) {
        return prisma.user.create({
            data: {
                ...userData,
                phone: {
                    create: {
                        phone
                    }
                }
            }
        })
    },

    update(id: number, { phone, ...userData }: User & { phone: string }) {
        return prisma.user.update({
            where: { id },
            data: {
                ...userData,
                phone: {
                    upsert: {
                        where: {
                            userId: id
                        },
                        update: {
                            phone
                        },
                        create: {
                            phone
                        }
                    }
                }
            }
        })
    },

    updateStatus(id: number, status: UserStatus) {
        return prisma.user.update({
            where: {
                id
            },
            data: {
                status
            }
        })
    },

    delete(id: number) {
        return prisma.$transaction([
            prisma.phone.delete({
                where: {
                    userId: id
                }
            }),
            prisma.user.delete({
                where: {
                    id
                }
            })
        ])
    },

    addCourses(courseIds: number[], userId: number) {
        // console.log(courseIds);
        // console.log(userId);
        return prisma.userCourse.createMany({
            data: courseIds.map((val) => ({ courseId: val, userId }))
        })
    },

    async updateCourses(courseIds: number[] = [], userId: number) {
        //Bản chất là ghi đè
        //- Trùng -> bỏ qua
        //- Body có, db không có -> insert
        //- Body không có, db có -> xóa trên DB
        //Giải pháp:  So sánh mảng theo chiều
        // - Chiều 1: Từ body so với DB -> Tìm ra id cần thêm
        // - Chiều 2: Từ DB so với body -> tìm ra id trên db cần xóa
        //Lưu ý: Phải bọc transaction

        const courseOnDb = await prisma.userCourse.findMany({
            where: {
                userId
            }
        });

        //1. So sánh body với db
        const onCourseCreate = courseIds.filter((courseId) => !courseOnDb.find(val => val.courseId === courseId));

        //2. So sánh db với body
        const onCourseDelete = courseOnDb.filter((val) => !courseIds.includes(val.courseId));

        await prisma.$transaction([
            //Thêm db
            prisma.userCourse.createMany({
                data: onCourseCreate.map(val => ({ courseId: val, userId }))
            }),

            // //Xóa db
            prisma.userCourse.deleteMany({
                where: {
                    id: {
                        in: onCourseDelete.map(val => val.id)
                    }
                }
            })
        ]);
    },

    async getCoures(userId: number) {
        // const data = await prisma.userCourse.findMany({
        //     where: {
        //         userId,
        //         // course: {
        //         //     name: {
        //         //         contains: `end`
        //         //     }
        //         // }
        //     },
        //     include: {
        //         course: true,
        //     }
        // });
        // return data.map(val => val.course);
        // return prisma.userCourse.groupBy({
        //     by: ['userId'],
        //     _count: true,
        //     having: {
        //         courseId: {
        //             _count: {
        //                 gt: 2
        //             }
        //         }
        //     }
        // })
        const value = 2;
        const result = await prisma.$queryRaw`
        SELECT 
            COUNT(*) as courseCount,
            userId
        FROM users_courses
        GROUP BY userId
        HAVING COUNT(*) > ${value}
        `;

        return result;

    }
}

//raw data
//count(courseId)
//FROM table -> where (Lọc bớt) -> group (nhóm) -> having (lọc theo nhóm)

//Es6 -> Template Literal

// const sayHi = (a, ...b) => {
//     console.log(a);
//     console.log(b);
// }

// const id = 1;

// sayHi`SELECT 
//             COUNT(*) as courseCount,
//             userId
//         FROM users_courses
//         GROUP BY userId
//         HAVING COUNT(*) > ${id}`;

/*
Body: 
[
    {id: 1, quantity: 2},
    {id: 2, quantity: 3}
]

Table orders

--> Batch Update
*/