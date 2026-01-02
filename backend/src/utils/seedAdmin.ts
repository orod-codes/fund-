import User from '../models/User.js';
import Settings from '../models/Settings.js';

export const seedAdmin = async (): Promise<void> => {
  try {
    // Default admin credentials
    const defaultAdminEmail = 'admin@ayrabtech.com';
    const defaultAdminPassword = 'ayrabtech@254212@';
    const defaultAdminName = 'Super Admin';

    // Get admin credentials from settings or use defaults
    let adminEmail = defaultAdminEmail;
    let adminPassword = defaultAdminPassword;
    let adminName = defaultAdminName;

    // Try to get from database settings
    const emailSetting = await Settings.findOne({ key: 'admin_email' });
    const passwordSetting = await Settings.findOne({ key: 'admin_password' });
    const nameSetting = await Settings.findOne({ key: 'admin_name' });

    if (emailSetting) {
      adminEmail = emailSetting.value;
    } else {
      // Create default settings if they don't exist
      await Settings.create({
        key: 'admin_email',
        value: defaultAdminEmail,
        description: 'Super admin email address',
      });
    }

    if (passwordSetting) {
      adminPassword = passwordSetting.value;
    } else {
      // Create default settings if they don't exist
      await Settings.create({
        key: 'admin_password',
        value: defaultAdminPassword,
        description: 'Super admin password (will be hashed when user is created)',
      });
    }

    if (nameSetting) {
      adminName = nameSetting.value;
    } else {
      // Create default settings if they don't exist
      await Settings.create({
        key: 'admin_name',
        value: defaultAdminName,
        description: 'Super admin display name',
      });
    }

    // Check if admin already exists
    const existingAdmin = await User.findOne({ email: adminEmail });

    if (existingAdmin) {
      console.log('✅ Super admin already exists');
      // Update admin if password changed in settings
      if (passwordSetting && passwordSetting.value !== defaultAdminPassword) {
        existingAdmin.password = adminPassword;
        await existingAdmin.save();
        console.log('✅ Super admin password updated from settings');
      }
      return;
    }

    // Create super admin
    const admin = await User.create({
      name: adminName,
      email: adminEmail,
      password: adminPassword,
      role: 'admin',
      isActive: true,
    });

    console.log('✅ Super admin created successfully');
    console.log(`   Email: ${adminEmail}`);
    console.log(`   Role: ${admin.role}`);
  } catch (error: any) {
    if (error.code === 11000) {
      console.log('✅ Super admin already exists');
    } else {
      console.error('❌ Error creating super admin:', error.message);
    }
  }
};
