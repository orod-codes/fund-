import React, { useState, useEffect } from 'react';
import { Search, Filter, Plus, Edit, Trash2, Eye, Power, PowerOff, X, Upload, Image as ImageIcon } from 'lucide-react';
import { Campaign, CampaignStatus } from '../../types';
import { mockCampaigns } from '../../services/mockData';

const CampaignManagement: React.FC = () => {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [showModal, setShowModal] = useState(false);
  const [viewModal, setViewModal] = useState(false);
  const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(null);
  const [imageUploadType, setImageUploadType] = useState<'url' | 'file'>('url');
  const [formData, setFormData] = useState({
    title: '',
    category: '',
    description: '',
    goalAmount: '',
    organizer: '',
    imageUrl: '',
    daysLeft: '',
    status: CampaignStatus.ACTIVE,
  });

  useEffect(() => {
    // Load campaigns from localStorage or use mock data
    const savedCampaigns = localStorage.getItem('campaigns');
    if (savedCampaigns) {
      try {
        setCampaigns(JSON.parse(savedCampaigns));
      } catch (e) {
        setCampaigns(mockCampaigns);
      }
    } else {
      setCampaigns(mockCampaigns);
      localStorage.setItem('campaigns', JSON.stringify(mockCampaigns));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('campaigns', JSON.stringify(campaigns));
  }, [campaigns]);

  // Get unique categories
  const categories = ['All', ...Array.from(new Set(campaigns.map(c => c.category)))];

  // Filter campaigns
  const filteredCampaigns = campaigns.filter(campaign => {
    const matchesSearch = campaign.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         campaign.organizer.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'All' || campaign.status === statusFilter;
    const matchesCategory = categoryFilter === 'All' || campaign.category === categoryFilter;
    return matchesSearch && matchesStatus && matchesCategory;
  });

  const handleCreate = () => {
    setSelectedCampaign(null);
    setFormData({
      title: '',
      category: '',
      description: '',
      goalAmount: '',
      organizer: '',
      imageUrl: '',
      daysLeft: '',
      status: CampaignStatus.ACTIVE,
    });
    setImageUploadType('url');
    setShowModal(true);
  };

  const handleEdit = (campaign: Campaign) => {
    setSelectedCampaign(campaign);
    setFormData({
      title: campaign.title,
      category: campaign.category,
      description: campaign.description,
      goalAmount: campaign.goalAmount.toString(),
      organizer: campaign.organizer,
      imageUrl: campaign.imageUrl,
      daysLeft: campaign.daysLeft.toString(),
      status: campaign.status,
    });
    setImageUploadType(campaign.imageUrl.startsWith('data:') ? 'file' : 'url');
    setShowModal(true);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this campaign?')) {
      setCampaigns(campaigns.filter(c => c.id !== id));
    }
  };

  const handleView = (campaign: Campaign) => {
    setSelectedCampaign(campaign);
    setViewModal(true);
  };

  const handleToggleStatus = (id: string) => {
    setCampaigns(campaigns.map(c => {
      if (c.id === id) {
        const newStatus = c.status === CampaignStatus.ACTIVE ? CampaignStatus.PAUSED : CampaignStatus.ACTIVE;
        return { ...c, status: newStatus };
      }
      return c;
    }));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, imageUrl: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedCampaign) {
      // Update existing campaign
      setCampaigns(campaigns.map(c => 
        c.id === selectedCampaign.id 
          ? {
              ...c,
              title: formData.title,
              category: formData.category,
              description: formData.description,
              goalAmount: parseFloat(formData.goalAmount),
              organizer: formData.organizer,
              imageUrl: formData.imageUrl,
              daysLeft: parseInt(formData.daysLeft),
              status: formData.status,
            }
          : c
      ));
    } else {
      // Create new campaign
      const newCampaign: Campaign = {
        id: Date.now().toString(),
        title: formData.title,
        category: formData.category,
        description: formData.description,
        goalAmount: parseFloat(formData.goalAmount),
        currentAmount: 0,
        donorsCount: 0,
        daysLeft: parseInt(formData.daysLeft),
        imageUrl: formData.imageUrl,
        status: formData.status,
        organizer: formData.organizer,
      };
      setCampaigns([...campaigns, newCampaign]);
    }
    setShowModal(false);
    setSelectedCampaign(null);
  };

  const progressPercentage = (campaign: Campaign) => {
    return Math.min((campaign.currentAmount / campaign.goalAmount) * 100, 100);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-4xl font-bold text-black mb-2">Campaign Management</h1>
          <p className="text-black/50 text-lg">Create, manage, and monitor all fundraising campaigns</p>
        </div>
        <button
          onClick={handleCreate}
          className="bg-[#004685] text-white px-6 py-3 rounded-xl hover:bg-[#003366] transition-all shadow-lg shadow-blue-200/50 flex items-center gap-2 font-medium"
        >
          <Plus className="h-5 w-5" />
          Create Campaign
        </button>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-2xl shadow-sm border border-black/5 p-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-black/40" />
            <input
              type="text"
              placeholder="Search campaigns..."
              className="w-full pl-12 pr-4 py-3 bg-white border border-black/10 rounded-xl focus:ring-2 focus:ring-[#004685] transition-all outline-none"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <select
            className="w-full px-4 py-3 bg-white border border-black/10 rounded-xl focus:ring-2 focus:ring-[#004685] transition-all outline-none"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Statuses</option>
            <option value={CampaignStatus.ACTIVE}>Active</option>
            <option value={CampaignStatus.PAUSED}>Paused</option>
            <option value={CampaignStatus.COMPLETED}>Completed</option>
            <option value={CampaignStatus.DRAFT}>Draft</option>
            <option value={CampaignStatus.PENDING}>Pending Approval</option>
          </select>
          <select
            className="w-full px-4 py-3 bg-white border border-black/10 rounded-xl focus:ring-2 focus:ring-[#004685] transition-all outline-none"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
          <button className="flex items-center justify-center space-x-2 px-6 py-3 bg-white border border-black/10 rounded-xl text-black/70 font-semibold hover:bg-black/5 transition-all">
            <Filter size={18} />
            <span>More Filters</span>
          </button>
        </div>
      </div>

      {/* Campaigns Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-black/5 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gradient-to-r from-blue-50/50 to-white border-b border-black/5">
                <th className="px-6 py-4 text-left text-xs font-semibold text-black/60 uppercase tracking-wider">Campaign</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-black/60 uppercase tracking-wider">Category</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-black/60 uppercase tracking-wider">Organizer</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-black/60 uppercase tracking-wider">Progress</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-black/60 uppercase tracking-wider">Donors</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-black/60 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-black/60 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5">
              {filteredCampaigns.length > 0 ? (
                filteredCampaigns.map((campaign) => (
                  <tr key={campaign.id} className="hover:bg-black/5 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-4">
                        <img 
                          src={campaign.imageUrl} 
                          alt={campaign.title}
                          className="w-16 h-16 rounded-xl object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = 'https://via.placeholder.com/150';
                          }}
                        />
                        <div>
                          <div className="font-semibold text-black">{campaign.title}</div>
                          <div className="text-sm text-black/50">{campaign.daysLeft} days left</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-black/70">{campaign.category}</td>
                    <td className="px-6 py-4 text-black/70">{campaign.organizer}</td>
                    <td className="px-6 py-4">
                      <div className="w-32">
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-black/70">${campaign.currentAmount.toLocaleString()}</span>
                          <span className="text-black/50">${campaign.goalAmount.toLocaleString()}</span>
                        </div>
                        <div className="w-full bg-black/5 rounded-full h-2">
                          <div 
                            className="bg-[#004685] h-2 rounded-full transition-all"
                            style={{ width: `${progressPercentage(campaign)}%` }}
                          />
                        </div>
                        <div className="text-xs text-black/50 mt-1">{Math.round(progressPercentage(campaign))}%</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-black/70">{campaign.donorsCount}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex px-3 py-1 rounded-full text-xs font-bold ${
                        campaign.status === CampaignStatus.ACTIVE ? 'bg-green-100 text-green-700' :
                        campaign.status === CampaignStatus.PAUSED ? 'bg-yellow-100 text-yellow-700' :
                        campaign.status === CampaignStatus.COMPLETED ? 'bg-blue-100 text-blue-700' :
                        campaign.status === CampaignStatus.DRAFT ? 'bg-gray-100 text-gray-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {campaign.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleView(campaign)}
                          className="p-2 text-[#004685] hover:bg-blue-50 rounded-lg transition-colors"
                          title="View"
                        >
                          <Eye size={18} />
                        </button>
                        <button
                          onClick={() => handleEdit(campaign)}
                          className="p-2 text-black/70 hover:bg-black/5 rounded-lg transition-colors"
                          title="Edit"
                        >
                          <Edit size={18} />
                        </button>
                        <button
                          onClick={() => handleToggleStatus(campaign.id)}
                          className={`p-2 rounded-lg transition-colors ${
                            campaign.status === CampaignStatus.ACTIVE 
                              ? 'text-yellow-600 hover:bg-yellow-50' 
                              : 'text-green-600 hover:bg-green-50'
                          }`}
                          title={campaign.status === CampaignStatus.ACTIVE ? 'Pause' : 'Activate'}
                        >
                          {campaign.status === CampaignStatus.ACTIVE ? <PowerOff size={18} /> : <Power size={18} />}
                        </button>
                        <button
                          onClick={() => handleDelete(campaign.id)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Delete"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-black/50">
                    No campaigns found matching your filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-black/10">
              <div className="flex justify-between items-start">
                <h2 className="text-2xl font-bold text-black">
                  {selectedCampaign ? 'Edit Campaign' : 'Create New Campaign'}
                </h2>
                <button
                  onClick={() => setShowModal(false)}
                  className="text-black/40 hover:text-black transition-colors"
                >
                  <X size={24} />
                </button>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-black/60 mb-2">Campaign Title</label>
                  <input
                    type="text"
                    required
                    className="w-full px-4 py-3 bg-white border border-black/10 rounded-xl focus:ring-2 focus:ring-[#004685] transition-all outline-none"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-black/60 mb-2">Category</label>
                  <input
                    type="text"
                    required
                    className="w-full px-4 py-3 bg-white border border-black/10 rounded-xl focus:ring-2 focus:ring-[#004685] transition-all outline-none"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-black/60 mb-2">Organizer</label>
                  <input
                    type="text"
                    required
                    className="w-full px-4 py-3 bg-white border border-black/10 rounded-xl focus:ring-2 focus:ring-[#004685] transition-all outline-none"
                    value={formData.organizer}
                    onChange={(e) => setFormData({ ...formData, organizer: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-black/60 mb-2">Goal Amount ($)</label>
                  <input
                    type="number"
                    required
                    min="0"
                    className="w-full px-4 py-3 bg-white border border-black/10 rounded-xl focus:ring-2 focus:ring-[#004685] transition-all outline-none"
                    value={formData.goalAmount}
                    onChange={(e) => setFormData({ ...formData, goalAmount: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-black/60 mb-2">Days Left</label>
                  <input
                    type="number"
                    required
                    min="1"
                    className="w-full px-4 py-3 bg-white border border-black/10 rounded-xl focus:ring-2 focus:ring-[#004685] transition-all outline-none"
                    value={formData.daysLeft}
                    onChange={(e) => setFormData({ ...formData, daysLeft: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-black/60 mb-2">Status</label>
                  <select
                    className="w-full px-4 py-3 bg-white border border-black/10 rounded-xl focus:ring-2 focus:ring-[#004685] transition-all outline-none"
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as CampaignStatus })}
                  >
                    <option value={CampaignStatus.DRAFT}>Draft</option>
                    <option value={CampaignStatus.PENDING}>Pending Approval</option>
                    <option value={CampaignStatus.ACTIVE}>Active</option>
                    <option value={CampaignStatus.PAUSED}>Paused</option>
                    <option value={CampaignStatus.COMPLETED}>Completed</option>
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-black/60 mb-2">Description</label>
                  <textarea
                    required
                    rows={4}
                    className="w-full px-4 py-3 bg-white border border-black/10 rounded-xl focus:ring-2 focus:ring-[#004685] transition-all outline-none resize-none"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-black/60 mb-2">Image</label>
                  <div className="space-y-4">
                    <div className="flex space-x-4">
                      <button
                        type="button"
                        onClick={() => setImageUploadType('url')}
                        className={`px-4 py-2 rounded-xl font-medium transition-all ${
                          imageUploadType === 'url' 
                            ? 'bg-[#004685] text-white' 
                            : 'bg-white border border-black/10 text-black/70 hover:bg-black/5'
                        }`}
                      >
                        Image URL
                      </button>
                      <button
                        type="button"
                        onClick={() => setImageUploadType('file')}
                        className={`px-4 py-2 rounded-xl font-medium transition-all ${
                          imageUploadType === 'file' 
                            ? 'bg-[#004685] text-white' 
                            : 'bg-white border border-black/10 text-black/70 hover:bg-black/5'
                        }`}
                      >
                        Upload File
                      </button>
                    </div>

                    {imageUploadType === 'url' ? (
                      <input
                        type="url"
                        className="w-full px-4 py-3 bg-white border border-black/10 rounded-xl focus:ring-2 focus:ring-[#004685] transition-all outline-none"
                        value={formData.imageUrl}
                        onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                        placeholder="https://example.com/image.jpg"
                      />
                    ) : (
                      <div>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageUpload}
                          className="w-full px-4 py-3 bg-white border border-black/10 rounded-xl focus:ring-2 focus:ring-[#004685] transition-all outline-none"
                        />
                      </div>
                    )}

                    {formData.imageUrl && (
                      <img 
                        src={formData.imageUrl} 
                        alt="Preview"
                        className="w-full h-48 object-cover rounded-xl border border-black/10"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = 'none';
                        }}
                      />
                    )}
                  </div>
                </div>
              </div>

              <div className="flex justify-end space-x-4 pt-4 border-t border-black/10">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-6 py-3 bg-white border border-black/10 text-black rounded-xl hover:bg-black/5 transition-all font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-3 bg-[#004685] text-white rounded-xl hover:bg-[#003366] transition-all font-medium"
                >
                  {selectedCampaign ? 'Update Campaign' : 'Create Campaign'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Modal */}
      {viewModal && selectedCampaign && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-black/10">
              <div className="flex justify-between items-start">
                <h2 className="text-2xl font-bold text-black">{selectedCampaign.title}</h2>
                <button
                  onClick={() => setViewModal(false)}
                  className="text-black/40 hover:text-black transition-colors"
                >
                  <X size={24} />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-6">
              <img 
                src={selectedCampaign.imageUrl} 
                alt={selectedCampaign.title}
                className="w-full h-64 object-cover rounded-xl"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = 'https://via.placeholder.com/800x400';
                }}
              />

              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="text-sm font-semibold text-black/60 uppercase tracking-wider block mb-2">Category</label>
                  <p className="text-black">{selectedCampaign.category}</p>
                </div>
                <div>
                  <label className="text-sm font-semibold text-black/60 uppercase tracking-wider block mb-2">Organizer</label>
                  <p className="text-black">{selectedCampaign.organizer}</p>
                </div>
                <div>
                  <label className="text-sm font-semibold text-black/60 uppercase tracking-wider block mb-2">Goal Amount</label>
                  <p className="text-black text-xl font-bold">${selectedCampaign.goalAmount.toLocaleString()}</p>
                </div>
                <div>
                  <label className="text-sm font-semibold text-black/60 uppercase tracking-wider block mb-2">Current Amount</label>
                  <p className="text-black text-xl font-bold text-[#004685]">${selectedCampaign.currentAmount.toLocaleString()}</p>
                </div>
                <div>
                  <label className="text-sm font-semibold text-black/60 uppercase tracking-wider block mb-2">Donors</label>
                  <p className="text-black">{selectedCampaign.donorsCount}</p>
                </div>
                <div>
                  <label className="text-sm font-semibold text-black/60 uppercase tracking-wider block mb-2">Days Left</label>
                  <p className="text-black">{selectedCampaign.daysLeft}</p>
                </div>
                <div>
                  <label className="text-sm font-semibold text-black/60 uppercase tracking-wider block mb-2">Status</label>
                  <span className={`inline-flex px-3 py-1 rounded-full text-xs font-bold ${
                    selectedCampaign.status === CampaignStatus.ACTIVE ? 'bg-green-100 text-green-700' :
                    selectedCampaign.status === CampaignStatus.PAUSED ? 'bg-yellow-100 text-yellow-700' :
                    selectedCampaign.status === CampaignStatus.COMPLETED ? 'bg-blue-100 text-blue-700' :
                    selectedCampaign.status === CampaignStatus.DRAFT ? 'bg-gray-100 text-gray-700' :
                    'bg-red-100 text-red-700'
                  }`}>
                    {selectedCampaign.status}
                  </span>
                </div>
                <div className="col-span-2">
                  <label className="text-sm font-semibold text-black/60 uppercase tracking-wider block mb-2">Progress</label>
                  <div className="w-full bg-black/5 rounded-full h-4">
                    <div 
                      className="bg-[#004685] h-4 rounded-full transition-all"
                      style={{ width: `${progressPercentage(selectedCampaign)}%` }}
                    />
                  </div>
                  <div className="text-sm text-black/50 mt-2">{Math.round(progressPercentage(selectedCampaign))}% complete</div>
                </div>
                <div className="col-span-2">
                  <label className="text-sm font-semibold text-black/60 uppercase tracking-wider block mb-2">Description</label>
                  <p className="text-black leading-relaxed">{selectedCampaign.description}</p>
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-black/10 flex justify-end">
              <button
                onClick={() => setViewModal(false)}
                className="px-6 py-3 bg-black text-white rounded-xl hover:bg-black/80 transition-colors font-medium"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CampaignManagement;
