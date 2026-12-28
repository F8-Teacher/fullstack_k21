import Express, { Request, Response } from "express";
import userRouter from "./user.route.js"
import productRouter from "./product.route.js"
import postRouter from "./post.route.js"
import uploadRouter from "./upload.route.js"
import authRouter from "./auth.route.js"
import { emailQueue } from "../queue/email.queue.js";
import { redisClient } from "../libs/ioredis.js";
const router = Express.Router();
router.use('/users', userRouter);
router.use('/products', productRouter);
router.use('/uploads', uploadRouter);
router.use('/posts', postRouter);
router.use('/auth', authRouter);
// router.options('/demo', corsController.preflightFindAll);
// router.get('/demo', corsController.findAll);
// router.put('/demo', corsController.update);

// router.put('/orders', orderController.batchUpdate);

router.post('/test-queue', async (req: Request, res: Response) => {
    await emailQueue.add('test-job', {
        value: Math.random()
    }, {
        // attempts: 4,
        // backoff: { type: 'exponential', delay: 3_000 }
        delay: 5000
    })
    return res.json({});
});

router.post('/test-cancel', async (req: Request, res: Response) => {
    //Bắn tín hiệu vào redis pub
    await redisClient.publish('WORKER-CHANNEL', JSON.stringify({
        type: 'job-all-cancel',
    }));
    return res.json({});
});
export default router;