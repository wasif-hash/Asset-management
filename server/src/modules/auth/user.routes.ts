import { Router } from 'express';
import { protect } from '../../core/middleware/protect.middleware';
import { authorize } from '../../core/middleware/authorize.middleware';
import { ROLES } from '../../core/config/constants';
import * as userController from './user.controller';

const router = Router();

router.use(protect, authorize(ROLES.SUPER_ADMIN));

router.get('/', userController.listUsers);
router.get('/:id', userController.getUser);
router.patch('/:id', userController.updateUser);
router.delete('/:id', userController.deleteUser);

export default router;
