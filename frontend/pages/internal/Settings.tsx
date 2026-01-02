import React, { useState, useEffect } from 'react';
import { Mail, Lock, CreditCard, Save, Eye, EyeOff, CheckCircle } from 'lucide-react';
import { settingsAPI, authAPI } from '../../services/api';

interface SettingsData {
  email: string;
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
  paypalClientId: string;
  paypalSecret: string;
  stripePublishableKey: string;
  stripeSecretKey: string;
  enablePayPal: boolean;
  enableStripe: boolean;
}

const SettingsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'account' | 'payments'>('account');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showPayPalSecret, setShowPayPalSecret] = useState(false);
  const [showStripeSecret, setShowStripeSecret] = useState(false);
  const [saved, setSaved] = useState(false);
  
  const [settings, setSettings] = useState<SettingsData>({
    email: 'john@example.com',
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
    paypalClientId: '',
    paypalSecret: '',
    stripePublishableKey: '',
    stripeSecretKey: '',
    enablePayPal: false,
    enableStripe: false,
  });

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const adminSettings = await settingsAPI.getAdmin();
        if (adminSettings.email) {
          setSettings(prev => ({ ...prev, email: adminSettings.email }));
        }
      } catch (error) {
        console.error('Error loading settings:', error);
      }
    };
    
    loadSettings();
  }, []);

  const handleSave = async () => {
    try {
      // Validate password change if new password is provided
      if (settings.newPassword) {
        if (settings.newPassword !== settings.confirmPassword) {
          alert('New password and confirm password do not match!');
          return;
        }
        if (settings.newPassword.length < 8) {
          alert('Password must be at least 8 characters long!');
          return;
        }
        
        // Update admin password via settings API
        await settingsAPI.update('admin_password', settings.newPassword, 'Updated admin password');
      }

      // Update admin email if changed
      if (settings.email) {
        await settingsAPI.update('admin_email', settings.email, 'Updated admin email');
      }

      // Save payment settings to settings API
      await settingsAPI.update('paypal_client_id', settings.paypalClientId, 'PayPal Client ID');
      await settingsAPI.update('paypal_secret', settings.paypalSecret, 'PayPal Secret');
      await settingsAPI.update('stripe_publishable_key', settings.stripePublishableKey, 'Stripe Publishable Key');
      await settingsAPI.update('stripe_secret_key', settings.stripeSecretKey, 'Stripe Secret Key');
      await settingsAPI.update('enable_paypal', settings.enablePayPal, 'Enable PayPal');
      await settingsAPI.update('enable_stripe', settings.enableStripe, 'Enable Stripe');
      
      // Clear password fields
      setSettings({
        ...settings,
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });

      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (error: any) {
      console.error('Error saving settings:', error);
      alert(error.message || 'Failed to save settings. Please try again.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-4xl font-bold text-black mb-2">Settings</h1>
          <p className="text-black/50 text-lg">Manage your account and platform settings</p>
        </div>
        {saved && (
          <div className="flex items-center gap-2 text-green-600">
            <CheckCircle className="h-5 w-5" />
            <span className="font-medium">Settings saved!</span>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-2xl shadow-sm border border-black/5 p-2 inline-flex gap-2">
        <button
          onClick={() => setActiveTab('account')}
          className={`px-6 py-3 rounded-xl font-semibold transition-all ${
            activeTab === 'account'
              ? 'bg-[#004685] text-white'
              : 'text-black/60 hover:text-black hover:bg-black/5'
          }`}
        >
          Account Settings
        </button>
        <button
          onClick={() => setActiveTab('payments')}
          className={`px-6 py-3 rounded-xl font-semibold transition-all ${
            activeTab === 'payments'
              ? 'bg-[#004685] text-white'
              : 'text-black/60 hover:text-black hover:bg-black/5'
          }`}
        >
          Payment Integration
        </button>
      </div>

      {/* Account Settings Tab */}
      {activeTab === 'account' && (
        <div className="bg-white rounded-2xl shadow-sm border border-black/5 p-6 space-y-6">
          <div>
            <h2 className="text-2xl font-bold text-black mb-2">Account Information</h2>
            <p className="text-black/50">Update your email and password</p>
          </div>

          <div className="space-y-6">
            {/* Email */}
            <div>
              <label className="block text-sm font-semibold text-black/60 mb-2">
                <Mail className="inline h-4 w-4 mr-2" />
                Email Address
              </label>
              <input
                type="email"
                className="w-full px-4 py-3 bg-white border border-black/10 rounded-xl focus:ring-2 focus:ring-[#004685] transition-all outline-none"
                value={settings.email}
                onChange={(e) => setSettings({ ...settings, email: e.target.value })}
              />
            </div>

            {/* Current Password */}
            <div>
              <label className="block text-sm font-semibold text-black/60 mb-2">
                <Lock className="inline h-4 w-4 mr-2" />
                Current Password
              </label>
              <div className="relative">
                <input
                  type={showCurrentPassword ? 'text' : 'password'}
                  className="w-full px-4 py-3 pr-12 bg-white border border-black/10 rounded-xl focus:ring-2 focus:ring-[#004685] transition-all outline-none"
                  value={settings.currentPassword}
                  onChange={(e) => setSettings({ ...settings, currentPassword: e.target.value })}
                  placeholder="Enter current password to change"
                />
                <button
                  type="button"
                  onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-black/40 hover:text-black"
                >
                  {showCurrentPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            {/* New Password */}
            <div>
              <label className="block text-sm font-semibold text-black/60 mb-2">
                New Password
              </label>
              <div className="relative">
                <input
                  type={showNewPassword ? 'text' : 'password'}
                  className="w-full px-4 py-3 pr-12 bg-white border border-black/10 rounded-xl focus:ring-2 focus:ring-[#004685] transition-all outline-none"
                  value={settings.newPassword}
                  onChange={(e) => setSettings({ ...settings, newPassword: e.target.value })}
                  placeholder="Enter new password (min 8 characters)"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-black/40 hover:text-black"
                >
                  {showNewPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            {/* Confirm Password */}
            <div>
              <label className="block text-sm font-semibold text-black/60 mb-2">
                Confirm New Password
              </label>
              <div className="relative">
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  className="w-full px-4 py-3 pr-12 bg-white border border-black/10 rounded-xl focus:ring-2 focus:ring-[#004685] transition-all outline-none"
                  value={settings.confirmPassword}
                  onChange={(e) => setSettings({ ...settings, confirmPassword: e.target.value })}
                  placeholder="Confirm new password"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-black/40 hover:text-black"
                >
                  {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-black/10">
            <button
              onClick={handleSave}
              className="bg-[#004685] text-white px-8 py-3 rounded-xl hover:bg-[#003366] transition-all shadow-lg shadow-blue-200/50 flex items-center gap-2 font-medium"
            >
              <Save className="h-5 w-5" />
              Save Changes
            </button>
          </div>
        </div>
      )}

      {/* Payment Integration Tab */}
      {activeTab === 'payments' && (
        <div className="space-y-6">
          {/* PayPal Settings */}
          <div className="bg-white rounded-2xl shadow-sm border border-black/5 p-6 space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-black mb-2 flex items-center gap-3">
                  <CreditCard className="h-6 w-6 text-[#004685]" />
                  PayPal Integration
                </h2>
                <p className="text-black/50">Configure PayPal payment gateway</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  className="sr-only peer"
                  checked={settings.enablePayPal}
                  onChange={(e) => setSettings({ ...settings, enablePayPal: e.target.checked })}
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-[#004685]/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#004685]"></div>
              </label>
            </div>

            {settings.enablePayPal && (
              <div className="space-y-4 pt-4 border-t border-black/10">
                <div>
                  <label className="block text-sm font-semibold text-black/60 mb-2">
                    PayPal Client ID
                  </label>
                  <input
                    type="text"
                    className="w-full px-4 py-3 bg-white border border-black/10 rounded-xl focus:ring-2 focus:ring-[#004685] transition-all outline-none"
                    value={settings.paypalClientId}
                    onChange={(e) => setSettings({ ...settings, paypalClientId: e.target.value })}
                    placeholder="Enter PayPal Client ID"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-black/60 mb-2">
                    PayPal Secret Key
                  </label>
                  <div className="relative">
                    <input
                      type={showPayPalSecret ? 'text' : 'password'}
                      className="w-full px-4 py-3 pr-12 bg-white border border-black/10 rounded-xl focus:ring-2 focus:ring-[#004685] transition-all outline-none"
                      value={settings.paypalSecret}
                      onChange={(e) => setSettings({ ...settings, paypalSecret: e.target.value })}
                      placeholder="Enter PayPal Secret Key"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPayPalSecret(!showPayPalSecret)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-black/40 hover:text-black"
                    >
                      {showPayPalSecret ? <EyeOff size={20} /> : <Eye size={20} />}
                    </button>
                  </div>
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                  <p className="text-sm text-blue-800">
                    <strong>Note:</strong> You can find your PayPal Client ID and Secret Key in your PayPal Developer Dashboard.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Stripe Settings */}
          <div className="bg-white rounded-2xl shadow-sm border border-black/5 p-6 space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-black mb-2 flex items-center gap-3">
                  <CreditCard className="h-6 w-6 text-[#004685]" />
                  Stripe Integration
                </h2>
                <p className="text-black/50">Configure Stripe payment gateway</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  className="sr-only peer"
                  checked={settings.enableStripe}
                  onChange={(e) => setSettings({ ...settings, enableStripe: e.target.checked })}
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-[#004685]/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#004685]"></div>
              </label>
            </div>

            {settings.enableStripe && (
              <div className="space-y-4 pt-4 border-t border-black/10">
                <div>
                  <label className="block text-sm font-semibold text-black/60 mb-2">
                    Stripe Publishable Key
                  </label>
                  <input
                    type="text"
                    className="w-full px-4 py-3 bg-white border border-black/10 rounded-xl focus:ring-2 focus:ring-[#004685] transition-all outline-none"
                    value={settings.stripePublishableKey}
                    onChange={(e) => setSettings({ ...settings, stripePublishableKey: e.target.value })}
                    placeholder="pk_live_..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-black/60 mb-2">
                    Stripe Secret Key
                  </label>
                  <div className="relative">
                    <input
                      type={showStripeSecret ? 'text' : 'password'}
                      className="w-full px-4 py-3 pr-12 bg-white border border-black/10 rounded-xl focus:ring-2 focus:ring-[#004685] transition-all outline-none"
                      value={settings.stripeSecretKey}
                      onChange={(e) => setSettings({ ...settings, stripeSecretKey: e.target.value })}
                      placeholder="sk_live_..."
                    />
                    <button
                      type="button"
                      onClick={() => setShowStripeSecret(!showStripeSecret)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-black/40 hover:text-black"
                    >
                      {showStripeSecret ? <EyeOff size={20} /> : <Eye size={20} />}
                    </button>
                  </div>
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                  <p className="text-sm text-blue-800">
                    <strong>Note:</strong> You can find your Stripe API keys in your Stripe Dashboard under Developers → API keys.
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-black/5 p-6">
            <button
              onClick={handleSave}
              className="bg-[#004685] text-white px-8 py-3 rounded-xl hover:bg-[#003366] transition-all shadow-lg shadow-blue-200/50 flex items-center gap-2 font-medium"
            >
              <Save className="h-5 w-5" />
              Save Payment Settings
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default SettingsPage;
