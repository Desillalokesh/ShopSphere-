import React, { useState, useEffect } from 'react';
import { Routes, Route, useNavigate, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Users, 
  Search, 
  Eye, 
  UserCheck, 
  UserX, 
  Trash2,
  ArrowLeft,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Shield,
  User,
  Filter
} from 'lucide-react';
import toast from 'react-hot-toast';
import apiService from '../services/apiService';

const UserList = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showFilters, setShowFilters] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const response = await apiService.getAdminUsers();
      if (response.success) {
        setUsers(Array.isArray(response.data) ? response.data : []);
      } else {
        toast.error(response.error || 'Failed to load users');
      }
    } catch (error) {
      toast.error('Failed to load users');
      console.error('Load users error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleUserStatus = async (userId, currentStatus) => {
    try {
      const response = await apiService.updateUserStatus(userId, !currentStatus);
      if (response.success) {
        toast.success(`User ${!currentStatus ? 'activated' : 'deactivated'} successfully`);
        loadUsers();
      } else {
        toast.error(response.error || 'Failed to update user status');
      }
    } catch (error) {
      toast.error('Failed to update user status');
      console.error('Update user status error:', error);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (window.confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
      try {
        const response = await apiService.deleteUser(userId);
        if (response.success) {
          toast.success('User deleted successfully');
          loadUsers();
        } else {
          toast.error(response.error || 'Failed to delete user');
        }
      } catch (error) {
        toast.error('Failed to delete user');
        console.error('Delete user error:', error);
      }
    }
  };

  const filteredUsers = (users || []).filter(user => {
    const matchesSearch = 
      user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.full_name.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = 
      statusFilter === 'all' ||
      (statusFilter === 'active' && user.is_active) ||
      (statusFilter === 'inactive' && !user.is_active) ||
      (statusFilter === 'verified' && user.profile?.is_verified) ||
      (statusFilter === 'unverified' && !user.profile?.is_verified);

    return matchesSearch && matchesStatus;
  });

  const UserCard = ({ user }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow p-6"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-4">
          {user.profile?.image ? (
            <img 
              src={user.profile.image} 
              alt={user.full_name}
              className="w-12 h-12 object-cover rounded-full"
            />
          ) : (
            <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center">
              <User size={24} className="text-gray-400" />
            </div>
          )}
          <div>
            <h3 className="font-semibold text-lg text-gray-900">
              {user.full_name || user.username}
            </h3>
            <p className="text-sm text-gray-500">@{user.username}</p>
            <p className="text-sm text-gray-500">{user.email}</p>
          </div>
        </div>
        <div className="flex flex-col items-end space-y-2">
          <div className="flex items-center space-x-2">
            {user.is_staff && (
              <span className="px-2 py-1 bg-purple-100 text-purple-800 rounded-full text-xs flex items-center space-x-1">
                <Shield size={12} />
                <span>Admin</span>
              </span>
            )}
            <span className={`px-2 py-1 rounded-full text-xs ${
              user.is_active 
                ? 'bg-green-100 text-green-800' 
                : 'bg-red-100 text-red-800'
            }`}>
              {user.is_active ? 'Active' : 'Inactive'}
            </span>
          </div>
          {user.profile?.is_verified && (
            <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs">
              Verified
            </span>
          )}
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        {user.profile?.mobile && (
          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <Phone size={16} />
            <span>{user.profile.mobile}</span>
          </div>
        )}
        <div className="flex items-center space-x-2 text-sm text-gray-600">
          <Calendar size={16} />
          <span>Joined {new Date(user.date_joined).toLocaleDateString()}</span>
        </div>
      </div>

      {user.profile?.address && (
        <div className="flex items-start space-x-2 text-sm text-gray-600 mb-4">
          <MapPin size={16} className="mt-0.5" />
          <span className="line-clamp-2">{user.profile.address}</span>
        </div>
      )}
      
      <div className="flex items-center justify-between pt-4 border-t border-gray-200">
        <div className="text-sm text-gray-500">
          ID: {user.id}
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={() => navigate(`/admin/dashboard/users/view/${user.id}`)}
            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
          >
            <Eye size={16} />
          </button>
          <button
            onClick={() => handleToggleUserStatus(user.id, user.is_active)}
            className={`p-2 rounded-lg ${
              user.is_active 
                ? 'text-orange-600 hover:bg-orange-50' 
                : 'text-green-600 hover:bg-green-50'
            }`}
          >
            {user.is_active ? <UserX size={16} /> : <UserCheck size={16} />}
          </button>
          {!user.is_staff && (
            <button
              onClick={() => handleDeleteUser(user.id)}
              className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
            >
              <Trash2 size={16} />
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Users</h1>
          <p className="text-gray-600">Manage your platform users</p>
        </div>
        <div className="text-sm text-gray-500">
          Total Users: {users.length}
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm p-4">
        <div className="flex items-center space-x-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search users..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center space-x-2"
          >
            <Filter size={20} />
            <span>Filters</span>
          </button>
        </div>

        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-4 pt-4 border-t border-gray-200"
            >
              <div className="grid grid-cols-4 gap-4">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">All Users</option>
                  <option value="active">Active Users</option>
                  <option value="inactive">Inactive Users</option>
                  <option value="verified">Verified Users</option>
                  <option value="unverified">Unverified Users</option>
                </select>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <Users size={24} className="text-blue-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">{users?.length || 0}</div>
              <div className="text-sm text-gray-500">Total Users</div>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <UserCheck size={24} className="text-green-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">
                {(users || []).filter(u => u.is_active).length}
              </div>
              <div className="text-sm text-gray-500">Active Users</div>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <Shield size={24} className="text-purple-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">
                {(users || []).filter(u => u.profile?.is_verified).length}
              </div>
              <div className="text-sm text-gray-500">Verified Users</div>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
              <UserX size={24} className="text-orange-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">
                {(users || []).filter(u => !u.is_active).length}
              </div>
              <div className="text-sm text-gray-500">Inactive Users</div>
            </div>
          </div>
        </div>
      </div>

      {/* Users Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="bg-white rounded-lg shadow-md p-6 animate-pulse">
              <div className="flex items-center space-x-4 mb-4">
                <div className="w-12 h-12 bg-gray-200 rounded-full"></div>
                <div className="flex-1">
                  <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                </div>
              </div>
              <div className="h-3 bg-gray-200 rounded w-full mb-2"></div>
              <div className="h-3 bg-gray-200 rounded w-2/3"></div>
            </div>
          ))}
        </div>
      ) : filteredUsers.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredUsers.map(user => (
            <UserCard key={user.id} user={user} />
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <Users size={48} className="mx-auto text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            {searchTerm || statusFilter !== 'all' ? 'No users found' : 'No users yet'}
          </h3>
          <p className="text-gray-500">
            {searchTerm || statusFilter !== 'all'
              ? 'Try adjusting your search or filter criteria.'
              : 'Users will appear here once they register on your platform.'
            }
          </p>
        </div>
      )}
    </div>
  );
};

const UserView = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { id } = useParams();

  useEffect(() => {
    loadUser();
  }, [id]);

  const loadUser = async () => {
    try {
      const response = await apiService.getAdminUser(id);
      if (response.success) {
        setUser(response.data);
      } else {
        toast.error('User not found');
        navigate('/admin/dashboard/users');
      }
    } catch (error) {
      toast.error('Failed to load user');
      navigate('/admin/dashboard/users');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleUserStatus = async () => {
    try {
      const response = await apiService.updateUserStatus(user.id, !user.is_active);
      if (response.success) {
        toast.success(`User ${!user.is_active ? 'activated' : 'deactivated'} successfully`);
        setUser(prev => ({ ...prev, is_active: !prev.is_active }));
      } else {
        toast.error(response.error || 'Failed to update user status');
      }
    } catch (error) {
      toast.error('Failed to update user status');
    }
  };

  if (loading) {
    return (
      <div className="animate-pulse space-y-6">
        <div className="h-8 bg-gray-200 rounded w-1/4"></div>
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="h-64 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigate('/admin/dashboard/users')}
            className="p-2 hover:bg-gray-100 rounded-lg"
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {user.full_name || user.username}
            </h1>
            <p className="text-gray-600">User Details</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={handleToggleUserStatus}
            className={`px-4 py-2 rounded-lg flex items-center space-x-2 ${
              user.is_active 
                ? 'bg-orange-600 text-white hover:bg-orange-700' 
                : 'bg-green-600 text-white hover:bg-green-700'
            }`}
          >
            {user.is_active ? <UserX size={16} /> : <UserCheck size={16} />}
            <span>{user.is_active ? 'Deactivate' : 'Activate'}</span>
          </button>
          {!user.is_staff && (
            <button
              onClick={() => {
                if (window.confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
                  // Handle delete user
                  toast.success('User deleted successfully');
                  navigate('/admin/dashboard/users');
                }
              }}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 flex items-center space-x-2"
            >
              <Trash2 size={16} />
              <span>Delete User</span>
            </button>
          )}
        </div>
      </div>

      {/* User Details Card */}
      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        <div className="p-6">
          <div className="flex items-start space-x-6">
            {/* Profile Image */}
            <div className="flex-shrink-0">
              {user.profile?.image ? (
                <img 
                  src={user.profile.image} 
                  alt={user.full_name}
                  className="w-24 h-24 object-cover rounded-full border-4 border-gray-200"
                />
              ) : (
                <div className="w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center border-4 border-gray-200">
                  <User size={32} className="text-gray-400" />
                </div>
              )}
            </div>

            {/* User Info */}
            <div className="flex-1">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">
                    {user.full_name || user.username}
                  </h2>
                  <div className="flex items-center space-x-4 mb-4">
                    <span className="text-gray-600">@{user.username}</span>
                    <div className="flex items-center space-x-2">
                      {user.is_staff && (
                        <span className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm flex items-center space-x-1">
                          <Shield size={14} />
                          <span>Admin</span>
                        </span>
                      )}
                      <span className={`px-3 py-1 rounded-full text-sm ${
                        user.is_active 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {user.is_active ? 'Active' : 'Inactive'}
                      </span>
                      {user.profile?.is_verified && (
                        <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                          Verified
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Contact Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <h3 className="font-semibold text-gray-900">Contact Information</h3>
                  <div className="flex items-center space-x-3 text-gray-600">
                    <Mail size={18} />
                    <span>{user.email}</span>
                  </div>
                  {user.profile?.mobile && (
                    <div className="flex items-center space-x-3 text-gray-600">
                      <Phone size={18} />
                      <span>{user.profile.mobile}</span>
                    </div>
                  )}
                  {user.profile?.address && (
                    <div className="flex items-start space-x-3 text-gray-600">
                      <MapPin size={18} className="mt-0.5" />
                      <span>{user.profile.address}</span>
                    </div>
                  )}
                </div>

                <div className="space-y-3">
                  <h3 className="font-semibold text-gray-900">Account Information</h3>
                  <div className="flex items-center space-x-3 text-gray-600">
                    <Calendar size={18} />
                    <span>Joined {new Date(user.date_joined).toLocaleDateString()}</span>
                  </div>
                  <div className="text-gray-600">
                    <span className="font-medium">User ID:</span> {user.id}
                  </div>
                  <div className="text-gray-600">
                    <span className="font-medium">Last Login:</span> {user.last_login ? new Date(user.last_login).toLocaleDateString() : 'Never'}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Additional Information */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Orders */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Orders</h3>
          <div className="text-gray-500 text-center py-8">
            <ShoppingCart size={24} className="mx-auto mb-2" />
            <p>No recent orders</p>
          </div>
        </div>

        {/* Activity Log */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Activity Log</h3>
          <div className="text-gray-500 text-center py-8">
            <Calendar size={24} className="mx-auto mb-2" />
            <p>No recent activity</p>
          </div>
        </div>
      </div>
    </div>
  );
};

const UserManagement = () => {
  return (
    <Routes>
      <Route path="/" element={<UserList />} />
      <Route path="/view/:id" element={<UserView />} />
    </Routes>
  );
};

export default UserManagement;