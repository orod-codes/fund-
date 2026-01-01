
import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Heart, CreditCard, Smartphone, Check,
  ShieldCheck, AlertCircle, ArrowLeft, ArrowRight
} from 'lucide-react';
import { mockCampaigns } from '../../services/mockData';

const DonatePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const campaign = mockCampaigns.find(c => c.id === id) || mockCampaigns[0];
  
  const [amount, setAmount] = useState<number>(25);
  const [customAmount, setCustomAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'mobile'>('card');
  const [isLoading, setIsLoading] = useState(false);

  const presets = [10, 25, 50, 100, 250, 500];

  const handleDonate = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setTimeout(() => {
      navigate('/thanks');
    }, 2000);
  };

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
                <p className="text-gray-500 font-medium">You're supporting: <span className="text-indigo-600 font-bold">{campaign.title}</span></p>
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
                      <input type="text" placeholder="John Doe" className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-indigo-500 transition-all outline-none font-medium" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-black text-gray-400 uppercase tracking-widest px-1">Phone Number (Required)</label>
                      <input type="tel" required placeholder="+1 234 567 890" className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-indigo-500 transition-all outline-none font-medium" />
                    </div>
                  </div>
                  <label className="flex items-center space-x-3 cursor-pointer group">
                    <div className="relative">
                      <input type="checkbox" className="sr-only" />
                      <div className="w-6 h-6 border-2 border-gray-200 rounded-lg group-hover:border-indigo-400 transition-all flex items-center justify-center">
                        <Check size={14} className="text-indigo-600 scale-0 group-has-[:checked]:scale-100 transition-transform" />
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
                  <div className="grid grid-cols-2 gap-4">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('card')}
                      className={`flex flex-col items-center justify-center p-6 rounded-3xl border-2 transition-all space-y-3 ${
                        paymentMethod === 'card' 
                          ? 'border-indigo-600 bg-indigo-50/50' 
                          : 'border-gray-100 bg-white hover:border-indigo-200'
                      }`}
                    >
                      <CreditCard className={paymentMethod === 'card' ? 'text-indigo-600' : 'text-gray-400'} size={32} />
                      <span className={`font-black uppercase tracking-widest text-xs ${paymentMethod === 'card' ? 'text-indigo-700' : 'text-gray-500'}`}>Credit Card</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('mobile')}
                      className={`flex flex-col items-center justify-center p-6 rounded-3xl border-2 transition-all space-y-3 ${
                        paymentMethod === 'mobile' 
                          ? 'border-indigo-600 bg-indigo-50/50' 
                          : 'border-gray-100 bg-white hover:border-indigo-200'
                      }`}
                    >
                      <Smartphone className={paymentMethod === 'mobile' ? 'text-indigo-600' : 'text-gray-400'} size={32} />
                      <span className={`font-black uppercase tracking-widest text-xs ${paymentMethod === 'mobile' ? 'text-indigo-700' : 'text-gray-500'}`}>Mobile Money</span>
                    </button>
                  </div>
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
                      <span>Donate ${amount} Now</span>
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
                <img src={campaign.imageUrl} className="h-16 w-16 rounded-2xl object-cover shadow-sm" alt="" />
                <div>
                  <p className="font-bold text-gray-900 leading-tight">{campaign.title}</p>
                  <p className="text-xs text-gray-500 font-medium mt-1">{campaign.organizer}</p>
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

            <div className="bg-indigo-900 p-8 rounded-[2.5rem] text-white space-y-4 relative overflow-hidden">
               <ShieldCheck className="text-indigo-300 h-10 w-10 relative z-10" />
               <h4 className="text-lg font-bold relative z-10">Your donation is safe.</h4>
               <p className="text-indigo-200 text-sm leading-relaxed relative z-10">
                 PIC uses military-grade encryption to process your payment. We never store your full credit card details.
               </p>
               <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-white/5 rounded-full blur-2xl"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DonatePage;
