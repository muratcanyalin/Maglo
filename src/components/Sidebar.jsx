import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Sidebar = ({ isOpen, onClose }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();

  const menuItems = [
    { path: '/dashboard', label: 'Dashboard', icon: 'fa-house' },
    { path: '/transactions', label: 'Transactions', icon: 'fa-chart-line' },
    { path: '/invoices', label: 'Invoices', icon: 'fa-file-invoice' },
    { path: '/wallets', label: 'My Wallets', icon: 'fa-wallet' },
    { path: '/settings', label: 'Settings', icon: 'fa-gear' },
  ];

  const isActive = (path) => {
    return location.pathname === path;
  };

  const handleLogout = async () => {
    await logout(); 
    navigate('/sign-in');
  };

  const handleLinkClick = () => {
    if (onClose) {
      onClose();
    }
  };

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
          onClick={onClose}
        ></div>
      )}

      {/* Sidebar */}
      <aside
        className={`w-64 flex-shrink-0 flex flex-col bg-white border-r border-gray-50 h-screen fixed left-0 top-0 p-6 z-50 transition-transform duration-300 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } md:translate-x-0 md:static md:z-20`}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 mb-10 px-2">
        <img
            src="images/logo.png" alt="" />
        </div>

        {/* Navigation */}
        <nav className="space-y-2 flex-1">
          {menuItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              onClick={handleLinkClick}
              className={`flex items-center gap-4 px-4 py-3 rounded-2xl font-medium transition-colors ${
                isActive(item.path)
                  ? 'bg-[#dbfb5d] text-gray-900 shadow-sm'
                  : 'text-gray-400 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              <i className={`fas ${item.icon} w-5 h-5 ${isActive(item.path) ? 'text-gray-900' : ''}`}></i>
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Sidebar Footer */}
        <div className="mt-auto pt-6 px-2">
          <div
            onClick={handleLogout}
            className="flex items-center gap-3 text-gray-400 text-sm cursor-pointer hover:text-gray-600"
          >
            <i className="fas fa-right-from-bracket w-5 h-5"></i>
            <span>Logout</span>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
