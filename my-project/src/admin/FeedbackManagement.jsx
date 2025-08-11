import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  MessageSquare, 
  Search, 
  Filter, 
  Eye, 
  Reply, 
  Trash2, 
  RefreshCw,
  Clock,
  CheckCircle,
  AlertCircle,
  Send,
  X
} from 'lucide-react';
import toast from 'react-hot-toast';
import apiService from '../services/apiService';

const FeedbackManagement = () => {
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedFeedback, setSelectedFeedback] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [isReplying, setIsReplying] = useState(false);
  const [showReplyModal, setShowReplyModal] = useState(false);

  const statusOptions = [
    { value: '', label: 'All Status' },
    { value: 'unread', label: 'Unread' },
    { value: 'read', label: 'Read' },
    { value: 'replied', label: 'Replied' }
  ];

  const statusColors = {
    unread: 'bg-red-100 text-red-800',
    read: 'bg-yellow-100 text-yellow-800',
    replied: 'bg-green-100 text-green-800'
  };

  const statusIcons = {
    unread: AlertCircle,
    read: Clock,
    replied: CheckCircle
  };

  useEffect(() => {
    fetchFeedbacks();
  }, [statusFilter]);

  const fetchFeedbacks = async () => {
    try {
      setLoading(true);
      const response = await apiService.getAdminFeedbacks(statusFilter);
      
      if (response.success) {
        setFeedbacks(Array.isArray(response.data) ? response.data : []);
      } else {
        toast.error(response.error || 'Failed to fetch feedbacks');
      }
    } catch (error) {
      toast.error('Error fetching feedbacks');
      console.error('Fetch feedbacks error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleViewFeedback = async (feedback) => {
    try {
      const response = await apiService.getAdminFeedback(feedback.id);
      
      if (response.success) {
        setSelectedFeedback(response.data);
        // Update the feedback in the list if status changed from unread to read
        if (feedback.status === 'unread' && response.data.status === 'read') {
          setFeedbacks(prev => prev.map(f => 
            f.id === feedback.id ? { ...f, status: 'read' } : f
          ));
        }
      } else {
        toast.error(response.error || 'Failed to fetch feedback details');
      }
    } catch (error) {
      toast.error('Error fetching feedback details');
      console.error('View feedback error:', error);
    }
  };

  const handleReplyToFeedback = async () => {
    if (!replyText.trim()) {
      toast.error('Please enter a reply message');
      return;
    }

    try {
      setIsReplying(true);
      const response = await apiService.replyToFeedback(selectedFeedback.id, replyText);
      
      if (response.success) {
        toast.success('Reply sent successfully');
        setReplyText('');
        setShowReplyModal(false);
        
        // Update the feedback status and reply in the list
        setFeedbacks(prev => prev.map(f => 
          f.id === selectedFeedback.id 
            ? { ...f, status: 'replied', admin_reply: replyText }
            : f
        ));
        
        // Update selected feedback
        setSelectedFeedback(prev => ({
          ...prev,
          status: 'replied',
          admin_reply: replyText
        }));
        
        fetchFeedbacks(); // Refresh the list
      } else {
        toast.error(response.error || 'Failed to send reply');
      }
    } catch (error) {
      toast.error('Error sending reply');
      console.error('Reply error:', error);
    } finally {
      setIsReplying(false);
    }
  };

  const handleDeleteFeedback = async (feedbackId) => {
    if (!window.confirm('Are you sure you want to delete this feedback?')) {
      return;
    }

    try {
      const response = await apiService.deleteFeedback(feedbackId);
      
      if (response.success) {
        toast.success('Feedback deleted successfully');
        setFeedbacks(prev => prev.filter(f => f.id !== feedbackId));
        
        if (selectedFeedback?.id === feedbackId) {
          setSelectedFeedback(null);
        }
      } else {
        toast.error(response.error || 'Failed to delete feedback');
      }
    } catch (error) {
      toast.error('Error deleting feedback');
      console.error('Delete feedback error:', error);
    }
  };

  const filteredFeedbacks = (feedbacks || []).filter(feedback =>
    feedback.user_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    feedback.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
    feedback.message.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Feedback Management</h1>
          <p className="mt-2 text-gray-600">Manage customer feedback and inquiries</p>
        </div>
        
        <motion.button
          onClick={fetchFeedbacks}
          disabled={loading}
          className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </motion.button>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow-sm border">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search feedbacks..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <Filter className="w-4 h-4 text-gray-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {statusOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Feedback List */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg shadow-sm border">
            <div className="p-4 border-b">
              <h2 className="text-lg font-semibold text-gray-900">
                Feedbacks ({filteredFeedbacks.length})
              </h2>
            </div>
            
            <div className="divide-y max-h-96 overflow-y-auto">
              {loading ? (
                <div className="p-8 text-center">
                  <RefreshCw className="w-8 h-8 animate-spin mx-auto text-blue-600 mb-4" />
                  <p className="text-gray-500">Loading feedbacks...</p>
                </div>
              ) : filteredFeedbacks.length === 0 ? (
                <div className="p-8 text-center">
                  <MessageSquare className="w-12 h-12 mx-auto text-gray-300 mb-4" />
                  <p className="text-gray-500">No feedbacks found</p>
                </div>
              ) : (
                filteredFeedbacks.map((feedback) => {
                  const StatusIcon = statusIcons[feedback.status];
                  
                  return (
                    <motion.div
                      key={feedback.id}
                      className={`p-4 hover:bg-gray-50 cursor-pointer transition-colors ${
                        selectedFeedback?.id === feedback.id ? 'bg-blue-50 border-l-4 border-blue-500' : ''
                      }`}
                      onClick={() => handleViewFeedback(feedback)}
                      whileHover={{ x: 4 }}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center space-x-2 mb-1">
                            <h3 className="text-sm font-medium text-gray-900 truncate">
                              {feedback.user_name}
                            </h3>
                            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${statusColors[feedback.status]}`}>
                              <StatusIcon className="w-3 h-3 mr-1" />
                              {feedback.status}
                            </span>
                          </div>
                          <p className="text-sm font-medium text-gray-700 mb-1">
                            {feedback.subject}
                          </p>
                          <p className="text-sm text-gray-500 truncate">
                            {feedback.message}
                          </p>
                          <p className="text-xs text-gray-400 mt-2">
                            {formatDate(feedback.created_at)}
                          </p>
                        </div>
                        
                        <div className="flex items-center space-x-1 ml-4">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleViewFeedback(feedback);
                            }}
                            className="p-1 text-gray-400 hover:text-blue-600"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteFeedback(feedback.id);
                            }}
                            className="p-1 text-gray-400 hover:text-red-600"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Feedback Details */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg shadow-sm border h-fit">
            {selectedFeedback ? (
              <div>
                <div className="p-4 border-b">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-semibold text-gray-900">
                      Feedback Details
                    </h2>
                    <button
                      onClick={() => setSelectedFeedback(null)}
                      className="p-1 text-gray-400 hover:text-gray-600"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                
                <div className="p-4 space-y-4">
                  <div>
                    <label className="text-sm font-medium text-gray-500">From</label>
                    <p className="text-sm text-gray-900">{selectedFeedback.user_name}</p>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium text-gray-500">Subject</label>
                    <p className="text-sm text-gray-900">{selectedFeedback.subject}</p>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium text-gray-500">Status</label>
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${statusColors[selectedFeedback.status]}`}>
                      {React.createElement(statusIcons[selectedFeedback.status], { className: "w-3 h-3 mr-1" })}
                      {selectedFeedback.status}
                    </span>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium text-gray-500">Date</label>
                    <p className="text-sm text-gray-900">
                      {formatDate(selectedFeedback.created_at)}
                    </p>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium text-gray-500">Message</label>
                    <div className="mt-1 p-3 bg-gray-50 rounded-lg">
                      <p className="text-sm text-gray-900 whitespace-pre-wrap">
                        {selectedFeedback.message}
                      </p>
                    </div>
                  </div>
                  
                  {selectedFeedback.admin_reply && (
                    <div>
                      <label className="text-sm font-medium text-gray-500">Admin Reply</label>
                      <div className="mt-1 p-3 bg-blue-50 rounded-lg border-l-4 border-blue-500">
                        <p className="text-sm text-gray-900 whitespace-pre-wrap">
                          {selectedFeedback.admin_reply}
                        </p>
                      </div>
                    </div>
                  )}
                  
                  <div className="pt-4 border-t">
                    <motion.button
                      onClick={() => setShowReplyModal(true)}
                      className="w-full flex items-center justify-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <Reply className="w-4 h-4" />
                      <span>{selectedFeedback.admin_reply ? 'Update Reply' : 'Send Reply'}</span>
                    </motion.button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-8 text-center">
                <MessageSquare className="w-12 h-12 mx-auto text-gray-300 mb-4" />
                <p className="text-gray-500">Select a feedback to view details</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Reply Modal */}
      <AnimatePresence>
        {showReplyModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
          >
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              className="bg-white rounded-lg shadow-xl max-w-md w-full"
            >
              <div className="p-4 border-b">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-gray-900">
                    Reply to Feedback
                  </h3>
                  <button
                    onClick={() => {
                      setShowReplyModal(false);
                      setReplyText('');
                    }}
                    className="p-1 text-gray-400 hover:text-gray-600"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
              
              <div className="p-4">
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Reply Message
                  </label>
                  <textarea
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Enter your reply..."
                    rows={4}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                  />
                </div>
                
                <div className="flex justify-end space-x-3">
                  <button
                    onClick={() => {
                      setShowReplyModal(false);
                      setReplyText('');
                    }}
                    className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <motion.button
                    onClick={handleReplyToFeedback}
                    disabled={isReplying || !replyText.trim()}
                    className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Send className="w-4 h-4" />
                    <span>{isReplying ? 'Sending...' : 'Send Reply'}</span>
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default FeedbackManagement;