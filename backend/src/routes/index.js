import { Router } from 'express';
import healthRoutes from './healthRoutes.js';
import railwayRoutes from './railwayRoutes.js';

const router = Router();

router.use('/health', healthRoutes);
router.use('/railway', railwayRoutes);

export default router;
