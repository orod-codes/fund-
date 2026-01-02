import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Calendar, User, Tag, ArrowLeft } from 'lucide-react';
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

const BlogDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [post, setPost] = useState<BlogPost | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadBlog = async () => {
      if (!id) return;
      
      try {
        setLoading(true);
        // Fetch blog from API (this also increments views automatically on the backend)
        const blogData = await blogsAPI.getById(id);
        const transformedBlog = transformBlog(blogData);
        
        // Only show if published
        if (transformedBlog.isPublished) {
          setPost({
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
          });
        }
      } catch (error) {
        console.error('Error loading blog post:', error);
      } finally {
        setLoading(false);
      }
    };
    
    loadBlog();
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 pt-32 pb-16">
        <div className="text-center py-20">
          <p className="text-xl text-black/50">Loading blog post...</p>
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="max-w-4xl mx-auto px-4 pt-32 pb-16">
        <div className="text-center py-20">
          <p className="text-xl text-black/50">Blog post not found</p>
          <Link to="/blog" className="text-[#004685] hover:underline mt-4 inline-block">
            Back to Blog
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 pt-32 pb-16">
      <Link
        to="/blog"
        className="inline-flex items-center gap-2 text-[#004685] hover:text-black mb-8 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Blog</span>
      </Link>

      <article>
        <div className="mb-8">
          <div className="flex items-center gap-4 text-sm text-black/50 mb-4">
            <div className="flex items-center gap-2">
              <Tag className="h-4 w-4" />
              <span className="px-3 py-1 bg-blue-100 text-[#004685] rounded-full text-xs font-bold">
                {post.category}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              <span>{post.publishedDate ? new Date(post.publishedDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : 'N/A'}</span>
            </div>
            <div className="flex items-center gap-2">
              <User className="h-4 w-4" />
              <span>{post.author}</span>
            </div>
          </div>

          <h1 className="text-4xl md:text-5xl font-bold text-black mb-6">
            {post.title}
          </h1>

          <p className="text-xl text-black/60 leading-relaxed">
            {post.excerpt}
          </p>
        </div>

        {post.imageUrl && (
          <div className="mb-12 rounded-2xl overflow-hidden">
            <img
              src={post.imageUrl}
              alt={post.title}
              className="w-full h-[500px] object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = 'none';
              }}
            />
          </div>
        )}

        <div className="prose prose-lg max-w-none">
          <div className="text-black/80 leading-relaxed whitespace-pre-wrap">
            {post.content.split('\n').map((paragraph, index) => (
              <p key={index} className="mb-6">
                {paragraph || '\u00A0'}
              </p>
            ))}
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-black/10">
          <Link
            to="/blog"
            className="inline-flex items-center gap-2 text-[#004685] hover:text-black transition-colors font-semibold"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to all posts</span>
          </Link>
        </div>
      </article>
    </div>
  );
};

export default BlogDetail;

