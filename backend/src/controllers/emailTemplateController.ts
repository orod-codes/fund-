import { Request, Response, NextFunction } from 'express';
import EmailTemplate from '../models/EmailTemplate.js';

export const getAllTemplates = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const templates = await EmailTemplate.find()
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: templates,
    });
  } catch (error) {
    next(error);
  }
};

export const getTemplate = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const template = await EmailTemplate.findById(id).populate('createdBy', 'name email');

    if (!template) {
      res.status(404).json({
        success: false,
        message: 'Email template not found',
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: template,
    });
  } catch (error) {
    next(error);
  }
};

export const createTemplate = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = (req as any).user._id;
    const { name, subject, body, variables, isActive } = req.body;

    const template = await EmailTemplate.create({
      name,
      subject,
      body,
      variables: variables || [],
      isActive: isActive !== undefined ? isActive : true,
      createdBy: userId,
    });

    const populatedTemplate = await EmailTemplate.findById(template._id)
      .populate('createdBy', 'name email');

    res.status(201).json({
      success: true,
      data: populatedTemplate,
      message: 'Email template created successfully',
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

export const updateTemplate = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const { name, subject, body, variables, isActive } = req.body;

    const template = await EmailTemplate.findByIdAndUpdate(
      id,
      {
        name,
        subject,
        body,
        variables: variables || [],
        isActive,
      },
      { new: true, runValidators: true }
    ).populate('createdBy', 'name email');

    if (!template) {
      res.status(404).json({
        success: false,
        message: 'Email template not found',
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: template,
      message: 'Email template updated successfully',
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

export const deleteTemplate = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const template = await EmailTemplate.findByIdAndDelete(id);

    if (!template) {
      res.status(404).json({
        success: false,
        message: 'Email template not found',
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Email template deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};


