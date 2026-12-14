import Express from "express";
import userRouter from "./user.route.js"
import productRouter from "./product.route.js"
import postRouter from "./post.route.js"
import uploadRouter from "./upload.route.js"
import { corsController } from "../controllers/cors.controller.js";
import { orderController } from "../controllers/order.controller.js";
import { authController } from "../controllers/auth.controller.js";
const router = Express.Router();
router.use('/users', userRouter);
router.use('/products', productRouter);
router.use('/uploads', uploadRouter);
router.use('/posts', postRouter);
// router.options('/demo', corsController.preflightFindAll);
router.get('/demo', corsController.findAll);
router.put('/demo', corsController.update);

router.put('/orders', orderController.batchUpdate);

router.post('/auth/login', authController.login);
export default router;