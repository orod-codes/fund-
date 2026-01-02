import express from 'express';
import {
  getBlogs,
  getBlog,
  createBlog,
  updateBlog,
  deleteBlog,
} from '../controllers/blogController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// Public routes
router.get('/', getBlogs);
router.get('/:id', getBlog);

// Protected routes
router.post('/', protect, authorize('admin', 'manager'), createBlog);
router.put('/:id', protect, authorize('admin', 'manager'), updateBlog);
router.delete('/:id', protect, authorize('admin', 'manager'), deleteBlog);

export default router;


