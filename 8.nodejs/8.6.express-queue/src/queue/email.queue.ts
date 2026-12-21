import { Queue } from "bullmq";
import { redisClient } from "../libs/ioredis.js";

export const emailQueue = new Queue("EMAIL_QUEUE", {
    connection: redisClient,
    defaultJobOptions: {
        // removeOnComplete: true,
        // removeOnFail: true
    }
})