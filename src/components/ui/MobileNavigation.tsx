import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Home, History, Video as VideoCall, Info, Settings, Menu, X } from 'lucide-react';
import { useAppSelector } from '../../store';
import { KeyboardNavigation, AriaUtils, TouchAccessibility } from '../../utils/accessibility';

interface MobileNavigationProps {
  onSettingsClick?: () => void;
  onHistoryClick?: () => void;
}

export const MobileNavigation: React.FC<MobileNavigationProps> = ({
  onSettingsClick,
  onHistoryClick,
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated } = useAppSelector(state => state.user);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const navigationItems = [
    {
      id: 'home',
      label: 'Dashboard',
      icon: Home,
      path: '/dashboard',
      requiresAuth: true,
    },
    {
      id: 'video-chat',
      label: 'Video Chat',
      icon: VideoCall,
      path: '/video-chat',
      requiresAuth: true,
    },
    {
      id: 'history',
      label: 'Translation History',
      icon: History,
      onClick: onHistoryClick,
      requiresAuth: true,
    },
    {
      id: 'about',
      label: 'About',
      icon: Info,
      path: '/about',
      requiresAuth: false,
    },
    {
      id: 'settings',
      label: 'Settings',
      icon: Settings,
      onClick: onSettingsClick,
      requiresAuth: true,
    },
  ];

  const visibleItems = navigationItems.filter(item => !item.requiresAuth || isAuthenticated);

  const handleNavigation = (item: typeof navigationItems[0]) => {
    if (item.onClick) {
      item.onClick();
    } else if (item.path) {
      navigate(item.path);
    }
    setIsMenuOpen(false);

    // Announce navigation for screen readers
    AriaUtils.updateLiveRegion(
      'navigation-announcer',
      `Navigated to ${item.label}`,
      'polite'
    );
  };

  const isActivePath = (path?: string) => {
    if (!path) return false;
    return location.pathname === path;
  };

  // Bottom navigation for larger mobile screens (phones in landscape, small tablets)
  const BottomNavigation = () => (
    <nav
      className="fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 z-40 md:hidden"
      role="navigation"
      aria-label="Main navigation"
    >
      <div className="flex items-center justify-around py-2">
        {visibleItems.slice(0, 4).map((item) => {
          const Icon = item.icon;
          const isActive = isActivePath(item.path);

          return (
            <button
              key={item.id}
              onClick={() => handleNavigation(item)}
              className={`flex flex-col items-center justify-center p-2 min-h-[44px] min-w-[44px] rounded-lg transition-colors ${
                isActive
                  ? 'text-blue-600 bg-blue-50 dark:bg-blue-900/20 dark:text-blue-400'
                  : 'text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100 hover:bg-gray-50 dark:hover:bg-gray-700'
              }`}
              aria-label={item.label}
              aria-current={isActive ? 'page' : undefined}
            >
              <Icon className="h-5 w-5 mb-1" aria-hidden="true" />
              <span className="text-xs">{item.label}</span>
            </button>
          );
        })}

        {/* Menu button for additional items */}
        {visibleItems.length > 4 && (
          <button
            onClick={() => setIsMenuOpen(true)}
            className="flex flex-col items-center justify-center p-2 min-h-[44px] min-w-[44px] rounded-lg text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            aria-label="More options"
            aria-expanded={isMenuOpen}
          >
            <Menu className="h-5 w-5 mb-1" aria-hidden="true" />
            <span className="text-xs">More</span>
          </button>
        )}
      </div>
    </nav>
  );

  // Hamburger menu for smaller screens
  const HamburgerMenu = () => (
    <>
      {/* Menu trigger button */}
      <button
        onClick={() => setIsMenuOpen(true)}
        className="fixed top-4 left-4 z-50 p-3 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 sm:hidden"
        aria-label="Open navigation menu"
        aria-expanded={isMenuOpen}
      >
        <Menu className="h-6 w-6 text-gray-700 dark:text-gray-300" aria-hidden="true" />
      </button>

      {/* Full screen overlay menu */}
      {isMenuOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-50 sm:hidden"
          onClick={() => setIsMenuOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="mobile-menu-title"
        >
          <div
            className="bg-white dark:bg-gray-800 w-64 h-full shadow-xl transform transition-transform duration-300 ease-in-out"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Menu header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
              <h2 id="mobile-menu-title" className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                Navigation
              </h2>
              <button
                onClick={() => setIsMenuOpen(false)}
                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                aria-label="Close navigation menu"
              >
                <X className="h-5 w-5 text-gray-500 dark:text-gray-400" aria-hidden="true" />
              </button>
            </div>

            {/* Menu items */}
            <nav className="p-4" role="navigation" aria-label="Mobile navigation">
              <ul className="space-y-2">
                {visibleItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = isActivePath(item.path);

                  return (
                    <li key={item.id}>
                      <button
                        onClick={() => handleNavigation(item)}
                        className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors text-left ${
                          isActive
                            ? 'bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400'
                            : 'text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-700'
                        }`}
                        aria-current={isActive ? 'page' : undefined}
                      >
                        <Icon className="h-5 w-5 flex-shrink-0" aria-hidden="true" />
                        <span className="font-medium">{item.label}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </div>
        </div>
      )}
    </>
  );

  // Don't render anything if user is not authenticated and on login/signup pages
  if (!isAuthenticated && (location.pathname === '/login' || location.pathname === '/signup')) {
    return null;
  }

  return (
    <>
      {/* Bottom navigation for landscape phones and small tablets */}
      <BottomNavigation />

      {/* Hamburger menu for very small screens */}
      <HamburgerMenu />

      {/* Screen reader live region for navigation announcements */}
      <div
        id="navigation-announcer"
        className="sr-only"
        aria-live="polite"
        aria-atomic="true"
      />
    </>
  );
};