import { Router } from 'express';
import * as vendorController from './vendor.controller';

const router = Router();

router.post('/', vendorController.createVendor);
router.get('/', vendorController.getVendors);

export default router;