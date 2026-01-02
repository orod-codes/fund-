import { Request, Response, NextFunction } from 'express';
import Campaign from '../models/Campaign.js';
import { AppError } from '../middleware/errorHandler.js';

export const getCampaigns = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { status, category, featured, page = 1, limit = 10 } = req.query;

    const query: any = {};
    if (status) query.status = status;
    if (category) query.category = category;
    if (featured === 'true') query.isFeatured = true;

    const skip = (Number(page) - 1) * Number(limit);

    const campaigns = await Campaign.find(query)
      .populate('category', 'name nameAr')
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    const total = await Campaign.countDocuments(query);

    res.status(200).json({
      success: true,
      count: campaigns.length,
      total,
      data: campaigns,
    });
  } catch (error) {
    next(error);
  }
};

export const getCampaign = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const campaign = await Campaign.findById(req.params.id)
      .populate('category', 'name nameAr')
      .populate('createdBy', 'name email');

    if (!campaign) {
      res.status(404).json({
        success: false,
        message: 'Campaign not found',
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: campaign,
    });
  } catch (error) {
    next(error);
  }
};

export const createCampaign = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = (req as any).user._id;
    const { category } = req.body;

    // Validate category is provided and is a valid ObjectId
    if (!category || category === 'undefined' || category === '' || typeof category !== 'string') {
      res.status(400).json({
        success: false,
        message: 'Category is required. Please select a valid category.',
      });
      return;
    }

    // Validate ObjectId format (24 character hex string)
    if (!category.match(/^[0-9a-fA-F]{24}$/)) {
      res.status(400).json({
        success: false,
        message: `Invalid category ID format: ${category}. Please select a valid category.`,
      });
      return;
    }

    // Verify category exists in database
    const Category = (await import('../models/Category.js')).default;
    const categoryExists = await Category.findById(category);
    if (!categoryExists) {
      res.status(400).json({
        success: false,
        message: `Category not found with ID: ${category}. Please create a category first or select an existing one.`,
      });
      return;
    }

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

    // Create campaign with all relationships
    const campaign = await Campaign.create({
      ...req.body,
      createdBy: userId,
      currentAmount: 0, // Initialize to 0
    });

    // Populate relationships for response
    const populatedCampaign = await Campaign.findById(campaign._id)
      .populate('category', 'name nameAr description descriptionAr icon')
      .populate('createdBy', 'name email role');

    res.status(201).json({
      success: true,
      data: populatedCampaign,
      message: 'Campaign created successfully and saved to database',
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

export const updateCampaign = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    let campaign = await Campaign.findById(req.params.id);

    if (!campaign) {
      res.status(404).json({
        success: false,
        message: 'Campaign not found',
      });
      return;
    }

    // Check if user is the creator or admin
    const userId = (req as any).user._id;
    const userRole = (req as any).user.role;

    if (campaign.createdBy.toString() !== userId.toString() && userRole !== 'admin') {
      res.status(403).json({
        success: false,
        message: 'Not authorized to update this campaign',
      });
      return;
    }

    campaign = await Campaign.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate('category', 'name nameAr').populate('createdBy', 'name email');

    res.status(200).json({
      success: true,
      data: campaign,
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

export const deleteCampaign = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const campaign = await Campaign.findById(req.params.id);

    if (!campaign) {
      res.status(404).json({
        success: false,
        message: 'Campaign not found',
      });
      return;
    }

    // Check if user is the creator or admin
    const userId = (req as any).user._id;
    const userRole = (req as any).user.role;

    if (campaign.createdBy.toString() !== userId.toString() && userRole !== 'admin') {
      res.status(403).json({
        success: false,
        message: 'Not authorized to delete this campaign',
      });
      return;
    }

    await campaign.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Campaign deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

