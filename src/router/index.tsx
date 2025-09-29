import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAppSelector } from '../store';
import { UserType } from '../types';
import { Dashboard } from '../pages/Dashboard';
import { EducatorDashboard } from '../pages/EducatorDashboard';
import { ResearcherDashboard } from '../pages/ResearcherDashboard';
import { GeneralDashboard } from '../pages/GeneralDashboard';
import { Login } from '../pages/Login';
import { SignUp } from '../pages/SignUp';
import { About } from '../pages/About';
import { VideoChat } from '../pages/VideoChat';
import ErrorBoundary from '../components/ErrorBoundary';

const ProtectedRoute: React.FC<{ 
  children: React.ReactNode;
  allowedRoles: UserType[];
}> = ({ children, allowedRoles }) => {
  const { currentUser, isAuthenticated, isLoading } = useAppSelector(state => state.user);
  
  // Don't redirect while still loading authentication state
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }
  
  if (!isAuthenticated || !currentUser) {
    return <Navigate to="/login" replace />;
  }
  
  if (!allowedRoles.includes(currentUser.userType)) {
    const redirectPath = getRoleDashboard(currentUser.userType);
    return <Navigate to={redirectPath} replace />;
  }
  
  return <>{children}</>;
};

const getRoleDashboard = (userType: UserType): string => {
  switch (userType) {
    case 'educator':
      return '/educator';
    case 'researcher':
      return '/researcher';
    case 'general_public':
      return '/general';
    case 'primary_user':
    case 'communication_partner':
    default:
      return '/dashboard';
  }
};

const RoleBasedRedirect: React.FC = () => {
  const { currentUser, isAuthenticated, isLoading } = useAppSelector(state => state.user);
  
  // Don't redirect while still loading authentication state
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }
  
  if (!isAuthenticated || !currentUser) {
    return <Navigate to="/login" replace />;
  }
  
  const redirectPath = getRoleDashboard(currentUser.userType);
  return <Navigate to={redirectPath} replace />;
};

interface AppRouterProps {
  onSettingsClick: () => void;
}

export const AppRouter: React.FC<AppRouterProps> = ({ onSettingsClick }) => {
  return (
    <Routes>
      <Route path="/" element={<ErrorBoundary><RoleBasedRedirect /></ErrorBoundary>} />
      <Route path="/login" element={<ErrorBoundary><Login /></ErrorBoundary>} />
      <Route path="/signup" element={<ErrorBoundary><SignUp /></ErrorBoundary>} />
      <Route
        path="/dashboard"
        element={
          <ErrorBoundary>
            <ProtectedRoute allowedRoles={['primary_user', 'communication_partner']}>
              <Dashboard onSettingsClick={onSettingsClick} />
            </ProtectedRoute>
          </ErrorBoundary>
        }
      />
      <Route
        path="/educator"
        element={
          <ErrorBoundary>
            <ProtectedRoute allowedRoles={['educator']}>
              <EducatorDashboard />
            </ProtectedRoute>
          </ErrorBoundary>
        }
      />
      <Route
        path="/researcher"
        element={
          <ErrorBoundary>
            <ProtectedRoute allowedRoles={['researcher']}>
              <ResearcherDashboard />
            </ProtectedRoute>
          </ErrorBoundary>
        }
      />
      <Route path="/general" element={<ErrorBoundary><GeneralDashboard /></ErrorBoundary>} />
      <Route path="/about" element={<ErrorBoundary><About /></ErrorBoundary>} />
      <Route
        path="/video-chat"
        element={
          <ErrorBoundary>
            <ProtectedRoute allowedRoles={['primary_user', 'communication_partner', 'educator']}>
              <VideoChat />
            </ProtectedRoute>
          </ErrorBoundary>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};