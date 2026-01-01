import React, { useState, useEffect, useRef } from 'react';
import { Search, User, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { LoginModal } from './LoginModal';

interface HeaderNavProps {
  currentPage: string;
  onNavigate: (page: string) => void;
}

export const HeaderNav: React.FC<HeaderNavProps> = ({ currentPage, onNavigate }) => {
  const { user, handleLogout } = useAuth();
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [loginMode, setLoginMode] = useState<'login' | 'register'>('login');
  const [showUserMenu, setShowUserMenu] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  // Close user menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setShowUserMenu(false);
      }
    };

    if (showUserMenu) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showUserMenu]);

  // Menu items for navigation. If the user has an admin role, include an
  // additional item for uploading videos.
  const menuItems = [
    { id: 'home', label: 'Home' },
    { id: 'series', label: 'Series' },
    { id: 'movies', label: 'Movies' },
    { id: 'mylist', label: 'My List' },
    // Only show upload and update options to admins
    ...(user && user.role === 'admin'
      ? [
          { id: 'upload', label: 'Upload' },
          { id: 'update', label: 'Update' },
        ]
      : []),
  ];

  const handleLoginClick = () => {
    setLoginMode('login');
    setShowLoginModal(true);
  };

  const handleRegisterClick = () => {
    setLoginMode('register');
    setShowLoginModal(true);
  };

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 bg-gradient-to-b from-black/90 to-transparent">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <div className="flex items-center gap-8">
              <h1 className="text-[#E50914] cursor-pointer" onClick={() => onNavigate('home')}>
                STREAMFLIX
              </h1>

              {/* Menu Navigation - Desktop */}
              <nav className="hidden md:flex items-center gap-6">
                {menuItems.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => onNavigate(item.id)}
                    className={`text-sm transition-colors ${
                      currentPage === item.id
                        ? 'text-white'
                        : 'text-gray-400 hover:text-gray-200'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </nav>
            </div>

            {/* Right Side Actions */}
            <div className="flex items-center gap-4">
              {/* Search Icon */}
              <button
                className="text-white hover:text-gray-300 transition-colors"
                onClick={() => onNavigate('search')}
              >
                <Search className="w-5 h-5" />
              </button>

              {/* Auth Buttons / User Menu */}
              {user ? (
                <div className="relative" ref={userMenuRef}>
                  <button
                    onClick={() => setShowUserMenu(!showUserMenu)}
                    className="flex items-center gap-2 text-white hover:text-gray-300 transition-colors"
                  >
                    {user.photoURL ? (
                      <img
                        src={user.photoURL}
                        alt={user.displayName || 'User'}
                        className="w-8 h-8 rounded"
                      />
                    ) : (
                      <div className="w-8 h-8 rounded bg-[#E50914] flex items-center justify-center">
                        <User className="w-5 h-5" />
                      </div>
                    )}
                  </button>

                  {/* User Dropdown */}
                  {showUserMenu && (
                    <div className="absolute right-0 top-full mt-2 w-48 bg-black/95 border border-gray-800 rounded shadow-lg">
                      <div className="p-3 border-b border-gray-800">
                        <p className="text-sm text-white">{user.displayName || user.email}</p>
                        <p className="text-xs text-gray-400">{user.email}</p>
                      </div>
                      <button
                        onClick={async () => {
                          await handleLogout();
                          setShowUserMenu(false);
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 text-sm text-white hover:bg-gray-800 transition-colors"
                      >
                        <LogOut className="w-4 h-4" />
                        Logout
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <button
                    onClick={handleLoginClick}
                    className="text-sm text-white hover:text-gray-300 transition-colors"
                  >
                    Login
                  </button>
                  <button
                    onClick={handleRegisterClick}
                    className="text-sm bg-[#E50914] text-white px-4 py-2 rounded hover:bg-[#c11119] transition-colors"
                  >
                    Register
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Mobile Menu */}
          <nav className="md:hidden flex items-center gap-4 mt-4 overflow-x-auto">
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`text-sm whitespace-nowrap transition-colors ${
                  currentPage === item.id
                    ? 'text-white'
                    : 'text-gray-400 hover:text-gray-200'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      {/* Login/Register Modal */}
      <LoginModal
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
        mode={loginMode}
        onSwitchMode={() => setLoginMode(loginMode === 'login' ? 'register' : 'login')}
      />
    </>
  );
};