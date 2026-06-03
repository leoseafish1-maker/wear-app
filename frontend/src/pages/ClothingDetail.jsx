import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, ShoppingBag, Sparkles, Star } from 'lucide-react';

function ClothingDetail({ userId }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [clothing, setClothing] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isTryOnLoading, setIsTryOnLoading] = useState(false);

  useEffect(() => {
    const fetchClothing = async () => {
      try {
        const response = await axios.get(`/api/clothing/${id}`);
        setClothing(response.data);
      } catch (error) {
        console.error('获取详情失败:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchClothing();
  }, [id]);

  const handleTryOn = async () => {
    setIsTryOnLoading(true);
    try {
      const response = await axios.post('/api/try-on', {
        user_id: userId,
        clothing_id: id
      });
      
      navigate(`/tryon/${id}`, { state: { resultUrl: response.data.result_url } });
    } catch (error) {
      console.error('试穿失败:', error);
      alert('试穿失败，请重试');
    } finally {
      setIsTryOnLoading(false);
    }
  };

  const handleBuy = () => {
    if (clothing?.source_url) {
      window.open(clothing.source_url, '_blank');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-pink-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!clothing) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-500">商品不存在</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="sticky top-0 bg-white/95 backdrop-blur-sm shadow-sm z-10 px-4 py-3">
        <div className="max-w-md mx-auto flex items-center">
          <button
            onClick={() => navigate(-1)}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-gray-700" />
          </button>
          <h1 className="text-lg font-bold text-gray-800 ml-4">商品详情</h1>
        </div>
      </header>

      <div className="max-w-md mx-auto">
        <div className="relative">
          <img
            src={clothing.image_url}
            alt="服装大图"
            className="w-full aspect-[3/4] object-cover"
          />
          <div className="absolute top-4 right-4 px-3 py-1 bg-white/90 rounded-full text-sm font-medium text-gray-700">
            {clothing.source_platform}
          </div>
        </div>

        <div className="bg-white p-4">
          <div className="flex flex-wrap gap-2 mb-4">
            {clothing.tags?.split(',').map((tag, index) => (
              <span
                key={index}
                className="px-3 py-1 bg-gradient-to-r from-pink-100 to-purple-100 text-pink-600 rounded-full text-sm"
              >
                {tag}
              </span>
            ))}
          </div>

          <div className="border-t border-gray-100 pt-4">
            <h3 className="text-sm font-medium text-gray-700 mb-2 flex items-center">
              <Star className="w-4 h-4 text-yellow-500 mr-1" />
              用户评价
            </h3>
            <p className="text-sm text-gray-600 leading-relaxed">
              {clothing.comments_summary}
            </p>
          </div>
        </div>

        <div className="bg-white mt-2 p-4">
          <h3 className="text-sm font-medium text-gray-700 mb-3">详细信息</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">来源平台</span>
              <span className="text-gray-800">{clothing.source_platform}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">采集时间</span>
              <span className="text-gray-800">
                {new Date(clothing.created_at).toLocaleDateString('zh-CN')}
              </span>
            </div>
          </div>
        </div>

        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 p-4 flex space-x-3">
          <button
            onClick={handleBuy}
            className="flex-1 bg-gray-100 text-gray-700 py-3 rounded-xl font-medium flex items-center justify-center space-x-2 hover:bg-gray-200 transition-colors"
          >
            <ShoppingBag className="w-5 h-5" />
            <span>去购买</span>
          </button>
          <button
            onClick={handleTryOn}
            disabled={isTryOnLoading}
            className="flex-1 bg-gradient-to-r from-pink-500 to-purple-500 text-white py-3 rounded-xl font-medium flex items-center justify-center space-x-2 hover:from-pink-600 hover:to-purple-600 transition-all disabled:opacity-50"
          >
            <Sparkles className={`w-5 h-5 ${isTryOnLoading ? 'animate-spin' : ''}`} />
            <span>{isTryOnLoading ? 'AI试穿中...' : 'AI试穿'}</span>
          </button>
        </div>

        <div className="h-20"></div>
      </div>
    </div>
  );
}

export default ClothingDetail;