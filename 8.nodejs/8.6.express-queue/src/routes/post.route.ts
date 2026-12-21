import Express from "express";
import { postController } from "../controllers/post.controller.js";
const router = Express.Router();
router.get('/', postController.findAll);
export default router;