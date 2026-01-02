import { Request, Response, NextFunction } from 'express';
import Blog from '../models/Blog.js';

export const getBlogs = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { isPublished, page = 1, limit = 10 } = req.query;

    const query: any = {};
    if (isPublished !== undefined) {
      query.isPublished = isPublished === 'true';
    }

    const skip = (Number(page) - 1) * Number(limit);

    const blogs = await Blog.find(query)
      .populate('author', 'name email')
      .sort({ publishedAt: -1, createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    const total = await Blog.countDocuments(query);

    res.status(200).json({
      success: true,
      count: blogs.length,
      total,
      data: blogs,
    });
  } catch (error) {
    next(error);
  }
};

export const getBlog = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const blog = await Blog.findById(req.params.id).populate('author', 'name email');

    if (!blog) {
      res.status(404).json({
        success: false,
        message: 'Blog post not found',
      });
      return;
    }

    // Increment views if published
    if (blog.isPublished) {
      blog.views += 1;
      await blog.save();
    }

    res.status(200).json({
      success: true,
      data: blog,
    });
  } catch (error) {
    next(error);
  }
};

export const createBlog = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = (req as any).user._id;

    // Verify user exists
    const User = (await import('../models/User.js')).default;
    const userExists = await User.findById(userId);
    if (!userExists) {
      res.status(400).json({
        success: false,
        message: 'User not found',
      });
      return;
    }

    // Create blog with author relationship
    const blogData = {
      ...req.body,
      author: userId,
      publishedAt: req.body.isPublished ? new Date() : undefined,
      views: 0, // Initialize views
    };

    const blog = await Blog.create(blogData);

    // Populate author relationship for response
    const populatedBlog = await Blog.findById(blog._id).populate('author', 'name email role');

    res.status(201).json({
      success: true,
      data: populatedBlog,
      message: 'Blog post created successfully and saved to database',
    });
  } catch (error: any) {
    if (error.name === 'ValidationError') {
      res.status(400).json({
        success: false,
        message: Object.values(error.errors).map((err: any) => err.message).join(', '),
      });
      return;
    }
    next(error);
  }
};

export const updateBlog = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    let blog = await Blog.findById(req.params.id);

    if (!blog) {
      res.status(404).json({
        success: false,
        message: 'Blog post not found',
      });
      return;
    }

    // Check if user is the author or admin
    const userId = (req as any).user._id;
    const userRole = (req as any).user.role;

    if (blog.author.toString() !== userId.toString() && userRole !== 'admin') {
      res.status(403).json({
        success: false,
        message: 'Not authorized to update this blog post',
      });
      return;
    }

    // Set publishedAt if publishing for the first time
    if (req.body.isPublished && !blog.isPublished) {
      req.body.publishedAt = new Date();
    }

    blog = await Blog.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate('author', 'name email');

    res.status(200).json({
      success: true,
      data: blog,
    });
  } catch (error: any) {
    if (error.name === 'ValidationError') {
      res.status(400).json({
        success: false,
        message: Object.values(error.errors).map((err: any) => err.message).join(', '),
      });
      return;
    }
    next(error);
  }
};

export const deleteBlog = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const blog = await Blog.findById(req.params.id);

    if (!blog) {
      res.status(404).json({
        success: false,
        message: 'Blog post not found',
      });
      return;
    }

    // Check if user is the author or admin
    const userId = (req as any).user._id;
    const userRole = (req as any).user.role;

    if (blog.author.toString() !== userId.toString() && userRole !== 'admin') {
      res.status(403).json({
        success: false,
        message: 'Not authorized to delete this blog post',
      });
      return;
    }

    await blog.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Blog post deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

