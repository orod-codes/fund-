import express from 'express';
import {
  sendBulkEmails,
  sendTestEmail,
} from '../controllers/emailController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// All routes require authentication and admin role
router.post('/send-bulk', protect, authorize('admin'), sendBulkEmails);
router.post('/send-test', protect, authorize('admin'), sendTestEmail);

export default router;


