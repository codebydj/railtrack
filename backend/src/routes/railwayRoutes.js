import { Router } from 'express';
import {
  getProviders,
  getProvidersCapabilities,
  getProvidersHealth,
  getProvidersUsage,
} from '../controllers/railwayController.js';

const router = Router();

router.get('/providers', getProviders);
router.get('/providers/health', getProvidersHealth);
router.get('/providers/usage', getProvidersUsage);
router.get('/providers/capabilities', getProvidersCapabilities);

export default router;
