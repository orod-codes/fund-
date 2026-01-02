import { Request, Response, NextFunction } from 'express';
import Donation from '../models/Donation.js';
import DonorNote from '../models/DonorNote.js';
import CommunicationLog from '../models/CommunicationLog.js';
import Campaign from '../models/Campaign.js';

// Get donor profile with full history
export const getDonorProfile = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { email } = req.params;
    const donorEmail = email.toLowerCase();

    // Get all donations
    const donations = await Donation.find({ donorEmail })
      .populate('campaign', 'title titleAr goalAmount currentAmount status')
      .sort({ createdAt: -1 });

    // Get notes
    const notes = await DonorNote.find({ donorEmail })
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });

    // Get communication logs
    const communications = await CommunicationLog.find({ donorEmail })
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });

    // Calculate statistics
    const totalDonated = donations
      .filter(d => d.paymentStatus === 'completed')
      .reduce((sum, d) => sum + d.amount, 0);
    
    const donationCount = donations.filter(d => d.paymentStatus === 'completed').length;
    const averageDonation = donationCount > 0 ? totalDonated / donationCount : 0;
    
    const firstDonation = donations.length > 0 ? donations[donations.length - 1].createdAt : null;
    const lastDonation = donations.length > 0 ? donations[0].createdAt : null;
    
    // Determine if repeat donor
    const isRepeatDonor = donationCount > 1;
    
    // Get unique campaigns
    const campaignIds = [...new Set(donations.map(d => d.campaign.toString()))];
    const campaigns = await Campaign.find({ _id: { $in: campaignIds } });

    res.status(200).json({
      success: true,
      data: {
        email: donorEmail,
        donations,
        notes,
        communications,
        statistics: {
          totalDonated,
          donationCount,
          averageDonation,
          firstDonation,
          lastDonation,
          isRepeatDonor,
          campaignsSupported: campaigns.length,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// Add note to donor
export const addDonorNote = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = (req as any).user._id;
    const { email, note } = req.body;

    if (!email || !note) {
      res.status(400).json({
        success: false,
        message: 'Email and note are required',
      });
      return;
    }

    const donorNote = await DonorNote.create({
      donorEmail: email.toLowerCase(),
      note,
      createdBy: userId,
    });

    const populatedNote = await DonorNote.findById(donorNote._id)
      .populate('createdBy', 'name email');

    res.status(201).json({
      success: true,
      data: populatedNote,
      message: 'Note added successfully',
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

// Add communication log
export const addCommunicationLog = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = (req as any).user._id;
    const { email, type, subject, content, outcome, followUpDate } = req.body;

    if (!email || !type || !content) {
      res.status(400).json({
        success: false,
        message: 'Email, type, and content are required',
      });
      return;
    }

    const communication = await CommunicationLog.create({
      donorEmail: email.toLowerCase(),
      type,
      subject,
      content,
      outcome,
      followUpDate: followUpDate ? new Date(followUpDate) : undefined,
      createdBy: userId,
    });

    const populatedComm = await CommunicationLog.findById(communication._id)
      .populate('createdBy', 'name email');

    res.status(201).json({
      success: true,
      data: populatedComm,
      message: 'Communication logged successfully',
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

// Get donor analytics
export const getDonorAnalytics = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const donations = await Donation.find({ paymentStatus: 'completed' })
      .populate('campaign', 'title titleAr')
      .sort({ createdAt: -1 });

    // Calculate statistics
    const totalRaised = donations.reduce((sum, d) => sum + d.amount, 0);
    const donationCount = donations.length;
    const averageDonation = donationCount > 0 ? totalRaised / donationCount : 0;

    // Group by donor email
    const donorMap = new Map<string, any>();
    donations.forEach((donation: any) => {
      const email = donation.donorEmail?.toLowerCase();
      if (!email) return;

      if (!donorMap.has(email)) {
        donorMap.set(email, {
          email,
          totalDonated: 0,
          donationCount: 0,
          firstDonation: donation.createdAt,
          lastDonation: donation.createdAt,
          campaigns: new Set(),
        });
      }

      const donor = donorMap.get(email);
      donor.totalDonated += donation.amount;
      donor.donationCount += 1;
      if (donation.createdAt < donor.firstDonation) {
        donor.firstDonation = donation.createdAt;
      }
      if (donation.createdAt > donor.lastDonation) {
        donor.lastDonation = donation.createdAt;
      }
      if (donation.campaign) {
        donor.campaigns.add(donation.campaign._id.toString());
      }
    });

    const donors = Array.from(donorMap.values());
    const repeatDonors = donors.filter(d => d.donationCount > 1);
    const oneTimeDonors = donors.filter(d => d.donationCount === 1);
    
    // Calculate monthly donors (donated in last 30 days and has multiple donations)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const monthlyDonors = donors.filter(d => 
      d.donationCount > 1 && new Date(d.lastDonation) >= thirtyDaysAgo
    );

    // Major donors (> $1000)
    const majorDonors = donors.filter(d => d.totalDonated >= 1000);
    
    // Small donors (< $100)
    const smallDonors = donors.filter(d => d.totalDonated < 100);

    // Year-over-year comparison
    const now = new Date();
    const thisYearStart = new Date(now.getFullYear(), 0, 1);
    const lastYearStart = new Date(now.getFullYear() - 1, 0, 1);
    const lastYearEnd = new Date(now.getFullYear(), 0, 1);

    const thisYearDonations = donations.filter(d => 
      new Date(d.createdAt) >= thisYearStart
    );
    const lastYearDonations = donations.filter(d => 
      new Date(d.createdAt) >= lastYearStart && new Date(d.createdAt) < lastYearEnd
    );

    const thisYearTotal = thisYearDonations.reduce((sum, d) => sum + d.amount, 0);
    const lastYearTotal = lastYearDonations.reduce((sum, d) => sum + d.amount, 0);
    const yoyGrowth = lastYearTotal > 0 
      ? ((thisYearTotal - lastYearTotal) / lastYearTotal) * 100 
      : 0;

    // Predictions: Identify likely repeat donors and stopped giving
    const ninetyDaysAgo = new Date();
    ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);
    
    const likelyRepeatDonors = repeatDonors.filter(d => 
      new Date(d.lastDonation) >= ninetyDaysAgo && d.donationCount >= 2
    );

    const stoppedGiving = repeatDonors.filter(d => 
      new Date(d.lastDonation) < ninetyDaysAgo && d.donationCount >= 2
    );

    // Next best ask amount (average of last 3 donations or average donation)
    const nextBestAskMap = new Map<string, number[]>();
    donations.forEach((donation: any) => {
      const email = donation.donorEmail?.toLowerCase();
      if (!email) return;

      if (!nextBestAskMap.has(email)) {
        nextBestAskMap.set(email, []);
      }
      const amounts = nextBestAskMap.get(email)!;
      amounts.push(donation.amount);
    });

    const nextBestAsk: Record<string, number> = {};
    nextBestAskMap.forEach((amounts: number[], email: string) => {
      const sorted = [...amounts].sort((a: number, b: number) => b - a);
      const recent = sorted.slice(0, 3);
      const avg = recent.reduce((sum: number, a: number) => sum + a, 0) / recent.length;
      nextBestAsk[email] = Math.round(avg);
    });

    res.status(200).json({
      success: true,
      data: {
        overview: {
          totalRaised,
          donationCount,
          averageDonation,
          totalDonors: donors.length,
        },
        segmentation: {
          repeatDonors: repeatDonors.length,
          oneTimeDonors: oneTimeDonors.length,
          monthlyDonors: monthlyDonors.length,
          majorDonors: majorDonors.length,
          smallDonors: smallDonors.length,
        },
        yearOverYear: {
          thisYear: thisYearTotal,
          lastYear: lastYearTotal,
          growth: yoyGrowth,
        },
        predictions: {
          likelyRepeatDonors: likelyRepeatDonors.length,
          stoppedGiving: stoppedGiving.length,
          nextBestAsk: Object.fromEntries(nextBestAsk),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

