import Express from "express";
import { userController } from "../controllers/user.controller.js";
// import { authMiddleware } from "../middlewares/auth.middleware.js";
// import { roleMiddleware } from "../middlewares/role.middleware.js";
const router = Express.Router();
router.get('/', userController.findAll);
// router.use(authMiddleware);
// router.use(roleMiddleware);
router.get('/:id', userController.find);
router.post('/', userController.create);
router.patch('/:id/status', userController.updateStatus);
router.patch('/:id', userController.update);
router.delete('/:id', userController.delete);

router.get('/:id/courses', userController.getCourses);
router.post('/:id/courses', userController.addCourses);
router.put('/:id/courses', userController.updateCourses);
export default router;