import React from 'react';
import { Navigate } from 'react-router-dom';
import apiService from '../services/apiService';

const ProtectedRoute = ({ children, requireAdmin = false }) => {
  const isAuthenticated = apiService.isAuthenticated();
  const isAdmin = apiService.isAdmin();
  
  // If not authenticated, redirect to login
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  // If admin route is required but user is not admin
  if (requireAdmin && !isAdmin) {
    return <Navigate to="/user/dashboard" replace />;
  }
  
  // If user route but user is admin, redirect to admin dashboard
  if (!requireAdmin && isAdmin) {
    return <Navigate to="/admin/dashboard" replace />;
  }
  
  // If all checks pass, render the component
  return children;
};

export default ProtectedRoute;