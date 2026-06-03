import { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Register from './pages/Register';
import PhotoUpload from './pages/PhotoUpload';
import Feed from './pages/Feed';
import ClothingDetail from './pages/ClothingDetail';
import TryOnResult from './pages/TryOnResult';

function App() {
  const [userId, setUserId] = useState(localStorage.getItem('userId') || null);
  const [userProfile, setUserProfile] = useState(null);

  const handleRegister = (user) => {
    setUserId(user.user_id.toString());
    localStorage.setItem('userId', user.user_id.toString());
    setUserProfile(user);
  };

  const handleLogout = () => {
    setUserId(null);
    setUserProfile(null);
    localStorage.removeItem('userId');
  };

  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <Routes>
          <Route 
            path="/register" 
            element={userId ? <Navigate to="/feed" /> : <Register onRegister={handleRegister} />} 
          />
          <Route 
            path="/upload-photos" 
            element={userId ? <PhotoUpload userId={userId} /> : <Navigate to="/register" />} 
          />
          <Route 
            path="/feed" 
            element={userId ? <Feed userId={userId} onLogout={handleLogout} /> : <Navigate to="/register" />} 
          />
          <Route 
            path="/clothing/:id" 
            element={userId ? <ClothingDetail userId={userId} /> : <Navigate to="/register" />} 
          />
          <Route 
            path="/tryon/:id" 
            element={userId ? <TryOnResult userId={userId} /> : <Navigate to="/register" />} 
          />
          <Route path="*" element={<Navigate to={userId ? "/feed" : "/register"} />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;