import { emailQueue } from "../queue/email.queue.js";

emailQueue.upsertJobScheduler("email-scheduler", {
    // every: 5000
    pattern: "*/7 * * * * *"
}, {
    name: 'send-email-birthday'
})

//Cú pháp cronjob