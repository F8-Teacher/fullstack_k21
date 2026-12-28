import { faker } from "@faker-js/faker";
import { prisma } from "../libs/prisma.js";
// import { hashPassword } from '../libs/bcrypt.js';
// import { UserCreateManyInput } from "./generated/prisma/models.js";
const main = async () => {
    const userIds = [11, 12];
    const data = [...Array(50)].map(() => {
        return {
            title: faker.lorem.sentence({ min: 5, max: 10 }),
            content: faker.lorem.sentence({ min: 20, max: 50 }),
            userId: userIds[Math.floor(Math.random() * userIds.length)]!
        }
    })

    await prisma.$executeRaw`TRUNCATE TABLE posts`;
    await prisma.post.createMany({
        data
    });

    // const data = [
    //     {
    //         name: 'User 1',
    //         email: 'user1@gmail.com',
    //         password: hashPassword('123456'),
    //         status: "ACTIVE"
    //     },
    //     {
    //         name: 'User 2',
    //         email: 'user2@gmail.com',
    //         password: hashPassword('123456'),
    //         status: "ACTIVE"
    //     }
    // ] as UserCreateManyInput[];

    // await prisma.user.createMany({
    //     data
    // })
}

main().then(() => {
    console.log(`Seeding thành công`);
}).catch((error) => {
    console.log(`Seeding thất bại`, error);
}).finally(() => {
    process.exit(0);
})