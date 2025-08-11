import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { toast } from 'react-hot-toast';
import {
  ShoppingBagIcon,
  ShoppingCartIcon,
  ClipboardDocumentListIcon,
  StarIcon,
  ArrowRightIcon,
  EyeIcon
} from '@heroicons/react/24/outline';
import apiService from '../services/apiService';

const Home = () => {
  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState({
    recentOrders: [],
    featuredProducts: [],
    carousel: [],
    stats: {
      totalOrders: 0,
      cartItems: 0,
      pendingOrders: 0
    }
  });

  useEffect(() => {
    fetchDashboardData();
  }, []);

 const fetchDashboardData = async () => {
  try {
    setLoading(true);
    
    // Fetch multiple data sources
    const [ordersResponse, productsResponse, carouselResponse, cartResponse] = await Promise.all([
      apiService.getOrders(),
      apiService.getProducts({ limit: 6 }),
      apiService.getCarousel(),
      apiService.getCart()
    ]);

    console.log('API Responses:', {
      orders: ordersResponse,
      products: productsResponse,
      carousel: carouselResponse,
      cart: cartResponse
    });

    // Helper function to safely get array from response
    const getArrayFromResponse = (response, fallback = []) => {
      if (!response.success) return fallback;
      
      // If data is already an array
      if (Array.isArray(response.data)) {
        return response.data;
      }
      
      // If data has a results property (pagination)
      if (response.data && Array.isArray(response.data.results)) {
        return response.data.results;
      }
      
      // If data has items property
      if (response.data && Array.isArray(response.data.items)) {
        return response.data.items;
      }
      
      // If data has products property
      if (response.data && Array.isArray(response.data.products)) {
        return response.data.products;
      }
      
      return fallback;
    };

    // Get arrays safely
    const orders = getArrayFromResponse(ordersResponse);
    const products = getArrayFromResponse(productsResponse);
    const carousel = getArrayFromResponse(carouselResponse);

    // Handle cart response (might have different structure)
    let cartItems = 0;
    if (cartResponse.success && cartResponse.data) {
      if (typeof cartResponse.data.total_items === 'number') {
        cartItems = cartResponse.data.total_items;
      } else if (Array.isArray(cartResponse.data.items)) {
        cartItems = cartResponse.data.items.length;
      } else if (Array.isArray(cartResponse.data)) {
        cartItems = cartResponse.data.length;
      }
    }

    const data = {
      recentOrders: orders.slice(0, 5),
      featuredProducts: products.slice(0, 6),
      carousel: carousel.slice(0, 3),
      stats: {
        totalOrders: orders.length,
        cartItems: cartItems,
        pendingOrders: orders.filter(order => order.status === 'pending').length
      }
    };

    setDashboardData(data);
  } catch (error) {
    console.error('Error fetching dashboard data:', error);
    toast.error('Failed to load dashboard data');
    
    // Set empty data on error to prevent further crashes
    setDashboardData({
      recentOrders: [],
      featuredProducts: [],
      carousel: [],
      stats: {
        totalOrders: 0,
        cartItems: 0,
        pendingOrders: 0
      }
    });
  } finally {
    setLoading(false);
  }
};

  const statsCards = [
    {
      title: 'Total Orders',
      value: dashboardData.stats.totalOrders,
      icon: ClipboardDocumentListIcon,
      color: 'blue',
      href: '/user/dashboard/orders'
    },
    {
      title: 'Cart Items',
      value: dashboardData.stats.cartItems,
      icon: ShoppingCartIcon,
      color: 'green',
      href: '/user/dashboard/cart'
    },
    {
      title: 'Pending Orders',
      value: dashboardData.stats.pendingOrders,
      icon: ClipboardDocumentListIcon,
      color: 'yellow',
      href: '/user/dashboard/orders'
    }
  ];

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      confirmed: 'bg-blue-100 text-blue-800',
      processing: 'bg-purple-100 text-purple-800',
      shipped: 'bg-indigo-100 text-indigo-800',
      delivered: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800',
      returned: 'bg-gray-100 text-gray-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl p-8 text-white"
      >
        <h1 className="text-3xl font-bold mb-2">
          Welcome back! 👋
        </h1>
        <p className="text-blue-100 text-lg">
          Ready to discover amazing products today?
        </p>
      </motion.div>

      {/* Carousel Section */}
      {dashboardData.carousel.length > 0 && (
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-2xl shadow-sm overflow-hidden"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-6">
            {dashboardData.carousel.map((item, index) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.1 }}
                className="relative group overflow-hidden rounded-xl"
              >
                <div className="aspect-w-16 aspect-h-9">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                  <div className="absolute bottom-4 left-4 right-4">
                    <h3 className="text-white font-semibold text-lg mb-1">
                      {item.title}
                    </h3>
                    {item.description && (
                      <p className="text-gray-300 text-sm">
                        {item.description}
                      </p>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.section>
      )}

      {/* Stats Cards */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="grid grid-cols-1 md:grid-cols-3 gap-6"
      >
        {statsCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <Link
              key={stat.title}
              to={stat.href}
              className="group"
            >
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className={`
                  bg-white rounded-2xl p-6 shadow-sm border border-gray-100 
                  group-hover:shadow-md transition-all duration-300
                  group-hover:-translate-y-1
                `}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm font-medium">
                      {stat.title}
                    </p>
                    <p className="text-3xl font-bold text-gray-900 mt-1">
                      {stat.value}
                    </p>
                  </div>
                  <div className={`
                    p-3 rounded-xl
                    ${stat.color === 'blue' ? 'bg-blue-100' : ''}
                    ${stat.color === 'green' ? 'bg-green-100' : ''}
                    ${stat.color === 'yellow' ? 'bg-yellow-100' : ''}
                  `}>
                    <Icon className={`
                      h-6 w-6
                      ${stat.color === 'blue' ? 'text-blue-600' : ''}
                      ${stat.color === 'green' ? 'text-green-600' : ''}
                      ${stat.color === 'yellow' ? 'text-yellow-600' : ''}
                    `} />
                  </div>
                </div>
              </motion.div>
            </Link>
          );
        })}
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Orders */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}  
          className="bg-white rounded-2xl shadow-sm border border-gray-100"
        >
          <div className="p-6 border-b border-gray-100">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-gray-900">
                Recent Orders
              </h2>
              <Link
                to="/user/dashboard/orders"
                className="text-blue-600 hover:text-blue-700 text-sm font-medium flex items-center space-x-1"
              >
                <span>View All</span>
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
            </div>
          </div>
          
          <div className="p-6">
            {dashboardData.recentOrders.length > 0 ? (
              <div className="space-y-4">
                {dashboardData.recentOrders.map((order) => (
                  <div
                    key={order.id}
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-xl"
                  >
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">
                        Order #{order.order_number}
                      </p>
                      <p className="text-sm text-gray-500">
                        ${order.total_amount}
                      </p>
                    </div>
                    <div className="flex items-center space-x-3">
                      <span className={`
                        px-3 py-1 rounded-full text-xs font-medium
                        ${getStatusColor(order.status)}
                      `}>
                        {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                      </span>
                      <Link
                        to={`/user/dashboard/orders/${order.id}`}
                        className="text-blue-600 hover:text-blue-700"
                      >
                        <EyeIcon className="h-5 w-5" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <ClipboardDocumentListIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">No orders yet</p>
                <Link
                  to="/user/dashboard/products"
                  className="text-blue-600 hover:text-blue-700 text-sm font-medium mt-2 inline-block"
                >
                  Start Shopping
                </Link>
              </div>
            )}
          </div>
        </motion.div>

        {/* Featured Products */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white rounded-2xl shadow-sm border border-gray-100"
        >
          <div className="p-6 border-b border-gray-100">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-gray-900">
                Featured Products
              </h2>
              <Link
                to="/user/dashboard/products"
                className="text-blue-600 hover:text-blue-700 text-sm font-medium flex items-center space-x-1"
              >
                <span>View All</span>
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
            </div>
          </div>
          
          <div className="p-6">
            {dashboardData.featuredProducts.length > 0 ? (
              <div className="grid grid-cols-2 gap-4">
                {dashboardData.featuredProducts.slice(0, 4).map((product) => (
                  <Link
                    key={product.id}
                    to={`/user/dashboard/products/${product.id}`}
                    className="group"
                  >
                    <div className="bg-gray-50 rounded-xl p-4 group-hover:bg-gray-100 transition-colors">
                      <div className="aspect-square mb-3 overflow-hidden rounded-lg">
                        <img
                          src={product.image || '/api/placeholder/150/150'}
                          alt={product.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                      <h3 className="font-medium text-gray-900 text-sm mb-1 line-clamp-2">
                        {product.name}
                      </h3>
                      <div className="flex items-center justify-between">
                        <span className="text-blue-600 font-semibold text-sm">
                          ${product.discounted_price}
                        </span>
                        {product.discount > 0 && (
                          <span className="text-xs text-gray-500 line-through">
                            ${product.price}
                          </span>
                        )}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <ShoppingBagIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">No products available</p>
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6"
      >
        <h2 className="text-xl font-semibold text-gray-900 mb-6">
          Quick Actions
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Link
            to="/user/dashboard/products"
            className="group flex flex-col items-center p-4 rounded-xl hover:bg-blue-50 transition-colors"
          >
            <div className="p-3 bg-blue-100 rounded-xl group-hover:bg-blue-200 transition-colors mb-3">
              <ShoppingBagIcon className="h-6 w-6 text-blue-600" />
            </div>
            <span className="text-sm font-medium text-gray-900">
              Browse Products
            </span>
          </Link>
          
          <Link
            to="/user/dashboard/cart"
            className="group flex flex-col items-center p-4 rounded-xl hover:bg-green-50 transition-colors"
          >
            <div className="p-3 bg-green-100 rounded-xl group-hover:bg-green-200 transition-colors mb-3">
              <ShoppingCartIcon className="h-6 w-6 text-green-600" />
            </div>
            <span className="text-sm font-medium text-gray-900">
              View Cart
            </span>
          </Link>
          
          <Link
            to="/user/dashboard/orders"
            className="group flex flex-col items-center p-4 rounded-xl hover:bg-purple-50 transition-colors"
          >
            <div className="p-3 bg-purple-100 rounded-xl group-hover:bg-purple-200 transition-colors mb-3">
              <ClipboardDocumentListIcon className="h-6 w-6 text-purple-600" />
            </div>
            <span className="text-sm font-medium text-gray-900">
              My Orders
            </span>
          </Link>
          
          <Link
            to="/user/dashboard/feedback"
            className="group flex flex-col items-center p-4 rounded-xl hover:bg-yellow-50 transition-colors"
          >
            <div className="p-3 bg-yellow-100 rounded-xl group-hover:bg-yellow-200 transition-colors mb-3">
              <StarIcon className="h-6 w-6 text-yellow-600" />
            </div>
            <span className="text-sm font-medium text-gray-900">
              Feedback
            </span>
          </Link>
        </div>
      </motion.div>
    </div>
  );
};

export default Home;