import { Router } from 'express';
import * as poController from './po.controller';

const router = Router();

router.post('/', poController.createPO);
router.get('/', poController.getPOs);

export default router;