import { env } from '../config/env.js';
import { getFirebaseStatus } from '../config/firebase.js';

export const getHealth = async (_req, res, next) => {
  try {
    const firebaseStatus = await getFirebaseStatus();

    res.status(200).json({
      success: true,
      application: 'RailTrack',
      status: 'healthy',
      timestamp: new Date().toISOString(),
      environment: env.nodeEnv,
      services: {
        api: 'online',
        firebase: firebaseStatus,
      },
    });
  } catch (error) {
    next(error);
  }
};
