
import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  Heart, Share2, ShieldCheck, Users, 
  CheckCircle2, MessageCircle, ArrowLeft,
  CirclePlus, Info, MapPin
} from 'lucide-react';
import { mockCampaigns } from '../../services/mockData';

const CampaignDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const campaign = mockCampaigns.find(c => c.id === id) || mockCampaigns[0];

  return (
    <div className="bg-white min-h-screen font-sans">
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
              <img src={`https://i.pravatar.cc/100?u=${campaign.organizer}`} className="h-14 w-14 rounded-full border-2 border-[#004685]/10" alt="" />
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
                   <button className="flex items-center justify-center gap-3 w-full bg-white border border-slate-200 text-slate-600 py-5 rounded-2xl font-black text-[11px] uppercase tracking-widest hover:border-[#004685] hover:text-[#004685] transition-all">
                      <Share2 size={20} />
                      Share This Story
                   </button>
                </div>

                <div className="grid grid-cols-2 gap-4">
                   <div className="bg-slate-50 p-4 rounded-2xl text-center">
                      <Heart size={20} className="mx-auto text-rose-500 mb-2" />
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Top Gift</p>
                      <p className="text-lg font-black text-slate-900">$500</p>
                   </div>
                   <div className="bg-slate-50 p-4 rounded-2xl text-center">
                      <Users size={20} className="mx-auto text-blue-500 mb-2" />
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Followers</p>
                      <p className="text-lg font-black text-slate-900">1.2k</p>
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
