import express from 'express';
import {
  getSettings,
  getSetting,
  updateSetting,
  getAdminSettings,
} from '../controllers/settingsController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// All routes are protected and require admin role
router.use(protect);
router.use(authorize('admin'));

// Get all settings
router.get('/', getSettings);

// Get admin-specific settings (without password)
router.get('/admin', getAdminSettings);

// Get single setting
router.get('/:key', getSetting);

// Update setting
router.put('/:key', updateSetting);

export default router;


