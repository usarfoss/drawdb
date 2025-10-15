// App.jsx (Final Updated Version)
import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { useLayoutEffect } from 'react';
import Editor from './pages/Editor';
import BugReport from './pages/BugReport';
import Templates from './pages/Templates';
import LandingPage from './pages/LandingPage';
import SettingsContextProvider from './context/SettingsContext';
import { GoogleDriveProvider } from './context/GoogleDriveContext';
import { SyncProvider } from './context/synccontext';
import SyncToolbar from './components/synctoolbar';
import NotFound from './pages/NotFound';

export default function App() {
  return (
    <SettingsContextProvider>
      <SyncProvider>
        <GoogleDriveProvider>
          <BrowserRouter>
            <RestoreScroll />
            <div className="app-container">
              <SyncToolbar />
              <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route path="/editor" element={<Editor />} />
                <Route path="/bug-report" element={<BugReport />} />
                <Route path="/templates" element={<Templates />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </div>
          </BrowserRouter>
        </GoogleDriveProvider>
      </SyncProvider>
    </SettingsContextProvider>
  );
}

function RestoreScroll() {
  const location = useLocation();
  useLayoutEffect(() => {
    window.scroll(0, 0);
  }, [location.pathname]);
  return null;
}