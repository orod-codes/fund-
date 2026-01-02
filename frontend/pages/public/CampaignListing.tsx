
import React, { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, Filter, SlidersHorizontal, ArrowUpDown } from 'lucide-react';
import { campaignsAPI } from '../../services/api';
import { transformCampaign } from '../../services/dataTransformers';
import { Campaign, CampaignStatus } from '../../types';

const CampaignListing: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [category, setCategory] = useState('All');
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadCampaigns = async () => {
      try {
        setLoading(true);
        const campaignsData = await campaignsAPI.getAll({ status: 'active' });
        setCampaigns(campaignsData.map(transformCampaign));
      } catch (error) {
        console.error('Error loading campaigns:', error);
      } finally {
        setLoading(false);
      }
    };
    
    loadCampaigns();
  }, []);

  // Generate categories dynamically from campaigns
  const categories = useMemo(() => {
    const uniqueCategories = Array.from(new Set(campaigns.map(c => c.category)));
    return ['All', ...uniqueCategories.sort()];
  }, [campaigns]);

  const filteredCampaigns = useMemo(() => {
    return campaigns
      .filter(c => c.status === CampaignStatus.ACTIVE) // Only show active campaigns
      .filter(c => {
        const matchesSearch = c.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                             c.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                             c.organizer.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCategory = category === 'All' || c.category === category;
        return matchesSearch && matchesCategory;
      });
  }, [campaigns, searchTerm, category]);

  return (
    <div className="max-w-7xl mx-auto px-4 pt-32 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
        <h1 className="text-3xl font-extrabold text-black">Explore Campaigns</h1>
        
        <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
          <div className="relative flex-grow min-w-[300px]">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-black/40" />
            <input 
              type="text" 
              placeholder="Search by title or keyword..." 
              className="w-full pl-12 pr-4 py-3 bg-white border border-black/10 rounded-2xl focus:ring-2 focus:ring-[#004685] transition-all outline-none"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button className="flex items-center space-x-2 px-6 py-3 bg-white border border-black/10 rounded-2xl text-black/70 font-semibold hover:bg-black/5 transition-all">
            <Filter size={18} />
            <span>More Filters</span>
          </button>
        </div>
      </div>

      <div className="flex overflow-x-auto pb-6 mb-10 no-scrollbar space-x-2">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`whitespace-nowrap px-6 py-2 rounded-full font-bold transition-all border ${
              category === cat 
                ? 'bg-[#004685] text-white border-[#004685] shadow-md' 
                : 'bg-white text-black/70 border-black/10 hover:border-[#004685]/50'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredCampaigns.length > 0 ? (
          filteredCampaigns.map((c) => (
            <div key={c.id} className="bg-white rounded-3xl border border-black/10 overflow-hidden shadow-sm hover:shadow-xl transition-all group flex flex-col h-full">
              <div className="relative h-56">
                <img src={c.imageUrl} alt={c.title} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                <div className="absolute bottom-4 left-4 text-white font-bold text-sm tracking-wide">
                  {c.organizer}
                </div>
              </div>
              <div className="p-8 flex-grow flex flex-col">
                <div className="text-[#004685] text-xs font-black uppercase tracking-widest mb-2">{c.category}</div>
                <h3 className="text-xl font-bold text-black mb-4 leading-tight flex-grow">{c.title}</h3>
                <div className="mb-6">
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-black/60 font-medium">Progress</span>
                    <span className="text-black font-black">${c.currentAmount.toLocaleString()} / ${c.goalAmount.toLocaleString()}</span>
                  </div>
                  <div className="w-full bg-black/10 rounded-full h-3 overflow-hidden">
                    <div className="bg-[#004685] h-full rounded-full transition-all duration-1000" style={{ width: `${(c.currentAmount / c.goalAmount) * 100}%` }}></div>
                  </div>
                </div>
                <div className="flex items-center justify-between border-t border-black/10 pt-6 mt-auto">
                  <div className="flex flex-col">
                    <span className="text-black/50 text-[10px] font-bold uppercase tracking-widest">Days Left</span>
                    <span className="text-black font-bold">{c.daysLeft}</span>
                  </div>
                  <div className="flex flex-col text-right">
                    <span className="text-black/50 text-[10px] font-bold uppercase tracking-widest">Donors</span>
                    <span className="text-black font-bold">{c.donorsCount}</span>
                  </div>
                  <Link to={`/campaign/${c.id}`} className="bg-[#004685] text-white px-6 py-2 rounded-xl text-sm font-bold shadow-[#004685]/20 shadow-lg hover:bg-black transition-all active:scale-95">
                    Donate
                  </Link>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full py-20 text-center">
            <div className="bg-black/10 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
              <Search className="h-10 w-10 text-black/40" />
            </div>
            <h3 className="text-xl font-bold text-black">No campaigns found</h3>
            <p className="text-black/60 mt-2">Try adjusting your filters or search term.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default CampaignListing;
