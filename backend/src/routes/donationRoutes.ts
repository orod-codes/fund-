import express from 'express';
import {
  getDonations,
  getDonation,
  createDonation,
  updateDonationStatus,
} from '../controllers/donationController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// Public route for creating donations
router.post('/', createDonation);

// Protected routes
router.get('/', protect, authorize('admin', 'manager'), getDonations);
router.get('/:id', protect, authorize('admin', 'manager'), getDonation);
router.put('/:id/status', protect, authorize('admin', 'manager'), updateDonationStatus);

export default router;


