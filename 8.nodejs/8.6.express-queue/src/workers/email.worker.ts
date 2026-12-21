import { Worker } from "bullmq"
import { redisWorker } from "../libs/ioredis.js"
import { sendEmailLoginNotify } from "../mail/login.email.js";

export const createEmailWorker = () => {
    return new Worker("EMAIL_QUEUE", async (job) => {
        // console.log(job.name);
        // console.log(job.data);
        //Quy ước: 
        // - Không làm gì -> Coi như hoàn thành
        // - Nếu bị bắn lỗi (throw) -> Coi như job failed
        // throw new Error("Ahihi");
        switch (job.name) {
            case "send-email-notify":
                await sendEmailLoginNotify(job.data.email, job.data.device);
                break;
            case 'test-job':
                console.log(`=====`);
                console.log(`Bắt đầu xử lý job: ${job.data.value}`);
                await new Promise(resolve => setTimeout(resolve, 2000));
                console.log(`Đã xong job: ${job.data.value}`);
                break;
        }
    }, {
        connection: redisWorker,
        concurrency: 10
    })
}