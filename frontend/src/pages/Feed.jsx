import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Heart, LogOut, RefreshCw, ShoppingBag } from 'lucide-react';

function Feed({ userId, onLogout }) {
  const navigate = useNavigate();
  const [clothings, setClothings] = useState([]);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchFeed = useCallback(async (pageNum, reset = false) => {
    if (isLoading) return;
    
    setIsLoading(true);
    try {
      const response = await axios.get('/api/feed', {
        params: { page: pageNum, page_size: 20 }
      });
      
      if (reset) {
        setClothings(response.data);
      } else {
        setClothings(prev => [...prev, ...response.data]);
      }
      
      setHasMore(response.data.length > 0);
    } catch (error) {
      console.error('获取Feed失败:', error);
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  }, [isLoading]);

  useEffect(() => {
    fetchFeed(1, true);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      if (
        window.innerHeight + document.documentElement.scrollTop >=
        document.documentElement.offsetHeight - 500 &&
        hasMore &&
        !isLoading
      ) {
        setPage(prev => prev + 1);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [hasMore, isLoading]);

  useEffect(() => {
    if (page > 1) {
      fetchFeed(page);
    }
  }, [page, fetchFeed]);

  const handleRefresh = () => {
    setRefreshing(true);
    setPage(1);
    fetchFeed(1, true);
  };

  const handleClothingClick = (id) => {
    navigate(`/clothing/${id}`);
  };

  const handleLogout = () => {
    onLogout();
    navigate('/register');
  };

  const getPlatformColor = (platform) => {
    switch (platform) {
      case '小红书': return 'bg-red-500';
      case '微博': return 'bg-orange-500';
      case 'Vogue': return 'bg-purple-500';
      default: return 'bg-gray-500';
    }
  };

  const getPlatformIcon = (platform) => {
    switch (platform) {
      case '小红书': return '📕';
      case '微博': return '📶';
      case 'Vogue': return '✨';
      default: return '📦';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="sticky top-0 bg-white shadow-sm z-10 px-4 py-3">
        <div className="max-w-md mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-r from-pink-500 to-purple-500 rounded-full flex items-center justify-center">
              <Heart className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-lg font-bold text-gray-800">AI穿搭助手</h1>
          </div>
          <button
            onClick={handleLogout}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <LogOut className="w-5 h-5 text-gray-500" />
          </button>
        </div>
      </header>

      <div className="px-2 py-4 max-w-md mx-auto">
        <div className="waterfall-container">
          {clothings.map((clothing) => (
            <div
              key={clothing.id}
              className="waterfall-item bg-white rounded-xl overflow-hidden shadow-sm cursor-pointer"
              onClick={() => handleClothingClick(clothing.id)}
            >
              <div className="image-container relative">
                <img
                  src={clothing.image_url}
                  alt="服装图片"
                  className="w-full h-auto"
                  loading="lazy"
                />
                <div className={`platform-badge ${getPlatformColor(clothing.source_platform)} text-white`}>
                  {getPlatformIcon(clothing.source_platform)} {clothing.source_platform}
                </div>
              </div>
              <div className="p-3">
                <div className="flex flex-wrap gap-1">
                  {clothing.tags?.split(',').map((tag, index) => (
                    <span key={index} className="tag-badge">{tag}</span>
                  ))}
                </div>
                <p className="text-sm text-gray-600 mt-2 line-clamp-2">
                  {clothing.comments_summary}
                </p>
              </div>
            </div>
          ))}
        </div>

        {isLoading && (
          <div className="py-8 flex justify-center">
            <div className="w-8 h-8 border-4 border-pink-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
        )}

        {!hasMore && clothings.length > 0 && (
          <div className="py-8 text-center text-gray-400">
            已经到底啦~
          </div>
        )}

        {clothings.length === 0 && !isLoading && (
          <div className="py-16 text-center">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <ShoppingBag className="w-10 h-10 text-gray-400" />
            </div>
            <p className="text-gray-500">暂无穿搭推荐</p>
            <button
              onClick={handleRefresh}
              className="mt-4 px-6 py-2 bg-pink-500 text-white rounded-full text-sm"
            >
              刷新试试
            </button>
          </div>
        )}
      </div>

      <div className="fixed bottom-4 right-4">
        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="w-12 h-12 bg-gradient-to-r from-pink-500 to-purple-500 text-white rounded-full shadow-lg flex items-center justify-center hover:shadow-xl transition-all disabled:opacity-50"
        >
          <RefreshCw className={`w-5 h-5 ${refreshing ? 'animate-spin' : ''}`} />
        </button>
      </div>
    </div>
  );
}

export default Feed;