
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Heart, Sparkles, CirclePlus, MessageSquare, HandHeart, 
  Smile, User, ArrowRight
} from 'lucide-react';
import { campaignsAPI } from '../../services/api';
import { transformCampaign } from '../../services/dataTransformers';
import { Campaign, CampaignStatus } from '../../types';

const LandingPage: React.FC = () => {
  const [featured, setFeatured] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadFeaturedCampaigns = async () => {
      try {
        setLoading(true);
        // First try to get featured campaigns
        let campaignsData = await campaignsAPI.getAll({ status: 'active', featured: true, limit: 3 });
        
        // If no featured campaigns, get any active campaigns
        if (!campaignsData || campaignsData.length === 0) {
          campaignsData = await campaignsAPI.getAll({ status: 'active', limit: 3 });
        }
        
        const transformed = campaignsData.map(transformCampaign);
        setFeatured(transformed);
      } catch (error) {
        console.error('Error loading featured campaigns:', error);
        setFeatured([]);
      } finally {
        setLoading(false);
      }
    };
    
    loadFeaturedCampaigns();
  }, []);

  return (
    <div className="bg-white min-h-screen">
      {/* Hero Section: The "Human Connection" */}
      <section className="relative pt-32 pb-24 overflow-hidden">
        {/* Organic Background Blobs */}
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-[#004685]/10 rounded-full blur-[100px] -mr-48 -mt-48 opacity-60"></div>
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-[#004685]/10 rounded-full blur-[80px] -ml-24 -mb-24 opacity-60"></div>
        
        <div className="max-w-7xl mx-auto px-6 lg:px-8 relative z-10">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="space-y-10">
              <div className="inline-flex items-center gap-2 bg-white/80 backdrop-blur px-4 py-2 rounded-full border border-[#004685]/20 shadow-sm">
                <Heart size={14} className="text-[#004685]" />
                <span className="text-[11px] font-bold text-[#004685] uppercase tracking-widest">A Community of Kindess</span>
              </div>
              
              <div className="space-y-6">
                <h1 className="text-6xl md:text-8xl serif-story font-light text-black leading-[0.95] tracking-tight italic">
                  Small acts, <br />
                  <span className="text-[#004685] not-italic font-semibold">big changes.</span>
                </h1>
                <p className="text-xl md:text-2xl text-black/70 max-w-lg leading-relaxed font-medium">
                  Whether it's for a neighbor, a friend, or a dream—start your fundraiser on the platform built for humans, by humans.
                </p>
              </div>
              
              <div className="flex flex-col sm:flex-row items-center gap-6 pt-4">
                <Link to="/campaigns" className="w-full sm:w-auto bg-[#004685] text-white px-10 py-5 organic-radius font-bold text-lg hover:scale-105 transition-all shadow-xl shadow-[#004685]/20 flex items-center justify-center gap-3 group">
                  Start your story
                  <CirclePlus size={22} className="group-hover:rotate-90 transition-transform duration-500" />
                </Link>
                <Link to="/campaigns" className="w-full sm:w-auto text-black/70 font-bold hover:text-[#004685] transition-colors flex items-center gap-2 group">
                  See how others help <ArrowRight size={18} className="group-hover:translate-x-2 transition-transform" />
                </Link>
              </div>

              <div className="flex items-center gap-4 pt-6">
                <div className="flex -space-x-3">
                  {[1,2,3,4].map(i => (
                    <div key={i} className="h-12 w-12 rounded-full border-4 border-white bg-black/10 overflow-hidden shadow-sm">
                      <img src={`https://i.pravatar.cc/100?u=${i+20}`} alt="" />
                    </div>
                  ))}
                </div>
                <div>
                   <p className="text-sm font-bold text-black leading-none">Join 12,000+ humans</p>
                   <p className="text-xs text-black/50 font-medium mt-1 uppercase tracking-widest">Spreading hope every day</p>
                </div>
              </div>
            </div>

            <div className="relative">
               <div className="grid grid-cols-2 gap-6 relative z-10">
                  <div className="space-y-6 pt-12">
                     <div className="bg-white p-3 organic-radius shadow-xl -rotate-3 hover:rotate-0 transition-transform duration-500">
                        <img 
                          src="https://images.unsplash.com/photo-1542810634-71277d95dcbb?q=80&w=2070&auto=format&fit=crop" 
                          className="w-full aspect-square object-cover organic-radius" 
                          alt="Helping" 
                        />
                     </div>
                     <div className="bg-white p-3 organic-radius shadow-xl rotate-3 hover:rotate-0 transition-transform duration-500">
                        <img 
                          src="https://images.unsplash.com/photo-1532629345422-7515f3d16bb6?q=80&w=2070&auto=format&fit=crop" 
                          className="w-full aspect-[3/4] object-cover organic-radius" 
                          alt="Helping hands" 
                        />
                     </div>
                  </div>
                  <div className="space-y-6">
                     <div className="bg-white p-3 organic-radius shadow-xl rotate-6 hover:rotate-0 transition-transform duration-500">
                        <img 
                          src="https://images.unsplash.com/photo-1593113598332-cd288d649433?q=80&w=2070&auto=format&fit=crop" 
                          className="w-full aspect-[4/5] object-cover organic-radius" 
                          alt="Smile" 
                        />
                     </div>
                     <div className="bg-[#004685] p-8 organic-radius text-white shadow-xl -rotate-2">
                        <Smile size={40} className="mb-4 text-white/80" />
                        <p className="serif-story text-2xl leading-tight">"We're in this together."</p>
                        <p className="text-[10px] font-bold uppercase tracking-[0.2em] mt-4 opacity-60">The Ayrab Philosophy</p>
                     </div>
                  </div>
               </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured stories with "Paper" feel */}
      <section className="py-24 px-6 max-w-7xl mx-auto bg-white">
        <div className="text-center mb-20 space-y-4">
           <h2 className="text-4xl md:text-5xl serif-story italic text-black leading-tight tracking-tight">Stories looking for a friend.</h2>
           <p className="text-black/70 font-medium max-w-md mx-auto">Browse through the lives being changed right now by people just like you.</p>
        </div>

        {loading ? (
          <div className="text-center py-20">
            <p className="text-black/50 font-medium">Loading stories...</p>
          </div>
        ) : featured.length === 0 ? (
          <div className="text-center py-20 space-y-4">
            <p className="text-black/70 font-medium text-lg">No campaigns available at the moment.</p>
            <p className="text-black/50 text-sm">Check back soon for new stories!</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-3 gap-12">
            {featured.map((c) => (
            <div key={c.id} className="group flex flex-col h-full">
              <Link to={`/campaign/${c.id}`} className="block relative h-80 organic-radius overflow-hidden shadow-lg group-hover:shadow-2xl transition-all duration-500">
                <img src={c.imageUrl} className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" alt="" />
                <div className="absolute inset-0 bg-black/5"></div>
                <div className="absolute top-4 right-4">
                  <span className="bg-white/90 backdrop-blur px-4 py-2 rounded-full text-[10px] font-bold uppercase tracking-widest text-black">
                    {c.category}
                  </span>
                </div>
              </Link>

              <div className="pt-8 px-2 space-y-6 flex-grow flex flex-col">
                <div className="space-y-3">
                  <h3 className="text-2xl serif-story text-black group-hover:text-[#004685] transition-colors">{c.title}</h3>
                  <div className="flex items-center gap-2 text-black/50">
                    <User size={14} />
                    <span className="text-xs font-bold uppercase tracking-widest">By {c.organizer}</span>
                  </div>
                </div>

                <div className="mt-auto space-y-5">
                   <div className="space-y-2">
                      <div className="flex justify-between items-end">
                         <p className="text-black font-bold tracking-tight">${c.currentAmount.toLocaleString()} <span className="text-black/50 font-medium">raised</span></p>
                         <p className="text-[#004685] font-black text-xs">{Math.round((c.currentAmount / c.goalAmount) * 100)}%</p>
                      </div>
                      <div className="h-2 w-full bg-black/10 organic-radius overflow-hidden p-0.5">
                         <div className="h-full bg-[#004685] organic-radius transition-all duration-1000" style={{ width: `${(c.currentAmount / c.goalAmount) * 100}%` }}></div>
                      </div>
                   </div>
                   <Link to={`/campaign/${c.id}`} className="w-full py-4 organic-radius bg-[#004685]/5 border border-[#004685]/10 text-[#004685] font-bold text-sm uppercase tracking-widest text-center hover:bg-[#004685] hover:text-white transition-all block">
                     Lend a hand
                   </Link>
                </div>
              </div>
            </div>
          ))}
          </div>
        )}
      </section>

      {/* Quote Section */}
      <section className="py-32 bg-[#004685] text-white overflow-hidden relative">
         <div className="absolute top-0 left-0 w-full h-full opacity-5 pointer-events-none" style={{ backgroundImage: 'radial-gradient(white 1px, transparent 1px)', backgroundSize: '30px 30px' }}></div>
         <div className="max-w-4xl mx-auto px-6 text-center space-y-10 relative z-10">
            <HandHeart size={60} className="mx-auto text-white/80" />
            <h2 className="text-4xl md:text-6xl serif-story italic leading-tight">
              "We don't just move money. <br /> We move mountains, one heart at a time."
            </h2>
            <div className="flex flex-col items-center">
               <p className="text-lg font-bold uppercase tracking-[0.3em] text-white/80">The Human Promise</p>
               <div className="w-12 h-1 bg-white/20 mt-4 rounded-full"></div>
            </div>
         </div>
      </section>
    </div>
  );
};

export default LandingPage;
