import express from 'express';
import {
  getCampaigns,
  getCampaign,
  createCampaign,
  updateCampaign,
  deleteCampaign,
} from '../controllers/campaignController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// Public routes
router.get('/', getCampaigns);
router.get('/:id', getCampaign);

// Protected routes
router.post('/', protect, authorize('admin', 'manager'), createCampaign);
router.put('/:id', protect, authorize('admin', 'manager'), updateCampaign);
router.delete('/:id', protect, authorize('admin', 'manager'), deleteCampaign);

export default router;


