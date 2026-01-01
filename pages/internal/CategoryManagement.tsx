import React, { useState, useEffect } from 'react';
import { Search, Plus, Edit, Trash2, X, Upload, Image as ImageIcon } from 'lucide-react';

interface Category {
  id: number;
  name: string;
  description: string;
  icon: string;
  iconType?: 'emoji' | 'image' | 'url';
  campaignCount: number;
  totalRaised: number;
}

const CategoryManagement: React.FC = () => {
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

  const [categories, setCategories] = useState<Category[]>(() => {
    const saved = localStorage.getItem('categories');
    return saved ? JSON.parse(saved) : [
      { id: 1, name: 'Medical', description: 'Medical expenses and healthcare campaigns', icon: '❤️', campaignCount: 12, totalRaised: 45000 },
      { id: 2, name: 'Education', description: 'Educational support and scholarships', icon: '🎓', campaignCount: 8, totalRaised: 28000 },
      { id: 3, name: 'Emergency', description: 'Emergency relief and urgent needs', icon: '🚨', campaignCount: 15, totalRaised: 67000 },
    ];
  });

  useEffect(() => {
    localStorage.setItem('categories', JSON.stringify(categories));
  }, [categories]);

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

  const handleDelete = (id: number) => {
    if (window.confirm('Are you sure you want to delete this category?')) {
      setCategories(categories.filter(c => c.id !== id));
    }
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingCategory) {
      setCategories(categories.map(category =>
        category.id === editingCategory.id
          ? { ...category, name: formData.name, description: formData.description, icon: formData.icon, iconType: formData.iconType }
          : category
      ));
    } else {
      const newCategory: Category = {
        id: categories.length > 0 ? Math.max(...categories.map(c => c.id)) + 1 : 1,
        name: formData.name,
        description: formData.description,
        icon: formData.icon,
        iconType: formData.iconType,
        campaignCount: 0,
        totalRaised: 0,
      };
      setCategories([...categories, newCategory]);
    }
    handleModalClose();
  };

  const handleModalClose = () => {
    setShowModal(false);
    setEditingCategory(null);
    setFormData({ name: '', description: '', icon: '', iconType: 'emoji' });
    setIconPreview('');
    setUseCustomIcon(false);
  };

  return (
    <div className="space-y-6">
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
        {filteredCategories.length === 0 ? (
          <div className="col-span-full text-center py-12 text-black/50">
            No categories found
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
                      onClick={() => handleDelete(category.id)}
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
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-8 w-full max-w-2xl shadow-2xl">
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
    </div>
  );
};

export default CategoryManagement;
