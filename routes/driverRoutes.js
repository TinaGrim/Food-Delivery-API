// TODO: create the router. See Part 8, endpoints 21-25.

import { Router } from 'express';
import {
  getDrivers,
  createDriver,
  updateDriver,
  deleteDriver,
} from '../controllers/driverController.js';

const router = Router();

router.get('/', getDrivers);
router.post('/', createDriver);
router.patch('/:id', updateDriver);
router.delete('/:id', deleteDriver);

export default router;