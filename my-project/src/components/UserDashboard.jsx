import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from'../user/Navbar';
import Sidebar from'../user/Sidebar';
import Home from'../user/Home';
import Products from'../user/Products';
import ProductDetail from'../user/ProductDetail';
import Cart from'../user/Cart';
import Orders from'../user/Orders';
import OrderDetail from'../user/OrderDetail';
import Profile from'../user/Profile';
import Feedback from '../user/Feedback';
import apiService from '../services/apiService';

const UserDashboard = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    const userData = apiService.getUserData();
    setUser(userData);
    fetchCartCount();
  }, []);

  const fetchCartCount = async () => {
    try {
      const response = await apiService.getCart();
      if (response.success) {
        setCartCount(response.data.total_items || 0);
      }
    } catch (error) {
      console.error('Error fetching cart count:', error);
    }
  };

  const updateCartCount = () => {
    fetchCartCount();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <Navbar 
        user={user} 
        cartCount={cartCount}
        onMenuClick={() => setSidebarOpen(!sidebarOpen)} 
      />

      <div className="flex">
        {/* Sidebar */}
        <AnimatePresence>
          {sidebarOpen && (
            <motion.div
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className="fixed inset-y-0 left-0 z-50 lg:relative lg:z-auto"
            >
              <Sidebar 
                user={user} 
                onClose={() => setSidebarOpen(false)} 
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Overlay for mobile */}
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          />
        )}

        {/* Main Content */}
        <div className="flex-1 min-h-screen">
          <motion.main
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="p-4 lg:p-8"
          >
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/products" element={<Products updateCartCount={updateCartCount} />} />
              <Route path="/products/:id" element={<ProductDetail updateCartCount={updateCartCount} />} />
              <Route path="/cart" element={<Cart updateCartCount={updateCartCount} />} />
              <Route path="/orders" element={<Orders />} />
              <Route path="/orders/:id" element={<OrderDetail />} />
              <Route path="/profile" element={<Profile user={user} setUser={setUser} />} />
              <Route path="/feedback" element={<Feedback />} />
              <Route path="*" element={<Navigate to="/user/dashboard" replace />} />
            </Routes>
          </motion.main>
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;