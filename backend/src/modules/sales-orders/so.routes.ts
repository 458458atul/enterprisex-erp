import { Router } from 'express';
import * as soController from './so.controller';

const router = Router();

router.post('/customers', soController.createCustomer);
router.get('/customers', soController.getCustomers);

router.post('/', soController.createSO);
router.get('/', soController.getSOs);

export default router;