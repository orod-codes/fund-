import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, User, Tag, Search, ArrowRight } from 'lucide-react';
import { blogsAPI } from '../../services/api';
import { transformBlog } from '../../services/dataTransformers';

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

const BlogPage: React.FC = () => {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadBlogs = async () => {
      try {
        setLoading(true);
        // Fetch only published blogs from the API
        const blogsData = await blogsAPI.getAll({ isPublished: true, limit: 100 });
        const transformed = blogsData.map((blog: any) => {
          const transformedBlog = transformBlog(blog);
          return {
            id: transformedBlog.id,
            title: transformedBlog.title,
            author: transformedBlog.author,
            category: transformedBlog.tags?.[0] || 'General',
            content: transformedBlog.content,
            excerpt: transformedBlog.excerpt || '',
            imageUrl: transformedBlog.imageUrl || '',
            publishedDate: transformedBlog.publishedDate,
            status: transformedBlog.isPublished ? 'Published' : 'Draft',
            views: transformedBlog.views || 0,
          };
        });
        setPosts(transformed);
      } catch (error) {
        console.error('Error loading blog posts:', error);
      } finally {
        setLoading(false);
      }
    };
    
    loadBlogs();
  }, []);

  const categories = ['All', ...Array.from(new Set(posts.map(p => p.category)))];

  const filteredPosts = posts.filter(post => {
    const matchesSearch = post.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         post.excerpt.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         post.content.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || post.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 pt-32 pb-16">
      {/* Header */}
      <div className="text-center mb-16">
        <h1 className="text-5xl font-bold text-black mb-4">Blog & Stories</h1>
        <p className="text-xl text-black/60 max-w-2xl mx-auto">
          Discover inspiring stories, helpful tips, and insights from our community
        </p>
      </div>

      {/* Search and Filters */}
      <div className="mb-12 space-y-6">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-black/40" />
          <input
            type="text"
            placeholder="Search blog posts..."
            className="w-full pl-12 pr-4 py-4 bg-white border border-black/10 rounded-2xl focus:ring-2 focus:ring-[#004685] transition-all outline-none"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="flex flex-wrap gap-3">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-6 py-2 rounded-full font-bold transition-all border ${
                selectedCategory === cat
                  ? 'bg-[#004685] text-white border-[#004685] shadow-md'
                  : 'bg-white text-black/70 border-black/10 hover:border-[#004685]/50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Blog Posts Grid */}
      {loading ? (
        <div className="text-center py-20">
          <p className="text-xl text-black/50">Loading blog posts...</p>
        </div>
      ) : filteredPosts.length > 0 ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredPosts.map((post) => (
            <Link
              key={post.id}
              to={`/blog/${post.id}`}
              className="bg-white rounded-2xl overflow-hidden shadow-sm border border-black/5 hover:shadow-xl transition-all group"
            >
              <div className="relative h-48 overflow-hidden">
                <img
                  src={post.imageUrl || 'https://via.placeholder.com/400x300'}
                  alt={post.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = 'https://via.placeholder.com/400x300';
                  }}
                />
                <div className="absolute top-4 left-4">
                  <span className="px-3 py-1 bg-[#004685] text-white text-xs font-bold rounded-full">
                    {post.category}
                  </span>
                </div>
              </div>
              
              <div className="p-6">
                <div className="flex items-center gap-4 text-sm text-black/50 mb-3">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    <span>{post.publishedDate ? new Date(post.publishedDate).toLocaleDateString() : 'N/A'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4" />
                    <span>{post.author}</span>
                  </div>
                </div>
                
                <h2 className="text-xl font-bold text-black mb-3 group-hover:text-[#004685] transition-colors">
                  {post.title}
                </h2>
                
                <p className="text-black/60 mb-4 line-clamp-3">
                  {post.excerpt}
                </p>
                
                <div className="flex items-center text-[#004685] font-semibold group-hover:gap-2 transition-all">
                  <span>Read More</span>
                  <ArrowRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="text-center py-20">
          <p className="text-xl text-black/50 mb-4">No blog posts found</p>
          <p className="text-black/40">
            {searchTerm || selectedCategory !== 'All' 
              ? 'Try adjusting your search or filters'
              : 'Check back soon for new posts'}
          </p>
        </div>
      )}
    </div>
  );
};

export default BlogPage;

