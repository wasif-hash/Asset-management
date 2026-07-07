import { Router } from 'express';
import { protect } from '../../core/middleware/protect.middleware';
import { authorize } from '../../core/middleware/authorize.middleware';
import { validate } from '../../core/middleware/validate.middleware';
import { ROLES } from '../../core/config/constants';
import { createTeamSchema, updateTeamSchema } from './team.validator';
import * as teamController from './team.controller';

const router = Router();

router.use(protect);

router.get('/', authorize(ROLES.SUPER_ADMIN, ROLES.IT_ADMIN), teamController.listTeams);
router.get('/:id', authorize(ROLES.SUPER_ADMIN, ROLES.IT_ADMIN), teamController.getTeam);
router.post('/', authorize(ROLES.SUPER_ADMIN), validate(createTeamSchema), teamController.createTeam);
router.patch('/:id', authorize(ROLES.SUPER_ADMIN), validate(updateTeamSchema), teamController.updateTeam);
router.delete('/:id', authorize(ROLES.SUPER_ADMIN), teamController.deleteTeam);

export default router;
