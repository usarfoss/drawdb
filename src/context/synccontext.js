// context/SyncContext.js
import React, { createContext, useContext, useState, useCallback } from 'react';

const SyncContext = createContext();

export const useSync = () => {
  const context = useContext(SyncContext);
  if (!context) {
    throw new Error('useSync must be used within a SyncProvider');
  }
  return context;
};

export const SyncProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [syncToken, setSyncToken] = useState(localStorage.getItem('drawdb_sync_token'));

  // API base URL - adjust based on your environment
  const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api';

  // Register new account
  const register = useCallback(async (email, password, username) => {
    try {
      const response = await fetch(`${API_BASE}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password, username }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Registration failed');
      }

      const data = await response.json();
      setUser(data.user);
      setSyncToken(data.token);
      setIsAuthenticated(true);
      localStorage.setItem('drawdb_sync_token', data.token);
      
      return data;
    } catch (error) {
      console.error('Registration error:', error);
      throw error;
    }
  }, [API_BASE]);

  // Login to existing account
  const login = useCallback(async (email, password) => {
    try {
      const response = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Login failed');
      }

      const data = await response.json();
      setUser(data.user);
      setSyncToken(data.token);
      setIsAuthenticated(true);
      localStorage.setItem('drawdb_sync_token', data.token);
      
      return data;
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  }, [API_BASE]);

  // Login with sync token
  const loginWithToken = useCallback(async (token) => {
    try {
      const response = await fetch(`${API_BASE}/auth/me`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Token authentication failed');
      }

      const data = await response.json();
      setUser(data.user);
      setSyncToken(token);
      setIsAuthenticated(true);
      
      return data;
    } catch (error) {
      console.error('Token login error:', error);
      localStorage.removeItem('drawdb_sync_token');
      throw error;
    }
  }, [API_BASE]);

  // Logout
  const logout = useCallback(() => {
    setUser(null);
    setSyncToken(null);
    setIsAuthenticated(false);
    localStorage.removeItem('drawdb_sync_token');
  }, []);

  // Save project to server
  const saveProject = useCallback(async (projectId, projectData) => {
    if (!syncToken) {
      throw new Error('Not authenticated');
    }

    try {
      const response = await fetch(`${API_BASE}/projects/${projectId || ''}`, {
        method: projectId ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${syncToken}`,
        },
        body: JSON.stringify({
          name: projectData.name || 'Untitled Project',
          schema: projectData.schema,
          metadata: projectData.metadata,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to save project');
      }

      return await response.json();
    } catch (error) {
      console.error('Save project error:', error);
      throw error;
    }
  }, [syncToken, API_BASE]);

  // Load project from server
  const loadProject = useCallback(async (projectId) => {
    if (!syncToken) {
      throw new Error('Not authenticated');
    }

    try {
      const response = await fetch(`${API_BASE}/projects/${projectId}`, {
        headers: {
          'Authorization': `Bearer ${syncToken}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to load project');
      }

      return await response.json();
    } catch (error) {
      console.error('Load project error:', error);
      throw error;
    }
  }, [syncToken, API_BASE]);

  // List user's projects
  const listProjects = useCallback(async () => {
    if (!syncToken) {
      throw new Error('Not authenticated');
    }

    try {
      const response = await fetch(`${API_BASE}/projects`, {
        headers: {
          'Authorization': `Bearer ${syncToken}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to load projects');
      }

      return await response.json();
    } catch (error) {
      console.error('List projects error:', error);
      throw error;
    }
  }, [syncToken, API_BASE]);

  // Auto-save project
  const autoSave = useCallback(async (projectId, projectData) => {
    if (!syncToken) return null;

    try {
      const response = await fetch(`${API_BASE}/projects/${projectId}/autosave`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${syncToken}`,
        },
        body: JSON.stringify({
          schema: projectData.schema,
          lastModified: new Date().toISOString(),
        }),
      });

      if (response.ok) {
        return await response.json();
      }
    } catch (error) {
      console.error('Auto-save error:', error);
    }
    return null;
  }, [syncToken, API_BASE]);

  const value = {
    isAuthenticated,
    user,
    syncToken,
    register,
    login,
    loginWithToken,
    logout,
    saveProject,
    loadProject,
    listProjects,
    autoSave,
  };

  return (
    <SyncContext.Provider value={value}>
      {children}
    </SyncContext.Provider>
  );
};