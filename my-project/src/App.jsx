import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Login from './components/Login';
import Signup from './components/Signup';
import AdminDashboard from './components/AdminDashboard';
import UserDashboard from './components/UserDashboard';
import ProtectedRoute from './components/ProtectedRoute';
import apiService from './services/apiService';

function App() {
  return (
    <Router>
      <div className="App">
        {/* Toast Notifications */}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#363636',
              color: '#fff',
            },
            success: {
              duration: 3000,
              theme: {
                primary: '#4ade80',
                secondary: '#black',
              },
            },
            error: {
              duration: 4000,
              theme: {
                primary: '#ef4444',
                secondary: '#black',
              },
            },
          }}
        />

        {/* Routes */}
        <Routes>
          {/* Public Routes */}
          <Route 
            path="/login" 
            element={
              !apiService.isAuthenticated() ? 
              <Login /> : 
              <Navigate to={apiService.isAdmin() ? '/admin/dashboard' : '/user/dashboard'} replace />
            } 
          />
          <Route 
            path="/signup" 
            element={
              !apiService.isAuthenticated() ? 
              <Signup /> : 
              <Navigate to={apiService.isAdmin() ? '/admin/dashboard' : '/user/dashboard'} replace />
            } 
          />

          {/* Protected Admin Routes */}
          <Route 
            path="/admin/dashboard/*"
            element={
              <ProtectedRoute requireAdmin={true}>
                <AdminDashboard />
              </ProtectedRoute>
            } 
          />

          {/* Protected User Routes */}
          <Route 
            path="/user/dashboard/*"
            element={
              <ProtectedRoute requireAdmin={false}>
                <UserDashboard />
              </ProtectedRoute>
            } 
          />

          {/* Default Route */}
          <Route 
            path="/" 
            element={
              <Navigate to={
                apiService.isAuthenticated() 
                  ? (apiService.isAdmin() ? '/admin/dashboard' : '/user/dashboard')
                  : '/login'
              } replace />
            } 
          />
          
          {/* Catch all other routes */}
          <Route 
            path="*" 
            element={
              <Navigate to={
                apiService.isAuthenticated() 
                  ? (apiService.isAdmin() ? '/admin/dashboard' : '/user/dashboard')
                  : '/login'
              } replace />
            } 
          />
        </Routes>
      </div>
    </Router>
  );
}

export default App;