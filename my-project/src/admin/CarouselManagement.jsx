import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Image, 
  Plus, 
  Edit3, 
  Trash2, 
  Eye, 
  EyeOff, 
  RefreshCw,
  Upload,
  ExternalLink,
  ArrowUp,
  ArrowDown,
  X,
  Save
} from 'lucide-react';
import toast from 'react-hot-toast';
import apiService from '../services/apiService';

const CarouselManagement = () => {
  
  const [carouselItems, setCarouselItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    image: null,
    link_url: '',
    is_active: true,
    order: 0
  });
  const [imagePreview, setImagePreview] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchCarouselItems();
  }, []);

 const fetchCarouselItems = async () => {
  try {
    setLoading(true);
    const response = await apiService.getAdminCarousel();

    console.log("Raw API response:", response);

    if (response.success) {
      setCarouselItems(
        Array.isArray(response.data) ? response.data : response.data.results || []
      );
    } else {
      toast.error(response.error || 'Failed to fetch carousel items');
    }
  } catch (error) {
    toast.error('Error fetching carousel items');
    console.error('Fetch carousel error:', error);
  } finally {
    setLoading(false);
  }
};

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData(prev => ({ ...prev, image: file }));
      
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      image: null,
      link_url: '',
      is_active: true,
      order: 0
    });
    setImagePreview('');
    setEditingItem(null);
  };

  const handleOpenModal = (item = null) => {
    if (item) {
      setEditingItem(item);
      setFormData({
        title: item.title,
        description: item.description || '',
        image: null,
        link_url: item.link_url || '',
        is_active: item.is_active,
        order: item.order
      });
      setImagePreview(item.image || '');
    } else {
      resetForm();
      setFormData(prev => ({ 
        ...prev, 
        order: carouselItems.length 
      }));
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    resetForm();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.title.trim()) {
      toast.error('Title is required');
      return;
    }

    if (!editingItem && !formData.image) {
      toast.error('Image is required');
      return;
    }

    try {
      setSubmitting(true);
      
      const submitData = {
        title: formData.title,
        description: formData.description,
        link_url: formData.link_url,
        is_active: formData.is_active,
        order: parseInt(formData.order)
      };

      // Only include image if a new one is selected
      if (formData.image) {
        submitData.image = formData.image;
      }

      let response;
      if (editingItem) {
        response = await apiService.updateCarouselItem(editingItem.id, submitData);
      } else {
        response = await apiService.createCarouselItem(submitData);
      }

      if (response.success) {
        toast.success(`Carousel item ${editingItem ? 'updated' : 'created'} successfully`);
        handleCloseModal();
        fetchCarouselItems();
      } else {
        toast.error(response.error || 'Operation failed');
      }
    } catch (error) {
      toast.error('Error saving carousel item');
      console.error('Save carousel error:', error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this carousel item?')) {
      return;
    }

    try {
      const response = await apiService.deleteCarouselItem(id);
      
      if (response.success) {
        toast.success('Carousel item deleted successfully');
        fetchCarouselItems();
      } else {
        toast.error(response.error || 'Failed to delete carousel item');
      }
    } catch (error) {
      toast.error('Error deleting carousel item');
      console.error('Delete carousel error:', error);
    }
  };

  const handleToggleActive = async (item) => {
    try {
      const response = await apiService.updateCarouselItem(item.id, {
        ...item,
        is_active: !item.is_active
      });
      
      if (response.success) {
        toast.success(`Carousel item ${!item.is_active ? 'activated' : 'deactivated'}`);
        fetchCarouselItems();
      } else {
        toast.error(response.error || 'Failed to update carousel item');
      }
    } catch (error) {
      toast.error('Error updating carousel item');
      console.error('Toggle active error:', error);
    }
  };

  const handleReorder = async (item, direction) => {
    const currentIndex = carouselItems.findIndex(ci => ci.id === item.id);
    const newIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
    
    if (newIndex < 0 || newIndex >= carouselItems.length) return;
    
    const itemToSwap = carouselItems[newIndex];
    
    try {
      // Update both items' order
      await Promise.all([
        apiService.updateCarouselItem(item.id, { ...item, order: itemToSwap.order }),
        apiService.updateCarouselItem(itemToSwap.id, { ...itemToSwap, order: item.order })
      ]);
      
      toast.success('Order updated successfully');
      fetchCarouselItems();
    } catch (error) {
      toast.error('Error updating order');
      console.error('Reorder error:', error);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Carousel Management</h1>
          <p className="mt-2 text-gray-600">Manage homepage carousel images and content</p>
        </div>
        
        <div className="flex items-center space-x-3">
          <motion.button
            onClick={fetchCarouselItems}
            disabled={loading}
            className="flex items-center space-x-2 px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </motion.button>
          
          <motion.button
            onClick={() => handleOpenModal()}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Plus className="w-4 h-4" />
            <span>Add Carousel Item</span>
          </motion.button>
        </div>
      </div>

      {/* Carousel Items Grid */}
      <div className="bg-white rounded-lg shadow-sm border">
        {loading ? (
          <div className="p-8 text-center">
            <RefreshCw className="w-8 h-8 animate-spin mx-auto text-blue-600 mb-4" />
            <p className="text-gray-500">Loading carousel items...</p>
          </div>
        ) : carouselItems.length === 0 ? (
          <div className="p-8 text-center">
            <Image className="w-12 h-12 mx-auto text-gray-300 mb-4" />
            <p className="text-gray-500 mb-4">No carousel items found</p>
            <motion.button
              onClick={() => handleOpenModal()}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              Add First Item
            </motion.button>
          </div>
        ) : (
          <div className="divide-y">
            {carouselItems.map((item, index) => (
              <motion.div
                key={item.id}
                className="p-6 hover:bg-gray-50 transition-colors"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <div className="flex items-center space-x-6">
                  {/* Image Preview */}
                  <div className="flex-shrink-0">
                    <div className="w-32 h-20 bg-gray-200 rounded-lg overflow-hidden">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Image className="w-8 h-8 text-gray-400" />
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900 truncate">
                        {item.title}
                      </h3>
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                        item.is_active 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {item.is_active ? (
                          <>
                            <Eye className="w-3 h-3 mr-1" />
                            Active
                          </>
                        ) : (
                          <>
                            <EyeOff className="w-3 h-3 mr-1" />
                            Inactive
                          </>
                        )}
                      </span>
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                        Order: {item.order}
                      </span>
                    </div>
                    
                    {item.description && (
                      <p className="text-gray-600 mb-2 line-clamp-2">
                        {item.description}
                      </p>
                    )}
                    
                    {item.link_url && (
                      <div className="flex items-center space-x-1 text-sm text-blue-600">
                        <ExternalLink className="w-3 h-3" />
                        <span className="truncate">{item.link_url}</span>
                      </div>
                    )}
                    
                    <p className="text-xs text-gray-400 mt-2">
                      Created: {new Date(item.created_at).toLocaleDateString()}
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center space-x-2">
                    {/* Reorder buttons */}
                    <div className="flex flex-col space-y-1">
                      <button
                        onClick={() => handleReorder(item, 'up')}
                        disabled={index === 0}
                        className="p-1 text-gray-400 hover:text-gray-600 disabled:opacity-30"
                        title="Move up"
                      >
                        <ArrowUp className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleReorder(item, 'down')}
                        disabled={index === carouselItems.length - 1}
                        className="p-1 text-gray-400 hover:text-gray-600 disabled:opacity-30"
                        title="Move down"
                      >
                        <ArrowDown className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Toggle active */}
                    <button
                      onClick={() => handleToggleActive(item)}
                      className={`p-2 rounded-lg transition-colors ${
                        item.is_active
                          ? 'text-green-600 hover:bg-green-50'
                          : 'text-red-600 hover:bg-red-50'
                      }`}
                      title={item.is_active ? 'Deactivate' : 'Activate'}
                    >
                      {item.is_active ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                    </button>

                    {/* Edit */}
                    <button
                      onClick={() => handleOpenModal(item)}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      title="Edit"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>

                    {/* Delete */}
                    <button
                      onClick={() => handleDelete(item.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      <AnimatePresence>
        {showModal && (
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
              className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            >
              <div className="p-6 border-b">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-gray-900">
                    {editingItem ? 'Edit Carousel Item' : 'Add Carousel Item'}
                  </h3>
                  <button
                    onClick={handleCloseModal}
                    className="p-1 text-gray-400 hover:text-gray-600"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-6">
                {/* Image Upload */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Image {!editingItem && <span className="text-red-500">*</span>}
                  </label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6">
                    {imagePreview ? (
                      <div className="relative">
                        <img
                          src={imagePreview}
                          alt="Preview"
                          className="w-full h-48 object-cover rounded-lg"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            setImagePreview('');
                            setFormData(prev => ({ ...prev, image: null }));
                          }}
                          className="absolute top-2 right-2 p-1 bg-red-600 text-white rounded-full hover:bg-red-700"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <div className="text-center">
                        <Upload className="w-12 h-12 mx-auto text-gray-300 mb-4" />
                        <div className="text-sm text-gray-600">
                          <label className="cursor-pointer text-blue-600 hover:text-blue-500">
                            Click to upload
                            <input
                              type="file"
                              accept="image/*"
                              onChange={handleImageChange}
                              className="hidden"
                            />
                          </label>
                          <span> or drag and drop</span>
                        </div>
                        <p className="text-xs text-gray-500 mt-1">PNG, JPG, GIF up to 10MB</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Title */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Title <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter carousel title"
                    required
                  />
                </div>

                {/* Description */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description
                  </label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    rows={3}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                    placeholder="Enter carousel description"
                  />
                </div>

                {/* Link URL */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Link URL
                  </label>
                  <input
                    type="url"
                    name="link_url"
                    value={formData.link_url}
                    onChange={handleInputChange}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="https://example.com"
                  />
                </div>

                {/* Order and Active */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Display Order
                    </label>
                    <input
                      type="number"
                      name="order"
                      value={formData.order}
                      onChange={handleInputChange}
                      min="0"
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div className="flex items-center">
                    <label className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="checkbox"
                        name="is_active"
                        checked={formData.is_active}
                        onChange={handleInputChange}
                        className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                      />
                      <span className="text-sm font-medium text-gray-700">Active</span>
                    </label>
                  </div>
                </div>

                {/* Form Actions */}
                <div className="flex justify-end space-x-3 pt-6 border-t">
                  <button
                    type="button"
                    onClick={handleCloseModal}
                    className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <motion.button
                    type="submit"
                    disabled={submitting}
                    className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Save className="w-4 h-4" />
                    <span>
                      {submitting 
                        ? (editingItem ? 'Updating...' : 'Creating...') 
                        : (editingItem ? 'Update Item' : 'Create Item')
                      }
                    </span>
                  </motion.button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default CarouselManagement;