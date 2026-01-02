import { Request, Response, NextFunction } from 'express';
import EmailTemplate from '../models/EmailTemplate.js';
import Donation from '../models/Donation.js';
import Campaign from '../models/Campaign.js';

// Simple email sending function (replace with actual email service like nodemailer, SendGrid, etc.)
const sendEmail = async (to: string, subject: string, body: string): Promise<boolean> => {
  // TODO: Implement actual email sending using nodemailer, SendGrid, or other service
  // For now, just log the email
  console.log('📧 Email would be sent:');
  console.log('To:', to);
  console.log('Subject:', subject);
  console.log('Body:', body);
  console.log('---');
  
  // Simulate email sending
  return true;
};

// Replace template variables with actual values
const replaceVariables = (template: string, variables: Record<string, string>): string => {
  if (!template || typeof template !== 'string') {
    return '';
  }
  let result = template;
  // Replace all variables that exist in the variables object
  Object.keys(variables).forEach(key => {
    if (variables[key] !== undefined && variables[key] !== null) {
      // Escape special regex characters in the key
      const escapedKey = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(`\\{\\{${escapedKey}\\}\\}`, 'g');
      result = result.replace(regex, String(variables[key]));
    }
  });
  // Replace any remaining undefined variables with empty string to prevent errors
  result = result.replace(/\{\{(\w+)\}\}/g, '');
  return result;
};

export const sendBulkEmails = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { templateId, donorIds, customSubject, customBody } = req.body;

    // Get template if provided
    let template = null;
    if (templateId) {
      template = await EmailTemplate.findById(templateId);
      if (!template || !template.isActive) {
        res.status(404).json({
          success: false,
          message: 'Email template not found or inactive',
        });
        return;
      }
    }

    // Get donors from donations
    const donations = await Donation.find({
      _id: { $in: donorIds },
      donorEmail: { $exists: true, $ne: '' },
      paymentStatus: 'completed', // Only send to donors with completed payments
    }).populate('campaign', 'title titleAr');

    if (donations.length === 0) {
      res.status(400).json({
        success: false,
        message: 'No valid donors found with email addresses',
      });
      return;
    }

    const results = [];
    let successCount = 0;
    let failCount = 0;

    for (const donation of donations) {
      try {
        const donorEmail = donation.donorEmail;
        if (!donorEmail) continue;

        // Prepare variables - ensure all are defined
        const variables: Record<string, string> = {
          donorName: (donation.donorName && donation.donorName !== 'Anonymous') ? donation.donorName : 'Valued Donor',
          amount: donation.amount ? `$${donation.amount.toLocaleString()}` : '$0',
          campaignTitle: typeof donation.campaign === 'object' 
            ? (donation.campaign?.title || donation.campaign?.titleAr || 'our campaign')
            : 'our campaign',
          date: donation.createdAt ? new Date(donation.createdAt).toLocaleDateString() : new Date().toLocaleDateString(),
        };

        // Use template or custom content
        const subject = customSubject 
          ? replaceVariables(customSubject, variables)
          : template 
            ? replaceVariables(template.subject, variables)
            : 'Thank you for your donation';
        
        const body = customBody
          ? replaceVariables(customBody, variables)
          : template
            ? replaceVariables(template.body, variables)
            : `Dear ${variables.donorName},\n\nThank you for your donation of ${variables.amount} to ${variables.campaignTitle}.`;

        // Send email
        const sent = await sendEmail(donorEmail, subject, body);
        
        if (sent) {
          successCount++;
          results.push({
            donorId: donation._id,
            email: donorEmail,
            status: 'sent',
          });
        } else {
          failCount++;
          results.push({
            donorId: donation._id,
            email: donorEmail,
            status: 'failed',
          });
        }
      } catch (error: any) {
        failCount++;
        results.push({
          donorId: donation._id,
          email: donation.donorEmail,
          status: 'failed',
          error: error.message,
        });
      }
    }

    res.status(200).json({
      success: true,
      message: `Emails sent: ${successCount} successful, ${failCount} failed`,
      data: {
        total: donations.length,
        successful: successCount,
        failed: failCount,
        results,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const sendTestEmail = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { templateId, testEmail, customSubject, customBody } = req.body;

    let template = null;
    if (templateId) {
      template = await EmailTemplate.findById(templateId);
      if (!template) {
        res.status(404).json({
          success: false,
          message: 'Email template not found',
        });
        return;
      }
    }

    // Use sample variables for test
    const variables: Record<string, string> = {
      donorName: 'John Doe',
      amount: '$100.00',
      campaignTitle: 'Sample Campaign',
      date: new Date().toLocaleDateString(),
    };

    const subject = customSubject 
      ? replaceVariables(customSubject, variables)
      : template 
        ? replaceVariables(template.subject, variables)
        : 'Test Email';
    
    const body = customBody
      ? replaceVariables(customBody, variables)
      : template
        ? replaceVariables(template.body, variables)
        : 'This is a test email.';

    const sent = await sendEmail(testEmail, subject, body);

    if (sent) {
      res.status(200).json({
        success: true,
        message: 'Test email sent successfully',
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Failed to send test email',
      });
    }
  } catch (error) {
    next(error);
  }
};

