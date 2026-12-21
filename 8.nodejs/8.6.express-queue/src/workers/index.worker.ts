import "dotenv/config";
import { createEmailWorker } from "./email.worker.js";
const bootstrap = () => {
    createEmailWorker();
}
bootstrap();