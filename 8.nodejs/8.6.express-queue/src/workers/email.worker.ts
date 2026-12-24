import { UnrecoverableError, Worker } from "bullmq"
import { redisSubscribe, redisWorker } from "../libs/ioredis.js"
import { sendEmailLoginNotify } from "../mail/login.email.js";
import { emailQueue } from "../queue/email.queue.js";

let count = 0;

const handleJob = (value: number) => {
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve("Xử lý job: " + value);
        }, 5000);
    })
}

export const emailWorker = new Worker("EMAIL_QUEUE", async (job, token, signal) => {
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
            {
                return new Promise((resolve, reject) => {
                    signal?.addEventListener('abort', async () => {
                        //Lấy danh sách job delayed, waiting --> xóa bỏ khỏi hàng đợi
                        const allJobs = await emailQueue.getJobs();
                        emailQueue.pause(); //Dừng nhận job
                        for (const job of allJobs) {
                            const state = await job.getState();
                            if (state === "delayed" || state === "waiting") {
                                job.remove();
                            }
                        }

                        const reason = signal.reason || 'No reason provided';
                        //Đánh failed job đang active (Đã được worker lấy ra)

                        reject(new UnrecoverableError(reason))

                    });

                    console.log(`=====`);
                    console.log(`Bắt đầu xử lý job: ${job.data.value}`);
                    count++;
                    console.log(`Count = ${count}`);
                    handleJob(job.data.value).then(() => {
                        resolve("");
                        console.log(`Đã xong job: ${job.data.value}`);
                    });
                })

            }

        case 'send-email-birthday': {
            console.log(`Quét db`);
            console.log(`Lấy danh sách user sinh nhật hôm nay`);
            console.log(`Gửi email`);

        }
    }
}, {
    connection: redisWorker,
    concurrency: 1
});

//Lắng nghe tín hiệu từ redis sub
redisSubscribe.subscribe("WORKER-CHANNEL");
redisSubscribe.on('message', (channel, message) => {
    const { type } = JSON.parse(message);

    if (type === 'job-all-cancel') {
        // emailWorker.cancelJob(id.toString());

        emailWorker.cancelAllJobs();
    }
})

//Job -> fetch sang bên thứ 3
//Cancel job -> đánh failed -> Vấn đề: Hàm fetch vẫn chạy
//Giải pháp: Thêm signal vào hàm fetch -> Hủy fetch request

//Scheduler

//Khi add job
// - Chủ động addJob
// - Để server tự động add định kỳ theo lịch