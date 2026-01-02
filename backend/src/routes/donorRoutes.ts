import express from 'express';
import {
  getDonorProfile,
  addDonorNote,
  addCommunicationLog,
  getDonorAnalytics,
} from '../controllers/donorController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// All routes require authentication and admin role
router.get('/analytics', protect, authorize('admin'), getDonorAnalytics);
router.get('/:email', protect, authorize('admin'), getDonorProfile);
router.post('/notes', protect, authorize('admin'), addDonorNote);
router.post('/communications', protect, authorize('admin'), addCommunicationLog);

export default router;


