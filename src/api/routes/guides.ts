import { Router } from 'express';
import { asyncHandler } from '../middleware';
import { getTripsByGuidePublic } from '../controllers/tripController';

const router = Router();

// Public: list published trips for a guide
router.get('/:id/trips', asyncHandler(getTripsByGuidePublic));

export default router;

