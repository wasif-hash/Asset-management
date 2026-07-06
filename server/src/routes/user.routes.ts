import { Router } from 'express';
import { protect } from '../middleware/protect.middleware';
import { authorize } from '../middleware/authorize.middleware';
import { ROLES } from '../config/constants';
import * as userController from '../controllers/user.controller';

const router = Router();

router.use(protect, authorize(ROLES.SUPER_ADMIN));

router.get('/', userController.listUsers);
router.get('/:id', userController.getUser);
router.patch('/:id', userController.updateUser);
router.delete('/:id', userController.deleteUser);

export default router;
