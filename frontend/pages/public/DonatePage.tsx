
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Heart, CreditCard, Check,
  ShieldCheck, AlertCircle, ArrowLeft, ArrowRight
} from 'lucide-react';
import { campaignsAPI, donationsAPI } from '../../services/api';
import { transformCampaign } from '../../services/dataTransformers';
import { Campaign, Donation } from '../../types';

const DonatePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  
  const [amount, setAmount] = useState<number>(25);
  const [customAmount, setCustomAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'paypal' | 'stripe'>('paypal');
  const [isLoading, setIsLoading] = useState(false);
  const [donorName, setDonorName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [paymentSettings, setPaymentSettings] = useState({ enablePayPal: false, enableStripe: false });

  const presets = [10, 25, 50, 100, 250, 500];

  useEffect(() => {
    const loadCampaign = async () => {
      if (!id) return;
      
      try {
        const campaignData = await campaignsAPI.getById(id);
        setCampaign(transformCampaign(campaignData));
      } catch (error) {
        console.error('Error loading campaign:', error);
      }
    };
    
    loadCampaign();

    // Load payment settings from adminSettings
    const savedSettings = localStorage.getItem('adminSettings');
    if (savedSettings) {
      try {
        const settings = JSON.parse(savedSettings);
        setPaymentSettings({
          enablePayPal: settings.enablePayPal || false,
          enableStripe: settings.enableStripe || false,
        });
        // Set default payment method based on what's enabled
        if (settings.enablePayPal) {
          setPaymentMethod('paypal');
        } else if (settings.enableStripe) {
          setPaymentMethod('stripe');
        }
      } catch (e) {
        console.error('Error loading payment settings:', e);
      }
    }
  }, [id]);

  const generateReferenceId = (): string => {
    const prefix = 'PIC';
    const random = Math.random().toString(36).substring(2, 9).toUpperCase();
    const timestamp = Date.now().toString().slice(-4);
    return `${prefix}-${timestamp}-${random}`;
  };

  const handleDonate = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!campaign || amount <= 0) return;
    if (!phone.trim()) {
      alert('Please enter your phone number');
      return;
    }
    if (!email.trim()) {
      alert('Please enter your email address');
      return;
    }

    setIsLoading(true);

    try {
      // Create donation via API
      const donationData = {
        campaign: campaign.id,
        donorName: isAnonymous ? 'Anonymous' : donorName.trim() || 'Anonymous',
        donorEmail: email.trim(),
        donorPhone: phone.trim(),
        amount: amount,
        paymentMethod: paymentMethod === 'paypal' ? 'card' : 'card', // Map to backend enum
        paymentStatus: 'completed', // For now, mark as completed
        isAnonymous: isAnonymous,
      };

      const createdDonation = await donationsAPI.create(donationData);
      
      // Store reference ID for thank you page (use donation ID)
      const referenceId = createdDonation.transactionId || createdDonation._id || generateReferenceId();
      localStorage.setItem('lastDonationRef', referenceId);

      navigate('/thanks');
    } catch (error: any) {
      console.error('Error creating donation:', error);
      alert(error.message || 'Failed to process donation. Please try again.');
      setIsLoading(false);
    }
  };

  if (!campaign) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Campaign not found</h1>
          <button onClick={() => navigate(-1)} className="text-indigo-600 hover:underline">Go Back</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <button onClick={() => navigate(-1)} className="flex items-center space-x-2 text-gray-500 font-bold hover:text-indigo-600 transition-colors mb-8">
          <ArrowLeft size={18} />
          <span>Back to Campaign</span>
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* Main Form */}
          <div className="lg:col-span-3 space-y-8">
            <div className="bg-white p-8 md:p-12 rounded-[2.5rem] border border-gray-100 shadow-sm space-y-10">
              <div className="space-y-2">
                <h1 className="text-3xl font-black text-gray-900">Complete Donation</h1>
                <p className="text-gray-500 font-medium">You're supporting: <span className="text-indigo-600 font-bold">{campaign?.title}</span></p>
              </div>

              <form onSubmit={handleDonate} className="space-y-10">
                {/* Amount Section */}
                <div className="space-y-6">
                  <h3 className="text-lg font-black text-gray-900 flex items-center space-x-2">
                    <span className="bg-indigo-600 text-white w-6 h-6 rounded-full flex items-center justify-center text-xs">1</span>
                    <span>Select Amount</span>
                  </h3>
                  <div className="grid grid-cols-3 gap-4">
                    {presets.map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => { setAmount(p); setCustomAmount(''); }}
                        className={`py-4 rounded-2xl font-black text-lg transition-all border-2 ${
                          amount === p 
                            ? 'bg-indigo-600 text-white border-indigo-600 shadow-lg shadow-indigo-100' 
                            : 'bg-white text-gray-600 border-gray-100 hover:border-indigo-200'
                        }`}
                      >
                        ${p}
                      </button>
                    ))}
                  </div>
                  <div className="relative group">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 font-black text-xl text-gray-400 group-focus-within:text-indigo-600">$</span>
                    <input 
                      type="number" 
                      placeholder="Custom amount"
                      className="w-full pl-10 pr-4 py-5 bg-gray-50 border border-gray-100 rounded-2xl text-xl font-black focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all outline-none"
                      value={customAmount}
                      onChange={(e) => {
                        setCustomAmount(e.target.value);
                        setAmount(Number(e.target.value));
                      }}
                    />
                  </div>
                </div>

                {/* Info Section */}
                <div className="space-y-6">
                  <h3 className="text-lg font-black text-gray-900 flex items-center space-x-2">
                    <span className="bg-indigo-600 text-white w-6 h-6 rounded-full flex items-center justify-center text-xs">2</span>
                    <span>Your Information</span>
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-xs font-black text-gray-400 uppercase tracking-widest px-1">Full Name (Optional)</label>
                      <input 
                        type="text" 
                        placeholder="donor"
                        value={donorName}
                        onChange={(e) => setDonorName(e.target.value)}
                        className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-indigo-500 transition-all outline-none font-medium" 
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-black text-gray-400 uppercase tracking-widest px-1">Email (Required)</label>
                      <input 
                        type="email" 
                        required
                        placeholder="donor@gmail.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-indigo-500 transition-all outline-none font-medium" 
                      />
                    </div>
                    <div className="space-y-2 md:col-span-2">
                      <label className="text-xs font-black text-gray-400 uppercase tracking-widest px-1">Phone Number (Required)</label>
                      <input 
                        type="tel" 
                        required 
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-indigo-500 transition-all outline-none font-medium" 
                      />
                    </div>
                  </div>
                  <label className="flex items-center space-x-3 cursor-pointer group">
                    <div className="relative">
                      <input 
                        type="checkbox" 
                        className="sr-only"
                        checked={isAnonymous}
                        onChange={(e) => setIsAnonymous(e.target.checked)}
                      />
                      <div className={`w-6 h-6 border-2 rounded-lg group-hover:border-indigo-400 transition-all flex items-center justify-center ${isAnonymous ? 'border-indigo-600 bg-indigo-50' : 'border-gray-200'}`}>
                        <Check size={14} className={`text-indigo-600 transition-transform ${isAnonymous ? 'scale-100' : 'scale-0'}`} />
                      </div>
                    </div>
                    <span className="text-sm font-bold text-gray-600">Make my donation anonymous</span>
                  </label>
                </div>

                {/* Payment Method */}
                <div className="space-y-6">
                  <h3 className="text-lg font-black text-gray-900 flex items-center space-x-2">
                    <span className="bg-indigo-600 text-white w-6 h-6 rounded-full flex items-center justify-center text-xs">3</span>
                    <span>Payment Method</span>
                  </h3>
                  {(!paymentSettings.enablePayPal && !paymentSettings.enableStripe) ? (
                    <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-6 text-center">
                      <p className="text-yellow-800 font-medium">No payment methods available. Please contact support.</p>
                    </div>
                  ) : (
                    <div className={`grid gap-4 ${paymentSettings.enablePayPal && paymentSettings.enableStripe ? 'grid-cols-2' : 'grid-cols-1'}`}>
                      {paymentSettings.enablePayPal && (
                        <button
                          type="button"
                          onClick={() => setPaymentMethod('paypal')}
                          className={`flex items-center justify-center p-5 rounded-2xl border-2 transition-all ${
                            paymentMethod === 'paypal' 
                              ? 'border-[#0070ba] bg-[#0070ba]/5 shadow-md' 
                              : 'border-gray-200 bg-white hover:border-[#0070ba]/50 hover:shadow-sm'
                          }`}
                        >
                          <img 
                            src="https://imgs.search.brave.com/Pkjwo3Yqv0BSy01ET1JyZV_wrlUalEZkxOgveECe5qY/rs:fit:500:0:1:0/g:ce/aHR0cHM6Ly9sb2dv/cG9wcGluLmNvbS93/cC1jb250ZW50L3Vw/bG9hZHMvMjAyNC8x/MC9QYXlQYWwtbG9n/by0yMDE0LTEwMjR4/NTc2LndlYnA" 
                            alt="PayPal" 
                            className="h-10 object-contain"
                          />
                        </button>
                      )}
                      {paymentSettings.enableStripe && (
                        <button
                          type="button"
                          onClick={() => setPaymentMethod('stripe')}
                          className={`flex items-center justify-center p-5 rounded-2xl border-2 transition-all ${
                            paymentMethod === 'stripe' 
                              ? 'border-[#635bff] bg-[#635bff]/5 shadow-md' 
                              : 'border-gray-200 bg-white hover:border-[#635bff]/50 hover:shadow-sm'
                          }`}
                        >
                          <img 
                            src="https://imgs.search.brave.com/mi6NIICqwQ2-P_3ASs9zF7rTEeiEoAgKpPf7nGylV68/rs:fit:500:0:1:0/g:ce/aHR0cHM6Ly9mcmVl/bG9nb3BuZy5jb20v/aW1hZ2VzL2FsbF9p/bWcvMTY4NTgxNDI2/N3N0cmlwZS1sb2dv/LXBuZy5wbmc" 
                            alt="Stripe" 
                            className="h-8 object-contain"
                          />
                        </button>
                      )}
                    </div>
                  )}
                </div>

                <button 
                  type="submit" 
                  disabled={isLoading || amount <= 0}
                  className={`w-full py-6 rounded-3xl font-black text-xl flex items-center justify-center space-x-3 transition-all ${
                    isLoading 
                      ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                      : 'bg-indigo-600 text-white shadow-2xl shadow-indigo-100 hover:bg-indigo-700 active:scale-[0.98]'
                  }`}
                >
                  {isLoading ? (
                    <div className="w-6 h-6 border-4 border-gray-300 border-t-gray-500 rounded-full animate-spin"></div>
                  ) : (
                    <>
                      <span>Donate ${amount} with {paymentMethod === 'paypal' ? 'PayPal' : 'Stripe'}</span>
                      <ArrowRight size={24} />
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>

          {/* Sidebar Summary */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm space-y-6">
              <h3 className="text-xl font-black text-gray-900">Donation Summary</h3>
              <div className="flex items-start space-x-4">
                <img src={campaign?.imageUrl} className="h-16 w-16 rounded-2xl object-cover shadow-sm" alt="" />
                <div>
                  <p className="font-bold text-gray-900 leading-tight">{campaign?.title}</p>
                  <p className="text-xs text-gray-500 font-medium mt-1">{campaign?.organizer}</p>
                </div>
              </div>
              
              <div className="space-y-4 pt-6 border-t border-gray-100">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500 font-medium">Donation amount</span>
                  <span className="text-gray-900 font-black">${amount}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500 font-medium">Processing fee</span>
                  <span className="text-gray-900 font-black">$0.00</span>
                </div>
                <div className="flex justify-between items-end pt-4 border-t border-gray-100">
                  <span className="text-lg font-black text-gray-900">Total Charged</span>
                  <span className="text-2xl font-black text-indigo-600">${amount}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DonatePage;
