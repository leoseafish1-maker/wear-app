import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Camera, X, Upload, Check } from 'lucide-react';

function PhotoUpload({ userId }) {
  const navigate = useNavigate();
  const [photos, setPhotos] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploaded, setUploaded] = useState(false);
  const fileInputRef = useRef(null);

  const photoTypes = [
    { id: 'front', label: '正面全身照', placeholder: '请上传正面全身照' },
    { id: 'side', label: '侧面全身照', placeholder: '请上传侧面全身照' },
    { id: 'back', label: '背面全身照', placeholder: '请上传背面全身照' },
    { id: 'extra1', label: '其他角度1', placeholder: '可选' },
    { id: 'extra2', label: '其他角度2', placeholder: '可选' }
  ];

  const handleFileChange = (e, index) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const newPhotos = [...photos];
        newPhotos[index] = {
          file,
          preview: event.target.result,
          type: photoTypes[index].id
        };
        setPhotos(newPhotos);
      };
      reader.readAsDataURL(file);
    }
  };

  const removePhoto = (index) => {
    const newPhotos = [...photos];
    newPhotos[index] = null;
    setPhotos(newPhotos);
  };

  const handleSubmit = async () => {
    const validPhotos = photos.filter(p => p !== null);
    if (validPhotos.length === 0) {
      alert('请至少上传一张照片');
      return;
    }

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append('user_id', userId);
      validPhotos.forEach((photo) => {
        formData.append('files', photo.file);
      });

      await axios.post('/api/upload-photos', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      setUploaded(true);
      setTimeout(() => {
        navigate('/feed');
      }, 2000);
    } catch (error) {
      console.error('上传失败:', error);
      alert('上传失败，请重试');
    } finally {
      setIsUploading(false);
    }
  };

  const handleSkip = () => {
    navigate('/feed');
  };

  if (uploaded) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Check className="w-10 h-10 text-green-500" />
          </div>
          <h2 className="text-xl font-bold text-gray-800 mb-2">上传成功</h2>
          <p className="text-gray-500">正在跳转至首页...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50 p-4">
      <div className="max-w-md mx-auto">
        <div className="text-center mb-6">
          <h1 className="text-xl font-bold text-gray-800">上传您的照片</h1>
          <p className="text-gray-500 text-sm mt-1">用于创建您的数字模特</p>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-4 mb-4">
          <div className="space-y-3">
            {photoTypes.map((photoType, index) => (
              <div key={photoType.id} className="relative">
                <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-200 rounded-xl cursor-pointer hover:border-pink-400 hover:bg-pink-50 transition-all">
                  {photos[index] ? (
                    <div className="relative w-full h-full">
                      <img
                        src={photos[index].preview}
                        alt={photoType.label}
                        className="w-full h-full object-cover rounded-lg"
                      />
                      <button
                        onClick={() => removePhoto(index)}
                        className="absolute top-2 right-2 w-6 h-6 bg-black bg-opacity-50 rounded-full flex items-center justify-center text-white hover:bg-opacity-75 transition-all"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <div className="text-center p-4">
                      <Camera className="w-10 h-10 text-gray-400 mx-auto mb-2" />
                      <p className="text-sm text-gray-500">{photoType.label}</p>
                      <p className="text-xs text-gray-400">{photoType.placeholder}</p>
                    </div>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFileChange(e, index)}
                    className="hidden"
                  />
                </label>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <button
            onClick={handleSubmit}
            disabled={isUploading}
            className="w-full bg-gradient-to-r from-pink-500 to-purple-500 text-white py-3 px-6 rounded-xl font-medium hover:from-pink-600 hover:to-purple-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
          >
            <Upload className="w-5 h-5" />
            <span>{isUploading ? '上传中...' : '确认上传'}</span>
          </button>
          <button
            onClick={handleSkip}
            className="w-full bg-white text-gray-600 py-3 px-6 rounded-xl font-medium border border-gray-200 hover:bg-gray-50 transition-all"
          >
            跳过，稍后上传
          </button>
        </div>
      </div>
    </div>
  );
}

export default PhotoUpload;