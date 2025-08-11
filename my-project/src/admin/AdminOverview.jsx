import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Users, 
  Package, 
  ShoppingCart, 
  DollarSign, 
  TrendingUp, 
  TrendingDown,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,FolderOpen
} from 'lucide-react';
import apiService from '../services/apiService';
import toast from 'react-hot-toast';

const AdminOverview = () => {
  const [dashboardData, setDashboardData] = useState({
    total_users: 0,
    total_products: 0,
    total_categories: 0,
    total_orders: 0,
    pending_orders: 0,
    delivered_orders: 0,
    cancelled_orders: 0,
    unread_feedbacks: 0,
    recent_orders: [],
    recent_users: []
  });
  const [statistics, setStatistics] = useState({
    orders: { total: 0, this_month: 0, last_month: 0 },
    revenue: { total: 0, this_month: 0 },
    users: { total: 0, this_month: 0 },
    products: { total: 0, out_of_stock: 0 },
    order_status_distribution: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
    fetchStatistics();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await apiService.getAdminDashboard();
      if (response.success) {
        setDashboardData(response.data);
      } else {
        toast.error('Failed to fetch dashboard data');
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      toast.error('Error loading dashboard data');
    }
  };

  const fetchStatistics = async () => {
    try {
      const response = await apiService.getAdminStatistics();
      if (response.success) {
        setStatistics(response.data);
      } else {
        toast.error('Failed to fetch statistics');
      }
    } catch (error) {
      console.error('Error fetching statistics:', error);
      toast.error('Error loading statistics');
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({ title, value, icon: Icon, color, trend }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-lg shadow-sm border p-6"
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
          {trend && (
            <div className={`flex items-center text-sm ${trend.positive ? 'text-green-600' : 'text-red-600'}`}>
              {trend.positive ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
              <span className="ml-1">{trend.value}%</span>
            </div>
          )}
        </div>
        <div className={`p-3 rounded-full ${color}`}>
          <Icon size={24} className="text-white" />
        </div>
      </div>
    </motion.div>
  );

  const calculateTrend = (current, previous) => {
    if (previous === 0) return null;
    const change = ((current - previous) / previous) * 100;
    return {
      positive: change >= 0,
      value: Math.abs(change).toFixed(1)
    };
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard Overview</h1>
          <p className="text-gray-600">Welcome back! Here's what's happening with your store.</p>
        </div>
        <button
          onClick={() => {
            fetchDashboardData();
            fetchStatistics();
          }}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          Refresh
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Users"
          value={statistics.users.total}
          icon={Users}
          color="bg-blue-500"
          trend={calculateTrend(statistics.users.this_month, statistics.users.total - statistics.users.this_month)}
        />
        <StatCard
          title="Total Products"
          value={statistics.products.total}
          icon={Package}
          color="bg-green-500"
        />
        <StatCard
          title="Total Orders"
          value={statistics.orders.total}
          icon={ShoppingCart}
          color="bg-purple-500"
          trend={calculateTrend(statistics.orders.this_month, statistics.orders.last_month)}
        />
        <StatCard
          title="Total Revenue"
          value={`$${statistics.revenue.total}`}
          icon={DollarSign}
          color="bg-yellow-500"
        />
      </div>

      {/* Order Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Pending Orders"
          value={dashboardData.pending_orders}
          icon={Clock}
          color="bg-orange-500"
        />
        <StatCard
          title="Delivered Orders"
          value={dashboardData.delivered_orders}
          icon={CheckCircle}
          color="bg-green-500"
        />
        <StatCard
          title="Cancelled Orders"
          value={dashboardData.cancelled_orders}
          icon={XCircle}
          color="bg-red-500"
        />
        <StatCard
          title="Unread Feedback"
          value={dashboardData.unread_feedbacks}
          icon={AlertCircle}
          color="bg-indigo-500"
        />
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Orders */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white rounded-lg shadow-sm border"
        >
          <div className="p-6 border-b">
            <h3 className="text-lg font-semibold text-gray-900">Recent Orders</h3>
          </div>
          <div className="p-6">
            {dashboardData.recent_orders.length === 0 ? (
              <p className="text-gray-500 text-center py-4">No recent orders</p>
            ) : (
              <div className="space-y-4">
                {dashboardData.recent_orders.map((order) => (
                  <div key={order.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">#{order.order_number}</p>
                      <p className="text-sm text-gray-600">{order.user_name}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-gray-900">${order.total_amount}</p>
                      <span className={`inline-block px-2 py-1 text-xs rounded-full ${
                        order.status === 'delivered' ? 'bg-green-100 text-green-800' :
                        order.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                        order.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                        'bg-blue-100 text-blue-800'
                      }`}>
                        {order.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </motion.div>

        {/* Recent Users */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white rounded-lg shadow-sm border"
        >
          <div className="p-6 border-b">
            <h3 className="text-lg font-semibold text-gray-900">Recent Users</h3>
          </div>
          <div className="p-6">
            {dashboardData.recent_users.length === 0 ? (
              <p className="text-gray-500 text-center py-4">No recent users</p>
            ) : (
              <div className="space-y-4">
                {dashboardData.recent_users.map((user) => (
                  <div key={user.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                        <span className="text-blue-600 font-medium text-sm">
                          {user.full_name ? user.full_name.charAt(0) : user.username.charAt(0)}
                        </span>
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{user.full_name || user.username}</p>
                        <p className="text-sm text-gray-600">{user.email}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className={`inline-block px-2 py-1 text-xs rounded-full ${
                        user.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {user.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Order Status Distribution */}
      {statistics.order_status_distribution.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-lg shadow-sm border"
        >
          <div className="p-6 border-b">
            <h3 className="text-lg font-semibold text-gray-900">Order Status Distribution</h3>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {statistics.order_status_distribution.map((status) => (
                <div key={status.status} className="text-center">
                  <div className="text-2xl font-bold text-gray-900">{status.count}</div>
                  <div className="text-sm text-gray-600 capitalize">{status.status}</div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-lg shadow-sm border"
      >
        <div className="p-6 border-b">
          <h3 className="text-lg font-semibold text-gray-900">Quick Actions</h3>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <a
              href="/admin/dashboard/products"
              className="flex flex-col items-center p-4 border rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Package size={24} className="text-blue-600 mb-2" />
              <span className="text-sm font-medium">Add Product</span>
            </a>
            <a
              href="/admin/dashboard/categories"
              className="flex flex-col items-center p-4 border rounded-lg hover:bg-gray-50 transition-colors"
            >
              <FolderOpen size={24} className="text-green-600 mb-2" />
              <span className="text-sm font-medium">Manage Categories</span>
            </a>
            <a
              href="/admin/dashboard/orders"
              className="flex flex-col items-center p-4 border rounded-lg hover:bg-gray-50 transition-colors"
            >
              <ShoppingCart size={24} className="text-purple-600 mb-2" />
              <span className="text-sm font-medium">View Orders</span>
            </a>
            <a
              href="/admin/dashboard/users"
              className="flex flex-col items-center p-4 border rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Users size={24} className="text-orange-600 mb-2" />
              <span className="text-sm font-medium">Manage Users</span>
            </a>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default AdminOverview;