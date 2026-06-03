import { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, RotateCcw, Download, Sparkles } from 'lucide-react';

function TryOnResult({ userId }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [resultUrl, setResultUrl] = useState(location.state?.resultUrl || null);
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [isLoading, setIsLoading] = useState(!resultUrl);

  useEffect(() => {
    if (!resultUrl) {
      const fetchResult = async () => {
        try {
          const response = await axios.post('/api/try-on', {
            user_id: userId,
            clothing_id: id
          });
          setResultUrl(response.data.result_url);
        } catch (error) {
          console.error('获取试穿结果失败:', error);
        } finally {
          setIsLoading(false);
        }
      };
      fetchResult();
    }
  }, [id, userId, resultUrl]);

  const handleRegenerate = async () => {
    setIsRegenerating(true);
    try {
      const response = await axios.post('/api/try-on', {
        user_id: userId,
        clothing_id: id
      });
      setResultUrl(response.data.result_url);
    } catch (error) {
      console.error('重新生成失败:', error);
      alert('重新生成失败，请重试');
    } finally {
      setIsRegenerating(false);
    }
  };

  const handleDownload = () => {
    if (resultUrl) {
      const link = document.createElement('a');
      link.href = resultUrl;
      link.download = `tryon_result_${id}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center">
        <div className="w-12 h-12 border-4 border-pink-500 border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-gray-500">AI正在为您试穿...</p>
        <div className="mt-2 flex items-center space-x-1">
          <Sparkles className="w-4 h-4 text-pink-500 animate-pulse" />
          <span className="text-sm text-gray-400">生成中，请稍候</span>
          <Sparkles className="w-4 h-4 text-purple-500 animate-pulse" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="sticky top-0 bg-white/95 backdrop-blur-sm shadow-sm z-10 px-4 py-3">
        <div className="max-w-md mx-auto flex items-center justify-between">
          <button
            onClick={() => navigate(-1)}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-gray-700" />
          </button>
          <h1 className="text-lg font-bold text-gray-800">AI试穿效果</h1>
          <button
            onClick={handleDownload}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <Download className="w-5 h-5 text-gray-700" />
          </button>
        </div>
      </header>

      <div className="max-w-md mx-auto">
        <div className="relative">
          <img
            src={resultUrl}
            alt="试穿效果"
            className="w-full aspect-[3/4] object-cover"
          />
          <div className="absolute bottom-4 left-4 right-4">
            <div className="bg-gradient-to-t from-black/70 to-transparent p-4 rounded-xl">
              <p className="text-white text-sm">
                【待接入真实AI模型】当前为演示效果
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white mt-2 p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium text-gray-700">试穿效果</h3>
            <span className="text-xs text-gray-400">点击重新生成可获得不同效果</span>
          </div>

          <div className="flex space-x-3">
            <button
              onClick={handleRegenerate}
              disabled={isRegenerating}
              className="flex-1 bg-gradient-to-r from-pink-500 to-purple-500 text-white py-3 rounded-xl font-medium flex items-center justify-center space-x-2 hover:from-pink-600 hover:to-purple-600 transition-all disabled:opacity-50"
            >
              <RotateCcw className={`w-5 h-5 ${isRegenerating ? 'animate-spin' : ''}`} />
              <span>{isRegenerating ? '重新生成中...' : '不满意，重新生成'}</span>
            </button>
          </div>

          <div className="mt-4 p-3 bg-gray-50 rounded-xl">
            <p className="text-xs text-gray-500">
              💡 提示：接入真实AI模型后，将根据您上传的数字模特照片和身材数据，生成更精准的试穿效果
            </p>
          </div>
        </div>

        <div className="bg-white mt-2 p-4 mb-20">
          <button
            onClick={() => navigate(-1)}
            className="w-full bg-gray-100 text-gray-700 py-3 rounded-xl font-medium hover:bg-gray-200 transition-colors"
          >
            返回商品详情
          </button>
        </div>
      </div>
    </div>
  );
}

export default TryOnResult;