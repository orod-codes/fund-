import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Eye, Calendar, User, Tag, X, Search } from 'lucide-react';

interface BlogPost {
  id: string;
  title: string;
  author: string;
  category: string;
  content: string;
  excerpt: string;
  imageUrl: string;
  publishedDate: string;
  status: 'Published' | 'Draft';
  views: number;
}

const Blog: React.FC = () => {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [selectedPost, setSelectedPost] = useState<BlogPost | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [formData, setFormData] = useState({
    title: '',
    author: '',
    category: '',
    content: '',
    excerpt: '',
    imageUrl: '',
    status: 'Draft' as 'Published' | 'Draft',
  });

  useEffect(() => {
    const savedPosts = localStorage.getItem('blogPosts');
    if (savedPosts) {
      try {
        setPosts(JSON.parse(savedPosts));
      } catch (e) {
        // Initialize with default posts
        const defaultPosts: BlogPost[] = [
          {
            id: '1',
            title: 'How to Start a Successful Fundraiser',
            author: 'Admin',
            category: 'Tips',
            content: 'Starting a successful fundraiser requires careful planning, clear communication, and a compelling story...',
            excerpt: 'Learn the essential steps to launch and manage a successful fundraising campaign.',
            imageUrl: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=2015&auto=format&fit=crop',
            publishedDate: '2024-01-15',
            status: 'Published',
            views: 1250
          },
          {
            id: '2',
            title: 'Success Stories: Community Impact',
            author: 'Admin',
            category: 'Stories',
            content: 'Our community has come together to support countless causes, making a real difference in people\'s lives...',
            excerpt: 'Discover inspiring stories of how our community has made a positive impact.',
            imageUrl: 'https://images.unsplash.com/photo-1559027615-cd4628902d4a?q=80&w=1974&auto=format&fit=crop',
            publishedDate: '2024-01-10',
            status: 'Published',
            views: 890
          },
          {
            id: '3',
            title: 'Best Practices for Campaign Management',
            author: 'Admin',
            category: 'Guide',
            content: 'Effective campaign management is key to reaching your fundraising goals...',
            excerpt: 'Essential tips and strategies for managing your fundraising campaign effectively.',
            imageUrl: 'https://images.unsplash.com/photo-1551434678-e076c223a692?q=80&w=2070&auto=format&fit=crop',
            publishedDate: '2024-01-05',
            status: 'Draft',
            views: 0
          }
        ];
        setPosts(defaultPosts);
        localStorage.setItem('blogPosts', JSON.stringify(defaultPosts));
      }
    } else {
      // Initialize with default posts
      const defaultPosts: BlogPost[] = [
        {
          id: '1',
          title: 'How to Start a Successful Fundraiser',
          author: 'Admin',
          category: 'Tips',
          content: 'Starting a successful fundraiser requires careful planning, clear communication, and a compelling story...',
          excerpt: 'Learn the essential steps to launch and manage a successful fundraising campaign.',
          imageUrl: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=2015&auto=format&fit=crop',
          publishedDate: '2024-01-15',
          status: 'Published',
          views: 1250
        },
        {
          id: '2',
          title: 'Success Stories: Community Impact',
          author: 'Admin',
          category: 'Stories',
          content: 'Our community has come together to support countless causes, making a real difference in people\'s lives...',
          excerpt: 'Discover inspiring stories of how our community has made a positive impact.',
          imageUrl: 'https://images.unsplash.com/photo-1559027615-cd4628902d4a?q=80&w=1974&auto=format&fit=crop',
          publishedDate: '2024-01-10',
          status: 'Published',
          views: 890
        },
        {
          id: '3',
          title: 'Best Practices for Campaign Management',
          author: 'Admin',
          category: 'Guide',
          content: 'Effective campaign management is key to reaching your fundraising goals...',
          excerpt: 'Essential tips and strategies for managing your fundraising campaign effectively.',
          imageUrl: 'https://images.unsplash.com/photo-1551434678-e076c223a692?q=80&w=2070&auto=format&fit=crop',
          publishedDate: '2024-01-05',
          status: 'Draft',
          views: 0
        }
      ];
      setPosts(defaultPosts);
      localStorage.setItem('blogPosts', JSON.stringify(defaultPosts));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('blogPosts', JSON.stringify(posts));
  }, [posts]);

  const categories = ['All', 'Tips', 'Stories', 'Guide', 'News', 'Updates'];

  const filteredPosts = posts.filter(post => {
    const matchesSearch = post.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         post.content.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'All' || post.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleCreate = () => {
    setSelectedPost(null);
    setFormData({
      title: '',
      author: 'Admin',
      category: '',
      content: '',
      excerpt: '',
      imageUrl: '',
      status: 'Draft',
    });
    setShowModal(true);
  };

  const handleEdit = (post: BlogPost) => {
    setSelectedPost(post);
    setFormData({
      title: post.title,
      author: post.author,
      category: post.category,
      content: post.content,
      excerpt: post.excerpt,
      imageUrl: post.imageUrl,
      status: post.status,
    });
    setShowModal(true);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this blog post?')) {
      setPosts(posts.filter(p => p.id !== id));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedPost) {
      // Update existing post
      setPosts(posts.map(p => 
        p.id === selectedPost.id 
          ? {
              ...p,
              ...formData,
              publishedDate: formData.status === 'Published' && p.status === 'Draft' 
                ? new Date().toISOString().split('T')[0] 
                : p.publishedDate
            }
          : p
      ));
    } else {
      // Create new post
      const newPost: BlogPost = {
        id: Date.now().toString(),
        ...formData,
        publishedDate: formData.status === 'Published' ? new Date().toISOString().split('T')[0] : '',
        views: 0
      };
      setPosts([...posts, newPost]);
    }
    setShowModal(false);
    setSelectedPost(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-4xl font-bold text-black mb-2">Blog Management</h1>
          <p className="text-black/50 text-lg">Create and manage blog posts and articles</p>
        </div>
        <button 
          onClick={handleCreate}
          className="bg-[#004685] text-white px-6 py-3 rounded-xl hover:bg-[#003366] transition-all shadow-lg shadow-blue-200/50 flex items-center gap-2 font-medium"
        >
          <Plus className="h-5 w-5" />
          New Post
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-2xl shadow-sm border border-black/5 p-6">
          <div className="flex items-start justify-between mb-4">
            <div className="p-3 bg-blue-50 rounded-xl">
              <Eye className="h-6 w-6 text-[#004685]" />
            </div>
          </div>
          <div>
            <p className="text-sm font-medium text-black/50 mb-1">Total Posts</p>
            <p className="text-3xl font-bold text-black">{posts.length}</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-black/5 p-6">
          <div className="flex items-start justify-between mb-4">
            <div className="p-3 bg-green-50 rounded-xl">
              <Eye className="h-6 w-6 text-green-600" />
            </div>
          </div>
          <div>
            <p className="text-sm font-medium text-black/50 mb-1">Published</p>
            <p className="text-3xl font-bold text-black">{posts.filter(p => p.status === 'Published').length}</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-black/5 p-6">
          <div className="flex items-start justify-between mb-4">
            <div className="p-3 bg-yellow-50 rounded-xl">
              <Edit className="h-6 w-6 text-yellow-600" />
            </div>
          </div>
          <div>
            <p className="text-sm font-medium text-black/50 mb-1">Drafts</p>
            <p className="text-3xl font-bold text-black">{posts.filter(p => p.status === 'Draft').length}</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-black/5 p-6">
          <div className="flex items-start justify-between mb-4">
            <div className="p-3 bg-purple-50 rounded-xl">
              <Eye className="h-6 w-6 text-purple-600" />
            </div>
          </div>
          <div>
            <p className="text-sm font-medium text-black/50 mb-1">Total Views</p>
            <p className="text-3xl font-bold text-black">{posts.reduce((sum, p) => sum + p.views, 0).toLocaleString()}</p>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-2xl shadow-sm border border-black/5 p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-black/40" />
            <input
              type="text"
              placeholder="Search posts..."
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
            <option value="Published">Published</option>
            <option value="Draft">Draft</option>
          </select>
        </div>
      </div>

      {/* Blog Posts Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-black/5 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gradient-to-r from-blue-50/50 to-white border-b border-black/5">
                <th className="px-6 py-4 text-left text-xs font-semibold text-black/60 uppercase tracking-wider">Title</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-black/60 uppercase tracking-wider">Author</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-black/60 uppercase tracking-wider">Category</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-black/60 uppercase tracking-wider">Published</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-black/60 uppercase tracking-wider">Views</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-black/60 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-black/60 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5">
              {filteredPosts.map((post) => (
                <tr key={post.id} className="hover:bg-blue-50/30 transition-colors">
                  <td className="px-6 py-5">
                    <div className="font-semibold text-black">{post.title}</div>
                    <div className="text-sm text-black/50 mt-1">{post.excerpt.substring(0, 60)}...</div>
                  </td>
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4 text-black/40" />
                      <span className="text-black font-medium">{post.author}</span>
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-2">
                      <Tag className="h-4 w-4 text-black/40" />
                      <span className="px-3 py-1.5 text-xs font-medium rounded-lg bg-blue-100 text-[#004685]">
                        {post.category}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-black/40" />
                      <span className="text-black/70">{post.publishedDate || 'Not published'}</span>
                    </div>
                  </td>
                  <td className="px-6 py-5 text-black font-medium">{post.views.toLocaleString()}</td>
                  <td className="px-6 py-5">
                    <span className={`px-3 py-1.5 text-xs font-semibold rounded-lg ${
                      post.status === 'Published'
                        ? 'bg-green-100 text-green-700'
                        : 'bg-yellow-100 text-yellow-700'
                    }`}>
                      {post.status}
                    </span>
                  </td>
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => handleEdit(post)}
                        className="p-2 text-black/60 hover:text-[#004685] hover:bg-blue-50 rounded-lg transition-all"
                        title="Edit"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button 
                        onClick={() => handleDelete(post.id)}
                        className="p-2 text-black/60 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                        title="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-black/10">
              <div className="flex justify-between items-start">
                <h2 className="text-2xl font-bold text-black">
                  {selectedPost ? 'Edit Blog Post' : 'Create New Blog Post'}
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
                  <label className="block text-sm font-semibold text-black/60 mb-2">Title</label>
                  <input
                    type="text"
                    required
                    className="w-full px-4 py-3 bg-white border border-black/10 rounded-xl focus:ring-2 focus:ring-[#004685] transition-all outline-none"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-black/60 mb-2">Author</label>
                  <input
                    type="text"
                    required
                    className="w-full px-4 py-3 bg-white border border-black/10 rounded-xl focus:ring-2 focus:ring-[#004685] transition-all outline-none"
                    value={formData.author}
                    onChange={(e) => setFormData({ ...formData, author: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-black/60 mb-2">Category</label>
                  <select
                    required
                    className="w-full px-4 py-3 bg-white border border-black/10 rounded-xl focus:ring-2 focus:ring-[#004685] transition-all outline-none"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  >
                    <option value="">Select Category</option>
                    {categories.filter(c => c !== 'All').map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-black/60 mb-2">Status</label>
                  <select
                    className="w-full px-4 py-3 bg-white border border-black/10 rounded-xl focus:ring-2 focus:ring-[#004685] transition-all outline-none"
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as 'Published' | 'Draft' })}
                  >
                    <option value="Draft">Draft</option>
                    <option value="Published">Published</option>
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-black/60 mb-2">Image URL</label>
                  <input
                    type="url"
                    className="w-full px-4 py-3 bg-white border border-black/10 rounded-xl focus:ring-2 focus:ring-[#004685] transition-all outline-none"
                    value={formData.imageUrl}
                    onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                    placeholder="https://example.com/image.jpg"
                  />
                  {formData.imageUrl && (
                    <img 
                      src={formData.imageUrl} 
                      alt="Preview"
                      className="w-full h-48 object-cover rounded-xl border border-black/10 mt-2"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                      }}
                    />
                  )}
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-black/60 mb-2">Excerpt (Short Description)</label>
                  <textarea
                    required
                    rows={2}
                    className="w-full px-4 py-3 bg-white border border-black/10 rounded-xl focus:ring-2 focus:ring-[#004685] transition-all outline-none resize-none"
                    value={formData.excerpt}
                    onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
                    placeholder="A brief summary of the blog post..."
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-black/60 mb-2">Content</label>
                  <textarea
                    required
                    rows={10}
                    className="w-full px-4 py-3 bg-white border border-black/10 rounded-xl focus:ring-2 focus:ring-[#004685] transition-all outline-none resize-none"
                    value={formData.content}
                    onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                    placeholder="Write your blog post content here..."
                  />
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
                  {selectedPost ? 'Update Post' : 'Create Post'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Blog;
