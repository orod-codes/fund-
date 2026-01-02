import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Search, Plus, Edit, Trash2, X, Upload, Image as ImageIcon, AlertCircle, CheckCircle } from 'lucide-react';
import { categoriesAPI, campaignsAPI } from '../../services/api';
import { transformCategory, transformCampaign } from '../../services/dataTransformers';

interface Category {
  id: string;
  name: string;
  nameAr?: string;
  description: string;
  descriptionAr?: string;
  icon: string;
  iconType?: 'emoji' | 'image' | 'url';
  campaignCount: number;
  totalRaised: number;
  isActive: boolean;
}

const CategoryManagement: React.FC = () => {
  const location = useLocation();
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [formData, setFormData] = useState({ name: '', description: '', icon: '', iconType: 'emoji' as 'emoji' | 'image' | 'url' });
  const [iconPreview, setIconPreview] = useState<string>('');
  const [useCustomIcon, setUseCustomIcon] = useState(false);

  const iconOptions = [
    { name: '🏷️', emoji: '🏷️' },
    { name: '❤️', emoji: '❤️' },
    { name: '🎓', emoji: '🎓' },
    { name: '🚨', emoji: '🚨' },
    { name: '👥', emoji: '👥' },
    { name: '🏠', emoji: '🏠' },
    { name: '💰', emoji: '💰' },
    { name: '🎯', emoji: '🎯' },
    { name: '🌟', emoji: '🌟' },
  ];

  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteConfirm, setDeleteConfirm] = useState<{ show: boolean; id: string | number | null; name: string }>({
    show: false,
    id: null,
    name: '',
  });
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    const loadCategories = async () => {
      try {
        setLoading(true);
        const categoriesData = await categoriesAPI.getAll();
        const campaignsData = await campaignsAPI.getAll();
        
        console.log('Raw categories data:', categoriesData); // Debug log
        console.log('Raw campaigns data:', campaignsData); // Debug log
        
        // Handle both array and wrapped response formats
        let categoriesArray = [];
        if (Array.isArray(categoriesData)) {
          categoriesArray = categoriesData;
        } else if (categoriesData && categoriesData.data && Array.isArray(categoriesData.data)) {
          categoriesArray = categoriesData.data;
        } else if (categoriesData && categoriesData.data) {
          categoriesArray = Array.isArray(categoriesData.data) ? categoriesData.data : [];
        }
        
        let campaignsArray = [];
        if (Array.isArray(campaignsData)) {
          campaignsArray = campaignsData;
        } else if (campaignsData && campaignsData.data && Array.isArray(campaignsData.data)) {
          campaignsArray = campaignsData.data;
        } else if (campaignsData && campaignsData.data) {
          campaignsArray = Array.isArray(campaignsData.data) ? campaignsData.data : [];
        }
        
        console.log('Extracted categories array:', categoriesArray); // Debug log
        console.log('Extracted campaigns array:', campaignsArray); // Debug log
        
        const campaigns = campaignsArray.map(transformCampaign);
        
        // Transform categories and add campaign stats
        const transformedCategories = categoriesArray.map((cat: any) => {
          const categoryCampaigns = campaigns.filter(c => c.category === (cat.name || cat.nameAr));
          const totalRaised = categoryCampaigns.reduce((sum, c) => sum + c.currentAmount, 0);
          
          return {
            id: cat._id || cat.id,
            name: cat.name || cat.nameAr || '',
            nameAr: cat.nameAr || cat.name || '',
            description: cat.description || cat.descriptionAr || '',
            descriptionAr: cat.descriptionAr || cat.description || '',
            icon: cat.icon || '🏷️',
            campaignCount: categoryCampaigns.length,
            totalRaised: totalRaised,
            isActive: cat.isActive !== undefined ? cat.isActive : true,
          };
        });
        
        setCategories(transformedCategories);
      } catch (error) {
        console.error('Error loading categories:', error);
      } finally {
        setLoading(false);
      }
    };
    
    loadCategories();
  }, [location.pathname]); // Reload when route changes (when coming back to this page)

  // Prevent body scroll when modal is open
  useEffect(() => {
    if (showModal) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [showModal]);

  const filteredCategories = categories.filter(category => {
    const searchLower = searchTerm.toLowerCase();
    return (
      category.name.toLowerCase().includes(searchLower) ||
      category.description.toLowerCase().includes(searchLower)
    );
  });

  const handleEdit = (category: Category) => {
    setEditingCategory(category);
    const iconType = category.iconType || (category.icon.startsWith('http') || category.icon.startsWith('data:') ? 'url' : 'emoji');
    setFormData({
      name: category.name,
      description: category.description,
      icon: category.icon,
      iconType: iconType,
    });
    setUseCustomIcon(iconType !== 'emoji');
    setIconPreview(iconType === 'url' || iconType === 'image' ? category.icon : '');
    setShowModal(true);
  };

  const handleDeleteClick = (id: string | number, name: string) => {
    setDeleteConfirm({ show: true, id, name });
  };

  const handleDeleteConfirm = async () => {
    if (!deleteConfirm.id) return;
    
    try {
      await categoriesAPI.delete(String(deleteConfirm.id));
      setCategories(categories.filter(c => c.id !== deleteConfirm.id));
      setDeleteConfirm({ show: false, id: null, name: '' });
      setError(null);
    } catch (error: any) {
      console.error('Error deleting category:', error);
      setError(error.message || 'Failed to delete category. Please try again.');
    }
  };

  const handleDeleteCancel = () => {
    setDeleteConfirm({ show: false, id: null, name: '' });
    setError(null);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setFormData({ ...formData, icon: base64String, iconType: 'image' });
        setIconPreview(base64String);
        setUseCustomIcon(true);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUrlChange = (url: string) => {
    setFormData({ ...formData, icon: url, iconType: 'url' });
    setIconPreview(url);
    setUseCustomIcon(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const categoryData = {
        name: formData.name,
        nameAr: formData.name, // Use same name for Arabic if not provided
        description: formData.description,
        descriptionAr: formData.description,
        icon: formData.icon,
        isActive: true,
      };

      if (editingCategory) {
        const updated = await categoriesAPI.update(editingCategory.id, categoryData);
        // Ensure we have the category object (handle both response formats)
        const categoryObj = updated.data || updated;
        const transformed = transformCategory(categoryObj);
        setCategories(categories.map(category =>
          category.id === editingCategory.id
            ? { ...transformed, campaignCount: category.campaignCount, totalRaised: category.totalRaised }
            : category
        ));
        setSuccessMessage('Category updated successfully!');
      } else {
        const created = await categoriesAPI.create(categoryData);
        // Ensure we have the category object (handle both response formats)
        const categoryObj = created.data || created;
        const transformed = transformCategory(categoryObj);
        setCategories([...categories, { ...transformed, campaignCount: 0, totalRaised: 0 }]);
        setSuccessMessage('Category created successfully!');
      }
      handleModalClose();
      
      // Reload categories from database to ensure we have the latest data
      const categoriesData = await categoriesAPI.getAll();
      const campaignsData = await campaignsAPI.getAll();
      const campaigns = campaignsData.map(transformCampaign);
      
      const transformedCategories = categoriesData.map((cat: any) => {
        const categoryCampaigns = campaigns.filter(c => c.category === (cat.name || cat.nameAr));
        const totalRaised = categoryCampaigns.reduce((sum, c) => sum + c.currentAmount, 0);
        
        return {
          id: cat._id || cat.id,
          name: cat.name || cat.nameAr || '',
          nameAr: cat.nameAr || cat.name || '',
          description: cat.description || cat.descriptionAr || '',
          descriptionAr: cat.descriptionAr || cat.description || '',
          icon: cat.icon || '🏷️',
          campaignCount: categoryCampaigns.length,
          totalRaised: totalRaised,
          isActive: cat.isActive !== undefined ? cat.isActive : true,
        };
      });
      
      setCategories(transformedCategories);
      
      // Auto-hide success message after 3 seconds
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (error: any) {
      console.error('Error saving category:', error);
      setError(error.message || 'Failed to save category. Please try again.');
      // Auto-hide error message after 5 seconds
      setTimeout(() => setError(null), 5000);
    }
  };

  const handleModalClose = () => {
    setShowModal(false);
    setEditingCategory(null);
    setFormData({ name: '', description: '', icon: '', iconType: 'emoji' });
    setIconPreview('');
    setUseCustomIcon(false);
    setError(null);
    setSuccessMessage(null);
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
      {error && !deleteConfirm.show && (
        <div className="fixed top-4 right-4 bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-xl shadow-lg flex items-center gap-2 z-50">
          <AlertCircle className="h-5 w-5 text-red-600" />
          <span className="font-medium">{error}</span>
          <button
            onClick={() => setError(null)}
            className="ml-2 text-red-600 hover:text-red-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-4xl font-bold text-black mb-2">Category Management</h1>
          <p className="text-black/50 text-lg">Organize campaigns by categories</p>
        </div>
        <button
          onClick={() => {
            setEditingCategory(null);
            setShowModal(true);
          }}
          className="bg-[#004685] text-white px-6 py-3 rounded-xl hover:bg-[#003366] transition-all shadow-lg shadow-blue-200/50 flex items-center gap-2 font-medium"
        >
          <Plus className="h-5 w-5" />
          New Category
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-black/5 p-5">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-black/30" />
          <input
            type="text"
            placeholder="Search categories..."
            className="w-full pl-12 pr-4 py-3 border border-black/10 rounded-xl focus:ring-2 focus:ring-[#004685] focus:border-[#004685] bg-white transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-full text-center py-12">
            <div className="flex flex-col items-center gap-2">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#004685]"></div>
              <p className="text-black/50 font-medium">Loading categories...</p>
            </div>
          </div>
        ) : filteredCategories.length === 0 ? (
          <div className="col-span-full text-center py-12 text-black/50">
            {categories.length === 0 
              ? 'No categories yet. Click "New Category" to create your first category.' 
              : 'No categories match your search. Try a different search term.'}
          </div>
        ) : (
          filteredCategories.map((category) => {
            return (
              <div
                key={category.id}
                className="bg-white rounded-2xl shadow-sm border border-black/5 p-6 hover:shadow-md transition-all group"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="p-4 bg-blue-50 rounded-xl group-hover:bg-[#004685] group-hover:scale-110 transition-all flex items-center justify-center w-14 h-14 overflow-hidden">
                    {category.iconType === 'image' || category.iconType === 'url' || category.icon.startsWith('http') || category.icon.startsWith('data:') ? (
                      <img src={category.icon} alt={category.name} className="w-full h-full object-contain" />
                    ) : (
                      <span className="text-3xl">{category.icon}</span>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEdit(category)}
                      className="p-2 hover:bg-blue-100 rounded-lg text-[#004685] transition-colors opacity-0 group-hover:opacity-100"
                      title="Edit"
                    >
                      <Edit className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteClick(category.id, category.name)}
                      className="p-2 hover:bg-red-100 rounded-lg text-red-600 transition-colors opacity-0 group-hover:opacity-100"
                      title="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <h3 className="text-xl font-bold text-black mb-2">{category.name}</h3>
                <p className="text-sm text-black/50 mb-4 line-clamp-2">{category.description}</p>
                <div className="flex items-center justify-between pt-4 border-t border-black/5">
                  <div>
                    <p className="text-xs text-black/50 mb-1">Campaigns</p>
                    <p className="text-lg font-bold text-black">{category.campaignCount}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-black/50 mb-1">Total Raised</p>
                    <p className="text-lg font-bold text-[#004685]">${category.totalRaised.toLocaleString()}</p>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[110] p-4" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0 }}>
          <div className="bg-white rounded-2xl p-8 w-full max-w-2xl shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-8">
              <div>
                <h2 className="text-2xl font-bold text-black">
                  {editingCategory ? 'Edit Category' : 'Create New Category'}
                </h2>
                <p className="text-sm text-black/50 mt-1">
                  {editingCategory ? 'Update category details' : 'Add a new category for campaigns'}
                </p>
              </div>
              <button
                onClick={handleModalClose}
                className="p-2 hover:bg-black/5 rounded-lg text-black/40 hover:text-black transition-colors"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-black mb-2">Category Name</label>
                <input
                  type="text"
                  required
                  className="w-full px-4 py-3 border border-black/10 rounded-xl focus:ring-2 focus:ring-[#004685] focus:border-[#004685] transition-all"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Enter category name"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-black mb-2">Description</label>
                <textarea
                  required
                  rows={4}
                  className="w-full px-4 py-3 border border-black/10 rounded-xl focus:ring-2 focus:ring-[#004685] focus:border-[#004685] transition-all resize-none"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Describe this category..."
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-black mb-3">Icon</label>
                
                <div className="flex gap-2 mb-4">
                  <button
                    type="button"
                    onClick={() => {
                      setUseCustomIcon(false);
                      setFormData({ ...formData, iconType: 'emoji', icon: '' });
                      setIconPreview('');
                    }}
                    className={`px-4 py-2 rounded-lg border-2 transition-all ${
                      !useCustomIcon
                        ? 'border-[#004685] bg-blue-50 text-[#004685]'
                        : 'border-black/10 text-black/60 hover:border-[#004685]/50'
                    }`}
                  >
                    Emoji
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setUseCustomIcon(true);
                      setFormData({ ...formData, iconType: 'url', icon: '' });
                    }}
                    className={`px-4 py-2 rounded-lg border-2 transition-all ${
                      useCustomIcon && formData.iconType === 'url'
                        ? 'border-[#004685] bg-blue-50 text-[#004685]'
                        : 'border-black/10 text-black/60 hover:border-[#004685]/50'
                    }`}
                  >
                    Image URL
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setUseCustomIcon(true);
                      setFormData({ ...formData, iconType: 'image', icon: '' });
                    }}
                    className={`px-4 py-2 rounded-lg border-2 transition-all ${
                      useCustomIcon && formData.iconType === 'image'
                        ? 'border-[#004685] bg-blue-50 text-[#004685]'
                        : 'border-black/10 text-black/60 hover:border-[#004685]/50'
                    }`}
                  >
                    Upload Image
                  </button>
                </div>

                {!useCustomIcon ? (
                  <div className="grid grid-cols-3 gap-3">
                    {iconOptions.map((option) => {
                      const isSelected = formData.icon === option.emoji;
                      return (
                        <button
                          key={option.emoji}
                          type="button"
                          onClick={() => setFormData({ ...formData, icon: option.emoji, iconType: 'emoji' })}
                          className={`p-4 rounded-xl border-2 transition-all flex flex-col items-center justify-center ${
                            isSelected
                              ? 'border-[#004685] bg-blue-50'
                              : 'border-black/10 hover:border-[#004685]/50 hover:bg-black/5'
                          }`}
                        >
                          <span className="text-3xl mb-2">{option.emoji}</span>
                        </button>
                      );
                    })}
                  </div>
                ) : formData.iconType === 'url' ? (
                  <div className="space-y-3">
                    <input
                      type="text"
                      placeholder="Enter image URL..."
                      className="w-full px-4 py-3 border border-black/10 rounded-xl focus:ring-2 focus:ring-[#004685] focus:border-[#004685] transition-all"
                      value={formData.icon}
                      onChange={(e) => handleUrlChange(e.target.value)}
                    />
                    {iconPreview && (
                      <div className="p-4 bg-blue-50 rounded-xl border border-blue-200">
                        <p className="text-xs text-black/50 mb-2">Preview:</p>
                        <img src={iconPreview} alt="Preview" className="w-16 h-16 object-contain rounded-lg" />
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-3">
                    <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-black/20 rounded-xl cursor-pointer hover:border-[#004685] transition-colors">
                      <div className="flex flex-col items-center justify-center pt-5 pb-6">
                        <Upload className="h-8 w-8 text-black/40 mb-2" />
                        <p className="text-sm text-black/60 mb-1">Click to upload or drag and drop</p>
                        <p className="text-xs text-black/40">PNG, JPG, GIF up to 2MB</p>
                      </div>
                      <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
                    </label>
                    {iconPreview && (
                      <div className="p-4 bg-blue-50 rounded-xl border border-blue-200">
                        <p className="text-xs text-black/50 mb-2">Preview:</p>
                        <img src={iconPreview} alt="Preview" className="w-16 h-16 object-contain rounded-lg" />
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="flex gap-4 pt-4">
                <button
                  type="button"
                  onClick={handleModalClose}
                  className="flex-1 px-6 py-3 border border-black/10 rounded-xl hover:bg-black/5 font-semibold text-black transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-6 py-3 bg-[#004685] text-white rounded-xl hover:bg-[#003366] font-semibold shadow-lg shadow-blue-200/50 transition-all"
                >
                  {editingCategory ? 'Update Category' : 'Create Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirm.show && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold text-black">Delete Category</h3>
              <button
                onClick={handleDeleteCancel}
                className="p-2 hover:bg-black/5 rounded-lg transition-colors"
              >
                <X className="h-5 w-5 text-black/60" />
              </button>
            </div>
            
            <div className="py-4">
              <p className="text-black/70">
                Are you sure you want to delete <span className="font-semibold text-black">"{deleteConfirm.name}"</span>?
              </p>
              <p className="text-sm text-red-600 mt-2">
                This action cannot be undone.
              </p>
              {error && (
                <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
                  <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-red-700">{error}</p>
                </div>
              )}
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={handleDeleteCancel}
                className="flex-1 px-4 py-2.5 bg-gray-100 text-black rounded-xl hover:bg-gray-200 font-semibold transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteConfirm}
                className="flex-1 px-4 py-2.5 bg-red-600 text-white rounded-xl hover:bg-red-700 font-semibold transition-all"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CategoryManagement;
