import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { Box } from '@mui/material';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import InstitutionDashboard from './pages/InstitutionDashboard';
import StudentPortal from './pages/StudentPortal';
import EmployerVerification from './pages/EmployerVerification';
import CertificateVerification from './pages/CertificateVerification';
import InstitutionRegistration from './pages/InstitutionRegistration';
import AdminDashboard from './pages/AdminDashboard';
import { WalletProvider } from './contexts/WalletContext';

function App() {
  return (
    <WalletProvider>
      <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
        <Navbar />
        <Box component="main" sx={{ flexGrow: 1 }}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/institution" element={<InstitutionDashboard />} />
            <Route path="/institution/register" element={<InstitutionRegistration />} />
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/student" element={<StudentPortal />} />
            <Route path="/employer" element={<EmployerVerification />} />
            <Route path="/verify/:certId" element={<CertificateVerification />} />
          </Routes>
        </Box>
      </Box>
    </WalletProvider>
  );
}

export default App;
