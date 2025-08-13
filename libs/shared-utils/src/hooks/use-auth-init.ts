import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { sessionAuthStorage, type PortalType } from '../helpers/cookie-auth-storage';

interface UseAuthInitProps {
  portal: PortalType;
  initializeAuth: () => void;
}

export const useAuthInit = ({ portal, initializeAuth }: UseAuthInitProps) => {
  const dispatch = useDispatch();

  useEffect(() => {
    // Initialize auth state from cookies on app load
    dispatch(initializeAuth());
  }, [dispatch, initializeAuth]);

  // Return helper functions
  return {
    isAuthenticated: () => sessionAuthStorage.isAuthenticated(portal),
    clearAuth: () => sessionAuthStorage.clearCredentials(portal),
  };
};