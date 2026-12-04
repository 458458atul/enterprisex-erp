import { Router } from 'express';
import * as invoiceController from './invoice.controller';

const router = Router();

router.post('/generate', invoiceController.generateInvoice);
router.get('/', invoiceController.getInvoices);
router.post('/pay', invoiceController.receivePayment);

export default router;