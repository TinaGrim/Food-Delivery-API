// TODO: create the router. See Part 8, endpoints 21-25.

import { Router } from 'express'
import { getDriverw } from '../controllers/driverController.js'

const router = Router();
router.get('/', getDriverw)
export default router;

