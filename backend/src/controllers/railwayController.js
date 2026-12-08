import { railwayService } from '../services/railway/railwayService.js';

export const getProviders = (_req, res) => {
  const providers = railwayService.getProvidersOverview();
  res.status(200).json({
    success: true,
    count: providers.length,
    providers,
  });
};

export const getProvidersHealth = (_req, res) => {
  const health = railwayService.getProvidersHealth();
  res.status(200).json({
    success: true,
    timestamp: new Date().toISOString(),
    health,
  });
};

export const getProvidersUsage = (_req, res) => {
  const usage = railwayService.getProvidersUsage();
  res.status(200).json({
    success: true,
    timestamp: new Date().toISOString(),
    usage,
  });
};

export const getProvidersCapabilities = (_req, res) => {
  const capabilities = railwayService.getProvidersCapabilities();
  res.status(200).json({
    success: true,
    ...capabilities,
  });
};
