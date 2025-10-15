// components/SyncToolbar.jsx
import React, { useState, useEffect } from 'react';
import { useSync } from '../context/synccontext';
import AuthModal from './authmodal';
import ProjectModal from './ProjectModal';
import './SyncToolbar.css';

const SyncToolbar = () => {
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [lastSaved, setLastSaved] = useState(null);
  
  const { isAuthenticated, user, logout, autoSave } = useSync();

  const handleSave = async () => {
    // Get current project data from your editor state
    const projectData = getCurrentProjectData(); // Implement this based on your editor
    
    try {
      await autoSave('current-project-id', projectData);
      setLastSaved(new Date());
    } catch (error) {
      console.error('Save failed:', error);
    }
  };

  const getCurrentProjectData = () => {
    // This should return the current diagram/schema data from your editor
    // Replace with actual implementation
    return {
      name: 'Current Project',
      schema: {}, // Your diagram schema
      metadata: {
        lastModified: new Date().toISOString(),
      },
    };
  };

  return (
    <div className="sync-toolbar">
      {isAuthenticated ? (
        <div className="sync-user-section">
          <span className="user-greeting">Hello, {user?.username}</span>
          <button 
            className="sync-button"
            onClick={() => setShowProjectModal(true)}
            title="Manage Projects"
          >
            📁 Projects
          </button>
          <button 
            className="sync-button save-button"
            onClick={handleSave}
            title="Save to Cloud"
          >
            💾 Save
          </button>
          {lastSaved && (
            <span className="last-saved">
              Last saved: {lastSaved.toLocaleTimeString()}
            </span>
          )}
          <button 
            className="sync-button logout-button"
            onClick={logout}
            title="Logout"
          >
            🚪 Logout
          </button>
        </div>
      ) : (
        <button 
          className="sync-button login-button"
          onClick={() => setShowAuthModal(true)}
        >
          🔄 Enable Sync
        </button>
      )}

      <AuthModal 
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onSuccess={() => setShowAuthModal(false)}
      />

      <ProjectModal 
        isOpen={showProjectModal}
        onClose={() => setShowProjectModal(false)}
      />
    </div>
  );
};

export default SyncToolbar;