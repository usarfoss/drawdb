// components/GoogleDriveModal.js
import React, { useState, useEffect } from 'react';
import { useGoogleDrive } from '../context/GoogleDriveContext';
import './GoogleDriveModal.css';

const GoogleDriveModal = ({ isOpen, onClose, onFileSelect, onSave }) => {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('open'); // 'open' or 'save'
  const [fileName, setFileName] = useState('');

  const { 
    isAuthenticated, 
    signIn, 
    listFiles, 
    getFileContent,
    saveToDrive 
  } = useGoogleDrive();

  useEffect(() => {
    if (isOpen && isAuthenticated) {
      loadFiles();
    }
  }, [isOpen, isAuthenticated]);

  const loadFiles = async () => {
    setLoading(true);
    setError('');
    try {
      const fileList = await listFiles();
      setFiles(fileList);
    } catch (err) {
      setError('Failed to load files from Google Drive');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSignIn = async () => {
    try {
      await signIn();
    } catch (err) {
      setError('Failed to sign in to Google Drive');
    }
  };

  const handleFileSelect = async (file) => {
    try {
      const content = await getFileContent(file.id);
      onFileSelect(content, file.name);
      onClose();
    } catch (err) {
      setError('Failed to load file content');
    }
  };

  const handleSave = async () => {
    if (!fileName.trim()) {
      setError('Please enter a file name');
      return;
    }

    try {
      await onSave(fileName);
      onClose();
    } catch (err) {
      setError('Failed to save file to Google Drive');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h2>Google Drive</h2>
          <button className="close-button" onClick={onClose}>×</button>
        </div>

        {!isAuthenticated ? (
          <div className="auth-section">
            <p>Connect to Google Drive to save and open your diagrams</p>
            <button className="sign-in-button" onClick={handleSignIn}>
              Sign in with Google
            </button>
          </div>
        ) : (
          <>
            <div className="tab-navigation">
              <button 
                className={`tab-button ${activeTab === 'open' ? 'active' : ''}`}
                onClick={() => setActiveTab('open')}
              >
                Open
              </button>
              <button 
                className={`tab-button ${activeTab === 'save' ? 'active' : ''}`}
                onClick={() => setActiveTab('save')}
              >
                Save
              </button>
            </div>

            {error && <div className="error-message">{error}</div>}

            {activeTab === 'open' && (
              <div className="file-list-section">
                <div className="section-header">
                  <h3>Your Diagrams</h3>
                  <button className="refresh-button" onClick={loadFiles}>
                    Refresh
                  </button>
                </div>
                {loading ? (
                  <div className="loading">Loading files...</div>
                ) : files.length === 0 ? (
                  <div className="empty-state">No diagram files found in your Google Drive</div>
                ) : (
                  <div className="file-list">
                    {files.map((file) => (
                      <div 
                        key={file.id} 
                        className="file-item"
                        onClick={() => handleFileSelect(file)}
                      >
                        <div className="file-name">{file.name}</div>
                        <div className="file-modified">
                          Modified: {new Date(file.modifiedTime).toLocaleDateString()}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'save' && (
              <div className="save-section">
                <div className="input-group">
                  <label htmlFor="fileName">File Name</label>
                  <input
                    id="fileName"
                    type="text"
                    value={fileName}
                    onChange={(e) => setFileName(e.target.value)}
                    placeholder="Enter file name (e.g., my-diagram.json)"
                  />
                </div>
                <button className="save-button" onClick={handleSave}>
                  Save to Google Drive
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default GoogleDriveModal;