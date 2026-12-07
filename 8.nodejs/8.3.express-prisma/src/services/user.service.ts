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
                        dienthoai: {
                            phone: {
                                contains: q
                            }
                        }
                    }
                ]
            }),
            ...(status && {
                status: status.toUpperCase() as UserStatus
            })
        }

        return Promise.all([
            prisma.user.findMany({
                orderBy: {
                    createdAt: 'desc'
                },
                where,
                take: +limit,
                skip: (page - 1) * limit,
                include: {
                    dienthoai: true
                }
            }),
            prisma.user.count({
                where
            })
        ])

        // return prisma.user.findMany({
        //     // select: {
        //     //     name: true,
        //     //     email: true,
        //     //     status: true
        //     // }
        //     // omit: {
        //     //     status: true
        //     // }
        //     // orderBy: [
        //     //     {
        //     //         name: 'asc'
        //     //     },
        //     //     {
        //     //         id: 'asc'
        //     //     }
        //     // ]
        //     // take: 2, //limit
        //     // skip: 1 //offset
        //     where: {
        //         // name: {
        //         //     // gt: 2 //> 
        //         //     // lt: 5 //<
        //         //     // lte: 2 // <=
        //         //     // gte: 2 // >=
        //         //     // equals: 2
        //         //     // contains: 'ung' //like '%tu-khoa%'
        //         //     // startsWith: 'a'
        //         //     // endsWith: 'a'
        //         // }
        //         // id: {
        //         //     gt: 4,
        //         //     lt: 6
        //         // }
        //         // OR: [
        //         //     {
        //         //         name: {
        //         //             contains: 'ung'
        //         //         }
        //         //     },
        //         //     {
        //         //         email: {
        //         //             contains: 'ung'
        //         //         }
        //         //     }
        //         // ],
        //         // status: 'INACTIVE'
        //         // id: {
        //         //     not: 4
        //         // }
        //         // id: {
        //         //     not: {
        //         //         in: [2, 5]
        //         //     }

        //         // }
        //         // phone: {
        //         //     not: null
        //         // }
        //         // id: {
        //         //     gt: 4,
        //         //     lt: 6
        //         // }
        //     }
        // });
    },

    async find(id: number) {
        const user = await prisma.user.findUnique({
            where: {
                id
            }
        });
        if (!user) {
            throw new NotFoundException('User not found');
        }
        return user;
    },

    create(body: User) {
        return prisma.user.create({
            data: {
                name: body.name,
                email: body.email,
            }
        })
    },

    update(id: number, body: User) {
        return prisma.user.update({
            where: { id },
            data: body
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
        return prisma.user.delete({
            where: {
                id
            }
        })
    }
}

//raw data