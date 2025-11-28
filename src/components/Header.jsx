import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Header = ({ onMenuClick }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showDropdown, setShowDropdown] = useState(false);

  const userName = user?.fullName || user?.name || user?.email || 'User';
  const userInitials = userName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2) || 'U';

  const handleLogout = async () => {
    await logout();
    setShowDropdown(false);
    navigate('/sign-in');
  };

  return (
    <header className="h-20 flex items-center justify-between px-4 md:px-8 bg-white border-b border-gray-100">
      {/* Mobile Menu Button */}
      <button
        onClick={onMenuClick}
        className="md:hidden p-2 text-gray-600 hover:text-gray-900"
      >
        <i className="fas fa-bars text-xl"></i>
      </button>

      <h1 className="text-xl md:text-2xl font-bold text-gray-800">Dashboard</h1>

      <div className="flex items-center gap-4 md:gap-6">
        <button className="text-gray-400 hover:text-gray-600 hidden sm:block">
          <i className="fas fa-magnifying-glass text-lg"></i>
        </button>
        <button className="text-gray-400 hover:text-gray-600 relative">
          <i className="fas fa-bell text-lg"></i>
          <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
        </button>

        <div className="bg-gray1 flex items-center gap-2 md:gap-3 pl-2 md:pl-4 border-l border-gray-100 relative">
          <div className="w-8 h-8 md:w-10 md:h-10 rounded-full overflow-hidden border border-gray-200">
            {user?.avatar || user?.image ? (
              <img src={user.avatar || user.image} alt="User Profile" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-teal-400 to-teal-600 flex items-center justify-center text-white font-bold text-xs md:text-sm">
                {userInitials}
              </div>
            )}
          </div>
          <div className="hidden sm:block text-sm">
            <p className="font-bold text-gray-800">{userName}</p>
          </div>
          <i
            className="fas fa-chevron-down text-sm cursor-pointer text-gray-600"
            onClick={() => setShowDropdown(!showDropdown)}
          ></i>
          {showDropdown && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setShowDropdown(false)}></div>
              <div className="absolute right-0 md:right-8 top-20 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-20">
                <button
                  onClick={handleLogout}
                  className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors"
                >
                  Logout
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
