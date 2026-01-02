
import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { 
  Heart, Share2, ShieldCheck, Users, 
  CheckCircle2, MessageCircle, ArrowLeft,
  CirclePlus, Info, MapPin
} from 'lucide-react';
import { campaignsAPI, donationsAPI } from '../../services/api';
import { transformCampaign, transformDonation } from '../../services/dataTransformers';
import { Campaign, Donation } from '../../types';

const CampaignDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [topGift, setTopGift] = useState<number>(0);
  const [followers, setFollowers] = useState<number>(0);
  const [showToast, setShowToast] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadCampaign = async () => {
      if (!id) return;
      
      try {
        setLoading(true);
        const campaignData = await campaignsAPI.getById(id);
        setCampaign(transformCampaign(campaignData));

        // Load donations for this campaign
        const donationsData = await donationsAPI.getAll({ campaign: id });
        const donations = donationsData.map(transformDonation);
        const successfulDonations = donations.filter(d => d.status === 'Success');
        
        // Calculate top gift
        if (successfulDonations.length > 0) {
          const maxDonation = Math.max(...successfulDonations.map(d => d.amount));
          setTopGift(maxDonation);
        }
        
        // Calculate followers (unique donors)
        const uniqueDonors = new Set(successfulDonations.map(d => d.email || d.donorName));
        setFollowers(uniqueDonors.size);
      } catch (error) {
        console.error('Error loading campaign:', error);
      } finally {
        setLoading(false);
      }
    };
    
    loadCampaign();
  }, [id]);

  const handleShare = async () => {
    const shareData = {
      title: campaign?.title || 'Campaign',
      text: campaign?.description || '',
      url: window.location.href,
    };

    try {
      if (navigator.share && navigator.canShare(shareData)) {
        await navigator.share(shareData);
      } else {
        // Fallback: copy to clipboard
        await navigator.clipboard.writeText(window.location.href);
        setShowToast(true);
        setTimeout(() => setShowToast(false), 3000);
      }
    } catch (err) {
      // User cancelled or error occurred
      if ((err as Error).name !== 'AbortError') {
        // Fallback: copy to clipboard
        try {
          await navigator.clipboard.writeText(window.location.href);
          setShowToast(true);
          setTimeout(() => setShowToast(false), 3000);
        } catch (clipboardErr) {
          console.error('Failed to copy:', clipboardErr);
        }
      }
    }
  };

  if (!campaign) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Campaign not found</h1>
          <Link to="/campaigns" className="text-[#004685] hover:underline">Back to Campaigns</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white min-h-screen font-sans relative">
      {/* Toast Notification */}
      {showToast && (
        <div className="fixed top-24 right-6 z-50 transition-opacity duration-300">
          <div className="bg-[#004685] text-white px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-3 min-w-[280px]">
            <CheckCircle2 size={20} className="flex-shrink-0" />
            <span className="font-bold text-sm">Link copied to clipboard!</span>
          </div>
        </div>
      )}
      
      <div className="max-w-7xl mx-auto px-6 pt-32 pb-20">
        <Link to="/campaigns" className="inline-flex items-center gap-2 text-slate-400 hover:text-slate-900 font-black text-[10px] uppercase tracking-widest mb-10 transition-colors">
          <ArrowLeft size={16} /> Back to Search
        </Link>

        <h1 className="text-4xl md:text-6xl font-black text-slate-900 mb-10 tracking-tight leading-[1.1]">
          {campaign.title}
        </h1>

        <div className="grid lg:grid-cols-3 gap-16">
          <div className="lg:col-span-2 space-y-12">
            <div className="relative rounded-[2.5rem] overflow-hidden shadow-2xl border border-slate-100">
               <img src={campaign.imageUrl} className="w-full aspect-[16/9] object-cover" alt="" />
               <div className="absolute top-6 left-6">
                  <span className="bg-white/90 backdrop-blur px-4 py-2 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] text-[#004685] shadow-lg">
                    {campaign.category}
                  </span>
               </div>
            </div>

            <div className="flex items-center gap-6 p-6 border-b border-slate-100">
              <div className="h-14 w-14 rounded-full border-2 border-[#004685]/10 bg-gradient-to-br from-[#004685]/20 to-[#004685]/5 flex items-center justify-center">
                <span className="text-2xl font-black text-[#004685]">
                  {campaign.organizer.charAt(0).toUpperCase()}
                </span>
              </div>
              <div>
                 <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Fundraiser Organized By</p>
                 <div className="flex items-center gap-2">
                    <span className="text-lg font-black text-slate-900">{campaign.organizer}</span>
                    <CheckCircle2 size={18} className="text-blue-500" />
                 </div>
              </div>
            </div>

            <div className="prose prose-lg max-w-none">
               <p className="text-xl text-slate-600 font-semibold leading-relaxed whitespace-pre-wrap">
                 {campaign.description}
               </p>
               <div className="p-8 bg-slate-50 rounded-[2rem] border border-slate-100 mt-10 space-y-6">
                  <h4 className="text-lg font-black text-slate-900 uppercase tracking-tight">Community Updates</h4>
                  <div className="space-y-6">
                     <div className="flex gap-6">
                        <div className="w-[1px] bg-slate-200 relative">
                           <div className="absolute top-0 -left-1 w-2.5 h-2.5 bg-[#004685] rounded-full"></div>
                        </div>
                        <div>
                           <p className="text-[10px] font-black text-[#004685] uppercase tracking-widest mb-1">2 Days Ago</p>
                           <p className="text-sm font-bold text-slate-900">Reached 50% of our goal! Thank you to everyone helping share the story.</p>
                        </div>
                     </div>
                  </div>
               </div>
            </div>
          </div>

          <div className="lg:col-span-1">
             <div className="sticky top-32 bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-2xl shadow-blue-900/5 space-y-8">
                <div className="space-y-4">
                   <div className="flex justify-between items-end">
                      <span className="text-4xl font-black text-slate-900 tracking-tighter">${campaign.currentAmount.toLocaleString()}</span>
                      <span className="text-slate-400 font-black uppercase text-[10px] mb-1 tracking-widest">of ${campaign.goalAmount.toLocaleString()} goal</span>
                   </div>
                   <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-[#004685] transition-all duration-1000" 
                        style={{ width: `${(campaign.currentAmount / campaign.goalAmount) * 100}%` }}
                      ></div>
                   </div>
                   <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{campaign.donorsCount} people have already helped</p>
                </div>

                <div className="space-y-4 pt-4">
                   <Link to={`/donate/${campaign.id}`} className="block w-full bg-[#004685] text-white py-5 rounded-2xl text-center font-black text-lg uppercase tracking-widest shadow-xl shadow-blue-100 hover:bg-[#003366] transition-all active:scale-95">
                     Give Help Now
                   </Link>
                   <button 
                      onClick={handleShare}
                      className="flex items-center justify-center gap-3 w-full bg-white border border-slate-200 text-slate-600 py-5 rounded-2xl font-black text-[11px] uppercase tracking-widest hover:border-[#004685] hover:text-[#004685] transition-all active:scale-95"
                    >
                      <Share2 size={20} />
                      Share This Story
                   </button>
                </div>

                <div className="grid grid-cols-2 gap-4">
                   <div className="bg-slate-50 p-4 rounded-2xl text-center">
                      <Heart size={20} className="mx-auto text-rose-500 mb-2" />
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Top Gift</p>
                      <p className="text-lg font-black text-slate-900">
                        {topGift > 0 ? `$${topGift.toLocaleString()}` : '$0'}
                      </p>
                   </div>
                   <div className="bg-slate-50 p-4 rounded-2xl text-center">
                      <Users size={20} className="mx-auto text-blue-500 mb-2" />
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Followers</p>
                      <p className="text-lg font-black text-slate-900">
                        {followers > 0 
                          ? followers >= 1000 
                            ? `${(followers / 1000).toFixed(1)}k` 
                            : followers.toString()
                          : '0'}
                      </p>
                   </div>
                </div>

                <div className="pt-8 border-t border-slate-50 flex items-center gap-4">
                   <ShieldCheck size={32} className="text-emerald-500" />
                   <div>
                      <p className="text-[10px] font-black text-slate-900 uppercase tracking-widest">Ayrab Fund Protect</p>
                      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Your donation is 100% secure</p>
                   </div>
                </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CampaignDetail;
