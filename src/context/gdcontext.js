// context/GoogleDriveContext.js
import React, { createContext, useContext, useState, useCallback } from 'react';
import { google } from 'googleapis';

const GoogleDriveContext = createContext();

export const useGoogleDrive = () => {
  const context = useContext(GoogleDriveContext);
  if (!context) {
    throw new Error('useGoogleDrive must be used within a GoogleDriveProvider');
  }
  return context;
};

export const GoogleDriveProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [gapiClient, setGapiClient] = useState(null);
  const [tokenClient, setTokenClient] = useState(null);

  // Initialize Google API client
  const initializeGapi = useCallback(async () => {
    try {
      // Load the Google API client library
      await new Promise((resolve) => {
        if (window.gapi) {
          resolve();
          return;
        }
        const script = document.createElement('script');
        script.src = 'https://apis.google.com/js/api.js';
        script.onload = resolve;
        document.head.appendChild(script);
      });

      await window.gapi.load('client', async () => {
        await window.gapi.client.init({
          apiKey: process.env.REACT_APP_GOOGLE_API_KEY,
          discoveryDocs: ['https://www.googleapis.com/discovery/v1/apis/drive/v3/rest'],
        });
        setGapiClient(window.gapi);
      });
    } catch (error) {
      console.error('Error initializing Google API:', error);
    }
  }, []);

  // Initialize Google Identity Services
  const initializeGIS = useCallback(() => {
    return new Promise((resolve) => {
      if (window.google) {
        resolve();
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://accounts.google.com/gsi/client';
      script.onload = resolve;
      document.head.appendChild(script);
    });
  }, []);

  // Sign in to Google
  const signIn = useCallback(async () => {
    try {
      await initializeGapi();
      await initializeGIS();

      const client = window.google.accounts.oauth2.initTokenClient({
        client_id: process.env.REACT_APP_GOOGLE_CLIENT_ID,
        scope: 'https://www.googleapis.com/auth/drive.file',
        callback: (response) => {
          if (response.access_token) {
            window.gapi.client.setToken({
              access_token: response.access_token,
            });
            setIsAuthenticated(true);
          }
        },
      });

      client.requestAccessToken();
    } catch (error) {
      console.error('Error signing in:', error);
      throw error;
    }
  }, [initializeGapi, initializeGIS]);

  // Sign out from Google
  const signOut = useCallback(() => {
    if (window.gapi?.client?.getToken()) {
      const token = window.gapi.client.getToken();
      window.gapi.client.setToken(null);
      setIsAuthenticated(false);
      
      if (token) {
        window.google.accounts.oauth2.revoke(token.access_token);
      }
    }
  }, []);

  // Save file to Google Drive
  const saveToDrive = useCallback(async (fileName, content, mimeType = 'application/json') => {
    if (!gapiClient || !isAuthenticated) {
      throw new Error('Not authenticated with Google Drive');
    }

    try {
      const file = new Blob([content], { type: mimeType });
      const metadata = {
        name: fileName,
        mimeType: mimeType,
      };

      const form = new FormData();
      form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
      form.append('file', file);

      const response = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${gapiClient.client.getToken().access_token}`,
        },
        body: form,
      });

      if (!response.ok) {
        throw new Error(`Failed to save file: ${response.statusText}`);
      }

      const result = await response.json();
      return result;
    } catch (error) {
      console.error('Error saving to Google Drive:', error);
      throw error;
    }
  }, [gapiClient, isAuthenticated]);

  // Update existing file in Google Drive
  const updateFile = useCallback(async (fileId, content, mimeType = 'application/json') => {
    if (!gapiClient || !isAuthenticated) {
      throw new Error('Not authenticated with Google Drive');
    }

    try {
      const file = new Blob([content], { type: mimeType });

      const response = await fetch(`https://www.googleapis.com/upload/drive/v3/files/${fileId}?uploadType=multipart`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${gapiClient.client.getToken().access_token}`,
        },
        body: file,
      });

      if (!response.ok) {
        throw new Error(`Failed to update file: ${response.statusText}`);
      }

      const result = await response.json();
      return result;
    } catch (error) {
      console.error('Error updating file in Google Drive:', error);
      throw error;
    }
  }, [gapiClient, isAuthenticated]);

  // List files from Google Drive
  const listFiles = useCallback(async () => {
    if (!gapiClient || !isAuthenticated) {
      throw new Error('Not authenticated with Google Drive');
    }

    try {
      const response = await gapiClient.client.drive.files.list({
        pageSize: 100,
        fields: 'files(id, name, mimeType, modifiedTime, createdTime)',
        q: "mimeType='application/json' or mimeType='application/xml'",
        orderBy: 'modifiedTime desc',
      });

      return response.result.files;
    } catch (error) {
      console.error('Error listing files:', error);
      throw error;
    }
  }, [gapiClient, isAuthenticated]);

  // Get file content from Google Drive
  const getFileContent = useCallback(async (fileId) => {
    if (!gapiClient || !isAuthenticated) {
      throw new Error('Not authenticated with Google Drive');
    }

    try {
      const response = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`, {
        headers: {
          Authorization: `Bearer ${gapiClient.client.getToken().access_token}`,
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to get file content: ${response.statusText}`);
      }

      const content = await response.text();
      return content;
    } catch (error) {
      console.error('Error getting file content:', error);
      throw error;
    }
  }, [gapiClient, isAuthenticated]);

  const value = {
    isAuthenticated,
    signIn,
    signOut,
    saveToDrive,
    updateFile,
    listFiles,
    getFileContent,
  };

  return (
    <GoogleDriveContext.Provider value={value}>
      {children}
    </GoogleDriveContext.Provider>
  );
};