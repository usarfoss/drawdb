import LayoutContextProvider from "../context/LayoutContext";
import TransformContextProvider from "../context/TransformContext";
import TablesContextProvider from "../context/DiagramContext";
import UndoRedoContextProvider from "../context/UndoRedoContext";
import SelectContextProvider from "../context/SelectContext";
import AreasContextProvider from "../context/AreasContext";
import NotesContextProvider from "../context/NotesContext";
import TypesContextProvider from "../context/TypesContext";
import TasksContextProvider from "../context/TasksContext";
import SaveStateContextProvider from "../context/SaveStateContext";
import EnumsContextProvider from "../context/EnumsContext";
import WorkSpace from "../components/Workspace";
import { useThemedPage } from "../hooks";

export default function Editor() {
  useThemedPage();

  return (
    <LayoutContextProvider>
      <TransformContextProvider>
        <UndoRedoContextProvider>
          <SelectContextProvider>
            <TasksContextProvider>
              <AreasContextProvider>
                <NotesContextProvider>
                  <TypesContextProvider>
                    <EnumsContextProvider>
                      <TablesContextProvider>
                        <SaveStateContextProvider>
                          <WorkSpace />
                        </SaveStateContextProvider>
                      </TablesContextProvider>
                    </EnumsContextProvider>
                  </TypesContextProvider>
                </NotesContextProvider>
              </AreasContextProvider>
            </TasksContextProvider>
          </SelectContextProvider>
        </UndoRedoContextProvider>
      </TransformContextProvider>
    </LayoutContextProvider>
  );
}

// pages/Editor.js
import React, { useState, useCallback } from 'react';
import { useGoogleDrive } from '../context/GoogleDriveContext';
import GoogleDriveModal from '../components/GoogleDriveModal';

const Editor = () => {
  const [isDriveModalOpen, setIsDriveModalOpen] = useState(false);
  const { saveToDrive } = useGoogleDrive();

  // Your existing editor state and functions...
  const [diagramData, setDiagramData] = useState(''); // Your actual diagram data

  const handleSaveToDrive = useCallback(async (fileName) => {
    // Convert your diagram data to the appropriate format
    const content = JSON.stringify({
      diagramData: diagramData,
      version: '1.0',
      timestamp: new Date().toISOString(),
    });

    await saveToDrive(fileName, content);
    // Show success message or handle completion
  }, [diagramData, saveToDrive]);

  const handleOpenFromDrive = useCallback((content, fileName) => {
    // Parse the content and load it into your editor
    try {
      const data = JSON.parse(content);
      setDiagramData(data.diagramData);
      // Show success message
    } catch (error) {
      console.error('Error parsing file content:', error);
    }
  }, []);

  return (
    <div className="editor-container">
      {/* Your existing editor UI */}
      
      {/* Add Google Drive buttons to your toolbar */}
      <div className="toolbar">
        <button 
          onClick={() => setIsDriveModalOpen(true)}
          className="drive-button"
        >
          Google Drive
        </button>
        
        {/* Your other toolbar buttons */}
      </div>

      <GoogleDriveModal
        isOpen={isDriveModalOpen}
        onClose={() => setIsDriveModalOpen(false)}
        onFileSelect={handleOpenFromDrive}
        onSave={handleSaveToDrive}
      />
    </div>
  );
};