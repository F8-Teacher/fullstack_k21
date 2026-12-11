import { prisma } from "../libs/prisma.js";
import { faker } from '@faker-js/faker';
const main = async () => {
    const userIds = [2, 4, 5, 6, 8];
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
}

main().then(() => {
    console.log(`Seeding thành công`);
}).catch((error) => {
    console.log(`Seeding thất bại`, error);
}).finally(() => {
    process.exit(0);
})