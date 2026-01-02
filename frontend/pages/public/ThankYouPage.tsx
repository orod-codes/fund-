
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle, Heart, Share2, Download, Home, ArrowRight } from 'lucide-react';

const ThankYouPage: React.FC = () => {
  const [referenceId, setReferenceId] = useState('PIC-TX-0000-XXX');

  useEffect(() => {
    // Get reference ID from localStorage
    const lastRef = localStorage.getItem('lastDonationRef');
    if (lastRef) {
      setReferenceId(lastRef);
    }
  }, []);

  const handleDownloadReceipt = () => {
    // Generate a simple receipt text
    const receiptText = `Ayrab Fund - Donation Receipt
Reference ID: ${referenceId}
Date: ${new Date().toLocaleDateString()}
Thank you for your generous donation!`;
    
    // Create a blob and download
    const blob = new Blob([receiptText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `donation-receipt-${referenceId}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleShare = async () => {
    const shareData = {
      title: 'I just made a donation!',
      text: 'I just supported a cause on Ayrab Fund. Join me in making a difference!',
      url: window.location.origin,
    };

    try {
      if (navigator.share && navigator.canShare(shareData)) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(window.location.origin);
        alert('Link copied to clipboard!');
      }
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        try {
          await navigator.clipboard.writeText(window.location.origin);
          alert('Link copied to clipboard!');
        } catch (clipboardErr) {
          console.error('Failed to copy:', clipboardErr);
        }
      }
    }
  };

  return (
    <div className="min-h-screen bg-white flex items-center justify-center py-20 px-4 overflow-hidden relative">
      <div className="absolute top-0 left-0 w-96 h-96 bg-indigo-50 rounded-full blur-3xl -ml-48 -mt-48 opacity-60"></div>
      <div className="absolute bottom-0 right-0 w-80 h-80 bg-blue-50 rounded-full blur-3xl -mr-40 -mb-40 opacity-60"></div>

      <div className="max-w-2xl w-full text-center space-y-12 relative z-10">
        <div className="relative inline-block">
          <div className="absolute inset-0 bg-green-500 rounded-full blur-2xl opacity-20 animate-pulse"></div>
          <CheckCircle className="h-32 w-32 text-green-500 relative z-10" />
        </div>

        <div className="space-y-4">
          <h1 className="text-5xl font-black text-gray-900 tracking-tight">You're a Hero!</h1>
          <p className="text-2xl text-gray-500 font-medium leading-relaxed">
            Your donation was successful. We've sent a receipt to your device. Together, we're changing lives.
          </p>
        </div>

        <div className="bg-indigo-50/50 border border-indigo-100 p-8 rounded-[2.5rem] flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="text-left space-y-1">
            <p className="text-xs font-black text-indigo-600 uppercase tracking-widest">Transaction Ref</p>
            <p className="text-xl font-black text-gray-900">{referenceId}</p>
          </div>
          <div className="flex space-x-4">
            <button 
              onClick={handleDownloadReceipt}
              className="bg-white p-4 rounded-2xl shadow-sm text-indigo-600 hover:bg-indigo-600 hover:text-white transition-all border border-indigo-100 active:scale-95"
            >
              <Download size={20} />
            </button>
            <button 
              onClick={handleShare}
              className="bg-indigo-600 text-white px-8 py-4 rounded-2xl font-bold shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all flex items-center space-x-2 active:scale-95"
            >
              <Share2 size={18} />
              <span>Share Impact</span>
            </button>
          </div>
        </div>

        <div className="pt-10 flex flex-col sm:flex-row items-center justify-center gap-6">
          <Link to="/" className="flex items-center space-x-2 text-gray-500 font-black hover:text-indigo-600 transition-colors">
            <Home size={20} />
            <span>Go to Home</span>
          </Link>
          <div className="w-2 h-2 rounded-full bg-gray-200 hidden sm:block"></div>
          <Link to="/campaigns" className="flex items-center space-x-2 text-indigo-600 font-black group">
            <span>Discover more projects</span>
            <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <div className="pt-20">
          <div className="flex items-center justify-center space-x-2 text-gray-400">
             <Heart className="h-4 w-4 fill-current text-red-400" />
             <span className="text-xs font-bold uppercase tracking-widest">Thank you for your generosity</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ThankYouPage;
