import { Router } from 'express';
import * as grController from './gr.controller';

const router = Router();

router.post('/', grController.receiveGoods);
router.get('/inventory', grController.getInventory);

export default router;