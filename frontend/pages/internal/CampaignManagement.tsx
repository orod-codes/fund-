import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Search, Filter, Plus, Edit, Trash2, Eye, Power, PowerOff, X, Upload, Image as ImageIcon, CheckCircle, AlertCircle } from 'lucide-react';
import { Campaign, CampaignStatus } from '../../types';
import { campaignsAPI, categoriesAPI } from '../../services/api';
import { transformCampaign, transformCategory, transformCampaignToBackend } from '../../services/dataTransformers';

const CampaignManagement: React.FC = () => {
  const location = useLocation();
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [showModal, setShowModal] = useState(false);
  const [viewModal, setViewModal] = useState(false);
  const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(null);
  const [imageUploadType, setImageUploadType] = useState<'url' | 'file'>('url');
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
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
    const loadCampaigns = async () => {
      try {
        setLoading(true);
        setError(null); // Clear any previous errors
        const campaignsData = await campaignsAPI.getAll();
        
        console.log('Raw campaigns data:', campaignsData); // Debug log
        
        // Handle both array and wrapped response formats
        let campaignsArray = [];
        if (Array.isArray(campaignsData)) {
          campaignsArray = campaignsData;
        } else if (campaignsData && campaignsData.data && Array.isArray(campaignsData.data)) {
          campaignsArray = campaignsData.data;
        } else if (campaignsData && campaignsData.data) {
          // If data exists but is not an array, try to extract it
          campaignsArray = Array.isArray(campaignsData.data) ? campaignsData.data : [];
        }
        
        console.log('Extracted campaigns array:', campaignsArray); // Debug log
        
        if (campaignsArray.length === 0) {
          console.log('No campaigns found in response');
        }
        
        // Filter out any null/undefined campaigns and transform
        const transformed = campaignsArray
          .filter(campaign => campaign !== null && campaign !== undefined)
          .map(transformCampaign)
          .filter(campaign => campaign.id !== ''); // Filter out invalid campaigns
        
        console.log('Transformed campaigns:', transformed); // Debug log
        setCampaigns(transformed);
      } catch (error: any) {
        console.error('Error loading campaigns:', error);
        const errorMessage = error.message || 'Failed to load campaigns';
        
        // Provide more specific error messages
        if (errorMessage.includes('Cannot connect to server') || errorMessage.includes('Failed to fetch')) {
          setError('Cannot connect to backend server. Please make sure the backend is running on http://localhost:5000');
        } else if (errorMessage.includes('401') || errorMessage.includes('Unauthorized')) {
          setError('Authentication failed. Please log out and log back in.');
        } else if (errorMessage.includes('403') || errorMessage.includes('Forbidden')) {
          setError('You do not have permission to view campaigns.');
        } else {
          setError(`Failed to load campaigns: ${errorMessage}. Please try refreshing the page.`);
        }
      } finally {
        setLoading(false);
      }
    };
    
    loadCampaigns();
  }, [location.pathname]); // Reload when route changes (when coming back to this page)

  // Get unique categories from campaigns
  const campaignCategories = ['All', ...Array.from(new Set(campaigns.map(c => c.category)))];
  
  // Load categories from API
  const [availableCategories, setAvailableCategories] = useState<any[]>([]);
  
  useEffect(() => {
    const loadCategories = async () => {
      try {
        const categoriesData = await categoriesAPI.getAll(true);
        setAvailableCategories(categoriesData.map(transformCategory));
      } catch (error) {
        console.error('Error loading categories:', error);
      }
    };
    
    loadCategories();
  }, [location.pathname]); // Reload when route changes (when coming back to this page)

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

  const handleEdit = async (campaign: Campaign) => {
    setSelectedCampaign(campaign);
    
    // Find category ID from campaign category name
    const category = availableCategories.find(c => c.name === campaign.category);
    
    setFormData({
      title: campaign.title,
      category: category?.id || campaign.category, // Use ID if available, fallback to name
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

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this campaign?')) {
      try {
        await campaignsAPI.delete(id);
        setCampaigns(campaigns.filter(c => c.id !== id));
      } catch (error) {
        console.error('Error deleting campaign:', error);
        alert('Failed to delete campaign. Please try again.');
      }
    }
  };

  const handleView = (campaign: Campaign) => {
    setSelectedCampaign(campaign);
    setViewModal(true);
  };

  const handleToggleStatus = async (id: string) => {
    const campaign = campaigns.find(c => c.id === id);
    if (!campaign) return;
    
    const newStatus = campaign.status === CampaignStatus.ACTIVE ? CampaignStatus.PAUSED : CampaignStatus.ACTIVE;
    const backendStatus = newStatus === CampaignStatus.ACTIVE ? 'active' : 'paused';
    
    try {
      await campaignsAPI.update(id, { status: backendStatus });
      setCampaigns(campaigns.map(c => 
        c.id === id ? { ...c, status: newStatus } : c
      ));
    } catch (error) {
      console.error('Error updating campaign status:', error);
      alert('Failed to update campaign status. Please try again.');
    }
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      // Get category ID - formData.category should be the ID
      let categoryId = formData.category;
      
      // Validate category ID exists
      if (!categoryId || categoryId === '' || categoryId === 'undefined') {
        alert('Please select a category');
        return;
      }
      
      // If it's not a valid MongoDB ObjectId format, try to find the category by name or ID
      if (!categoryId.match(/^[0-9a-fA-F]{24}$/)) {
        const category = availableCategories.find(c => 
          c.name === categoryId || 
          c.id === categoryId ||
          String(c.id) === String(categoryId)
        );
        if (category && category.id) {
          categoryId = String(category.id);
        } else {
          alert('Invalid category selected. Please select a valid category from the dropdown.');
          return;
        }
      }
      
      // Final validation - ensure we have a valid ObjectId
      if (!categoryId || categoryId === 'undefined' || categoryId === '' || !categoryId.match(/^[0-9a-fA-F]{24}$/)) {
        alert('Please select a valid category. If no categories are available, please create one first.');
        return;
      }

      const campaignData = transformCampaignToBackend({
        title: formData.title,
        category: formData.category,
        description: formData.description,
        goalAmount: parseFloat(formData.goalAmount),
        imageUrl: formData.imageUrl,
        daysLeft: parseInt(formData.daysLeft) || 30,
        status: formData.status,
      }, categoryId);

      if (selectedCampaign) {
        // Update existing campaign
        const updated = await campaignsAPI.update(selectedCampaign.id, campaignData);
        // Handle response format: { success: true, data: campaign } or just campaign
        const campaignObj = updated.data || updated;
        setCampaigns(campaigns.map(c => 
          c.id === selectedCampaign.id ? transformCampaign(campaignObj) : c
        ));
      } else {
        // Create new campaign
        const created = await campaignsAPI.create(campaignData);
        // Handle response format: { success: true, data: campaign } or just campaign
        const campaignObj = created.data || created;
        setCampaigns([...campaigns, transformCampaign(campaignObj)]);
      }
      
      // Reload campaigns from database to ensure we have the latest data
      try {
        const campaignsData = await campaignsAPI.getAll();
        setCampaigns(campaignsData.map(transformCampaign));
      } catch (reloadError) {
        console.error('Error reloading campaigns:', reloadError);
      }
      
      setSuccessMessage(selectedCampaign ? 'Campaign updated successfully!' : 'Campaign created successfully!');
      setShowModal(false);
      setSelectedCampaign(null);
      
      // Auto-hide success message after 3 seconds
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (error: any) {
      console.error('Error saving campaign:', error);
      setError(error.message || 'Failed to save campaign. Please try again.');
      // Auto-hide error message after 5 seconds
      setTimeout(() => setError(null), 5000);
    }
  };

  const progressPercentage = (campaign: Campaign) => {
    return Math.min((campaign.currentAmount / campaign.goalAmount) * 100, 100);
  };

  return (
    <div className="space-y-6">
      {/* Success Notification */}
      {successMessage && (
        <div className="fixed top-4 right-4 bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-xl shadow-lg flex items-center gap-2 z-50">
          <CheckCircle className="h-5 w-5 text-green-600" />
          <span className="font-medium">{successMessage}</span>
          <button
            onClick={() => setSuccessMessage(null)}
            className="ml-2 text-green-600 hover:text-green-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Error Notification */}
      {error && (
        <div className="fixed top-4 right-4 bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-xl shadow-lg flex items-start gap-2 z-50 max-w-md">
          <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <span className="font-medium block">{error}</span>
            <button
              onClick={async () => {
                setError(null);
                setLoading(true);
                try {
                  const campaignsData = await campaignsAPI.getAll();
                  const campaignsArray = Array.isArray(campaignsData) ? campaignsData : (campaignsData.data || []);
                  setCampaigns(campaignsArray.map(transformCampaign));
                } catch (err: any) {
                  console.error('Error reloading:', err);
                  setError(err.message || 'Failed to reload campaigns');
                } finally {
                  setLoading(false);
                }
              }}
              className="mt-2 text-sm text-red-700 hover:text-red-900 underline font-semibold"
            >
              Retry
            </button>
          </div>
          <button
            onClick={() => setError(null)}
            className="ml-2 text-red-600 hover:text-red-800 flex-shrink-0"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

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
            {campaignCategories.map(cat => (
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
              {loading ? (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center gap-2">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#004685]"></div>
                      <p className="text-black/50 font-medium">Loading campaigns...</p>
                    </div>
                  </td>
                </tr>
              ) : filteredCampaigns.length > 0 ? (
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
                  <td colSpan={8} className="px-6 py-12 text-center text-black/50">
                    {campaigns.length === 0 
                      ? 'No campaigns yet. Click "New Campaign" to create your first campaign.' 
                      : 'No campaigns match your filters. Try adjusting your search or filters.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[110] p-4">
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
                  <select
                    required
                    className="w-full px-4 py-3 bg-white border border-black/10 rounded-xl focus:ring-2 focus:ring-[#004685] transition-all outline-none cursor-pointer appearance-none"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    style={{
                      backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%23333' d='M6 9L1 4h10z'/%3E%3C/svg%3E")`,
                      backgroundRepeat: 'no-repeat',
                      backgroundPosition: 'right 1rem center',
                      paddingRight: '2.5rem'
                    }}
                  >
                    <option value="">-- Select Category --</option>
                    {availableCategories.length > 0 ? (
                      availableCategories.map(cat => (
                        <option key={cat.id || cat.name} value={cat.id || cat.name}>
                          {cat.name || cat.id}
                        </option>
                      ))
                    ) : (
                      <option value="" disabled>No categories available. Please create a category first.</option>
                    )}
                  </select>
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
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[110] p-4">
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
