import { Request, Response, NextFunction } from 'express';
import Settings from '../models/Settings.js';
import User from '../models/User.js';

export const getSettings = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const settings = await Settings.find().select('-updatedBy');

    // Convert to key-value object
    const settingsObj: any = {};
    settings.forEach((setting) => {
      settingsObj[setting.key] = setting.value;
    });

    res.status(200).json({
      success: true,
      data: settingsObj,
    });
  } catch (error) {
    next(error);
  }
};

export const getSetting = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const setting = await Settings.findOne({ key: req.params.key });

    if (!setting) {
      res.status(404).json({
        success: false,
        message: 'Setting not found',
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: {
        key: setting.key,
        value: setting.value,
        description: setting.description,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const updateSetting = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { key } = req.params;
    const { value, description } = req.body;
    const userId = (req as any).user._id;

    if (value === undefined) {
      res.status(400).json({
        success: false,
        message: 'Value is required',
      });
      return;
    }

    // Special handling for admin credentials
    if (key === 'admin_email' || key === 'admin_password' || key === 'admin_name') {
      // Update the setting
      let setting = await Settings.findOne({ key });

      if (setting) {
        setting.value = value;
        if (description) setting.description = description;
        setting.updatedBy = userId;
        await setting.save();
      } else {
        setting = await Settings.create({
          key,
          value,
          description: description || `Admin ${key.replace('admin_', '')}`,
          updatedBy: userId,
        });
      }

      // Update the actual admin user based on all admin settings
      const adminEmailSetting = await Settings.findOne({ key: 'admin_email' });
      const adminPasswordSetting = await Settings.findOne({ key: 'admin_password' });
      const adminNameSetting = await Settings.findOne({ key: 'admin_name' });

      if (adminEmailSetting) {
        // Find admin by current email (before update) or by role if email is being changed
        let admin;
        if (key === 'admin_email') {
          // If updating email, find admin by role (there should only be one super admin)
          admin = await User.findOne({ role: 'admin' }).select('+password');
        } else {
          // Otherwise find by current email
          admin = await User.findOne({ email: adminEmailSetting.value }).select('+password');
        }
        
        if (admin && admin.role === 'admin') {
          // Update existing admin user
          if (adminNameSetting) {
            admin.name = adminNameSetting.value;
          }
          if (key === 'admin_email') {
            admin.email = value;
          }
          if (key === 'admin_password' && adminPasswordSetting) {
            admin.password = adminPasswordSetting.value; // Will be hashed by pre-save hook
          }
          await admin.save();
        } else if (!admin) {
          // Admin doesn't exist, create it
          const newAdminEmail = adminEmailSetting.value;
          const newAdminPassword = adminPasswordSetting?.value || 'ayrabtech@254212@';
          const newAdminName = adminNameSetting?.value || 'Super Admin';

          await User.create({
            name: newAdminName,
            email: newAdminEmail,
            password: newAdminPassword,
            role: 'admin',
            isActive: true,
          });
        }
      }

      res.status(200).json({
        success: true,
        message: 'Setting updated successfully. Admin user will be updated on next server restart or automatically.',
        data: {
          key: setting.key,
          value: setting.value,
          description: setting.description,
        },
      });
      return;
    }

    // Update other settings
    let setting = await Settings.findOne({ key });

    if (setting) {
      setting.value = value;
      if (description) setting.description = description;
      setting.updatedBy = userId;
      await setting.save();
    } else {
      setting = await Settings.create({
        key,
        value,
        description,
        updatedBy: userId,
      });
    }

    res.status(200).json({
      success: true,
      data: {
        key: setting.key,
        value: setting.value,
        description: setting.description,
      },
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

export const getAdminSettings = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const adminEmail = await Settings.findOne({ key: 'admin_email' });
    const adminName = await Settings.findOne({ key: 'admin_name' });
    // Don't return password for security
    const adminPassword = await Settings.findOne({ key: 'admin_password' });

    res.status(200).json({
      success: true,
      data: {
        email: adminEmail?.value || 'admin@ayrabtech.com',
        name: adminName?.value || 'Super Admin',
        hasPassword: !!adminPassword,
        // Don't send password value
      },
    });
  } catch (error) {
    next(error);
  }
};

