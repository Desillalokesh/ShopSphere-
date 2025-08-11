import React, { useState, useEffect } from 'react';
import { Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  LayoutDashboard, 
  Package, 
  Users, 
  ShoppingCart, 
  MessageSquare, 
  Image, 
  FolderOpen, 
  BarChart3,
  Settings,
  LogOut,
  Menu,
  X
} from 'lucide-react';
import toast from 'react-hot-toast';
import apiService from '../services/apiService';

// Import admin components
import AdminOverview from'../admin/AdminOverview';
import ProductManagement from'../admin/ProductManagement';
import CategoryManagement from'../admin/CategoryManagement';
import UserManagement from'../admin/UserManagement';
import OrderManagement from'../admin/OrderManagement';
import FeedbackManagement from'../admin/FeedbackManagement';
import CarouselManagement from'../admin/CarouselManagement';
import AdminSettings from'../admin/AdminSettings';

const AdminDashboard = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const location = useLocation();

  const navItems = [
    { path: '/admin/dashboard', name: 'Overview', icon: LayoutDashboard, exact: true },
    { path: '/admin/dashboard/products', name: 'Products', icon: Package },
    { path: '/admin/dashboard/categories', name: 'Categories', icon: FolderOpen },
    { path: '/admin/dashboard/users', name: 'Users', icon: Users },
    { path: '/admin/dashboard/orders', name: 'Orders', icon: ShoppingCart },
    { path: '/admin/dashboard/feedback', name: 'Feedback', icon: MessageSquare },
    { path: '/admin/dashboard/carousel', name: 'Carousel', icon: Image },
    { path: '/admin/dashboard/settings', name: 'Settings', icon: Settings }
  ];

  const handleLogout = async () => {
    try {
      setIsLoading(true);
      const response = await apiService.logout();
      
      if (response.success) {
        toast.success('Logged out successfully');
        window.location.href = '/login';
      } else {
        toast.error(response.error || 'Logout failed');
      }
    } catch (error) {
      toast.error('Logout failed');
      console.error('Logout error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const isActiveRoute = (path, exact = false) => {
    if (exact) {
      return location.pathname === path;
    }
    return location.pathname.startsWith(path);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Sidebar */}
      <motion.div
        animate={{ width: isSidebarOpen ? '16rem' : '4rem' }}
        className="fixed left-0 top-0 h-full bg-white shadow-lg border-r z-50"
      >
        <div className="p-4">
          {/* Logo and Toggle */}
          <div className="flex items-center justify-between mb-8">
            <AnimatePresence>
              {isSidebarOpen && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex items-center space-x-2"
                >
                  <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                    <span className="text-white font-bold text-sm">A</span>
                  </div>
                  <span className="font-bold text-xl text-gray-800">Admin</span>
                </motion.div>
              )}
            </AnimatePresence>
            
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>

          {/* Navigation */}
          <nav className="space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = isActiveRoute(item.path, item.exact);
              
              return (
                <motion.a
                  key={item.path}
                  href={item.path}
                  className={`flex items-center space-x-3 px-3 py-3 rounded-lg transition-all duration-200 ${
                    isActive
                      ? 'bg-blue-100 text-blue-700 border-r-2 border-blue-700'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                  }`}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Icon size={20} />
                  <AnimatePresence>
                    {isSidebarOpen && (
                      <motion.span
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -10 }}
                        className="font-medium"
                      >
                        {item.name}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </motion.a>
              );
            })}
          </nav>
        </div>

        {/* Logout Button */}
        <div className="absolute bottom-4 left-4 right-4">
          <motion.button
            onClick={handleLogout}
            disabled={isLoading}
            className="flex items-center space-x-3 w-full px-3 py-3 rounded-lg text-red-600 hover:text-red-700 hover:bg-red-50 transition-all duration-200 disabled:opacity-50"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <LogOut size={20} />
            <AnimatePresence>
              {isSidebarOpen && (
                <motion.span
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="font-medium"
                >
                  {isLoading ? 'Logging out...' : 'Logout'}
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
        </div>
      </motion.div>

      {/* Main Content */}
      <motion.div
        animate={{ marginLeft: isSidebarOpen ? '16rem' : '4rem' }}
        className="min-h-screen"
      >
        <div className="p-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.2 }}
            >
              <Routes>
                <Route path="/" element={<AdminOverview />} />
                <Route path="/products/*" element={<ProductManagement />} />
                <Route path="/categories/*" element={<CategoryManagement />} />
                <Route path="/users/*" element={<UserManagement />} />
                <Route path="/orders/*" element={<OrderManagement />} />
                <Route path="/feedback/*" element={<FeedbackManagement />} />
                <Route path="/carousel/*" element={<CarouselManagement />} />
                <Route path="/settings" element={<AdminSettings />} />
                <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
              </Routes>
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
};

export default AdminDashboard;