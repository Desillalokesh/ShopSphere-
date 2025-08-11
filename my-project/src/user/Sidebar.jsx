import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  HomeIcon,
  ShoppingBagIcon,
  ShoppingCartIcon,
  ClipboardDocumentListIcon,
  UserIcon,
  ChatBubbleLeftRightIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';

const Sidebar = ({ user, onClose }) => {
  const location = useLocation();

  const menuItems = [
    {
      name: 'Dashboard',
      href: '/user/dashboard',
      icon: HomeIcon,
      exact: true
    },
    {
      name: 'Products',
      href: '/user/dashboard/products',
      icon: ShoppingBagIcon
    },
    {
      name: 'Cart',
      href: '/user/dashboard/cart',
      icon: ShoppingCartIcon
    },
    {
      name: 'Orders',
      href: '/user/dashboard/orders',
      icon: ClipboardDocumentListIcon
    },
    {
      name: 'Profile',
      href: '/user/dashboard/profile',
      icon: UserIcon
    },
    {
      name: 'Feedback',
      href: '/user/dashboard/feedback',
      icon: ChatBubbleLeftRightIcon
    }
  ];

  const isActive = (href, exact = false) => {
    if (exact) {
      return location.pathname === href;
    }
    return location.pathname.startsWith(href);
  };

  return (
    <div className="w-70 bg-white h-screen shadow-xl border-r border-gray-200 flex flex-col">
      {/* Header */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
              {user?.profile_image ? (
                <img
                  src={user.profile_image}
                  alt="Profile"
                  className="w-10 h-10 rounded-full object-cover"
                />
              ) : (
                <span className="text-white font-semibold text-lg">
                  {user?.first_name?.[0] || user?.username?.[0] || 'U'}
                </span>
              )}
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">
                {user?.first_name || user?.username || 'User'}
              </h3>
              <p className="text-sm text-gray-500">Customer</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="lg:hidden p-1 rounded-md text-gray-400 hover:text-gray-600"
          >
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4">
        <ul className="space-y-2">
          {menuItems.map((item, index) => {
            const Icon = item.icon;
            const active = isActive(item.href, item.exact);
            
            return (
              <motion.li
                key={item.name}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Link
                  to={item.href}
                  onClick={onClose}
                  className={`
                    group flex items-center px-3 py-3 text-sm font-medium rounded-lg transition-all duration-200
                    ${active
                      ? 'bg-blue-50 text-blue-700 border-r-4 border-blue-500'
                      : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                    }
                  `}
                >
                  <Icon 
                    className={`
                      mr-3 h-5 w-5 transition-colors duration-200
                      ${active 
                        ? 'text-blue-500' 
                        : 'text-gray-400 group-hover:text-gray-500'
                      }
                    `} 
                  />
                  {item.name}
                  
                  {/* Active indicator */}
                  {active && (
                    <motion.div
                      layoutId="activeIndicator"
                      className="ml-auto w-2 h-2 bg-blue-500 rounded-full"
                      initial={false}
                      transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    />
                  )}
                </Link>
              </motion.li>
            );
          })}
        </ul>
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-gray-200">
        <div className="text-xs text-gray-500 text-center">
          <p>&copy; 2024 ShopApp</p>
          <p>Version 1.0.0</p>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;