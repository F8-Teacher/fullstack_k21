import Express from "express";
import { postController } from "../controllers/post.controller.js";
const router = Express.Router();
router.get('/', postController.findAll);
router.get('/:id', postController.find);
router.post('/', postController.create);
router.patch('/:id', postController.update);
export default router;