import { Request, Response, NextFunction } from 'express';
import Donation from '../models/Donation.js';
import Campaign from '../models/Campaign.js';

export const getDonations = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { campaign, page = 1, limit = 20 } = req.query;

    const query: any = {};
    if (campaign) query.campaign = campaign;

    const skip = (Number(page) - 1) * Number(limit);

    const donations = await Donation.find(query)
      .populate('campaign', 'title titleAr')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    const total = await Donation.countDocuments(query);

    res.status(200).json({
      success: true,
      count: donations.length,
      total,
      data: donations,
    });
  } catch (error) {
    next(error);
  }
};

export const getDonation = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const donation = await Donation.findById(req.params.id).populate(
      'campaign',
      'title titleAr'
    );

    if (!donation) {
      res.status(404).json({
        success: false,
        message: 'Donation not found',
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: donation,
    });
  } catch (error) {
    next(error);
  }
};

export const createDonation = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { campaign: campaignId, amount } = req.body;

    // Verify campaign exists
    const campaign = await Campaign.findById(campaignId);
    if (!campaign) {
      res.status(404).json({
        success: false,
        message: 'Campaign not found',
      });
      return;
    }

    // Create donation (post-save hook will automatically update campaign amount if status is completed)
    const donation = await Donation.create({
      ...req.body,
      campaign: campaignId,
    });

    // Populate campaign relationship for response
    const populatedDonation = await Donation.findById(donation._id).populate(
      'campaign',
      'title titleAr goalAmount currentAmount status'
    );

    res.status(201).json({
      success: true,
      data: populatedDonation,
      message: 'Donation created successfully and saved to database. Campaign amount updated automatically.',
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

export const updateDonationStatus = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { paymentStatus } = req.body;
    const donation = await Donation.findById(req.params.id);

    if (!donation) {
      res.status(404).json({
        success: false,
        message: 'Donation not found',
      });
      return;
    }

    const oldStatus = donation.paymentStatus;
    donation.paymentStatus = paymentStatus;
    await donation.save();

    // Update campaign amount if status changed to/from completed
    const campaign = await Campaign.findById(donation.campaign);
    if (campaign) {
      if (oldStatus === 'completed' && paymentStatus !== 'completed') {
        campaign.currentAmount -= donation.amount;
      } else if (oldStatus !== 'completed' && paymentStatus === 'completed') {
        campaign.currentAmount += donation.amount;
      }
      await campaign.save();
    }

    const populatedDonation = await Donation.findById(donation._id).populate(
      'campaign',
      'title titleAr'
    );

    res.status(200).json({
      success: true,
      data: populatedDonation,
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

