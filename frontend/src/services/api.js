import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth headers if needed
api.interceptors.request.use(
  (config) => {
    // Add any auth headers here if needed
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

export const certificateAPI = {
  // Get available certificate templates
  getTemplates: async () => {
    const response = await api.get('/certificates/templates');
    return response.data;
  },

  // Get available languages
  getLanguages: async () => {
    const response = await api.get('/certificates/languages');
    return response.data;
  },

  // Generate certificate preview
  generatePreview: async (previewData) => {
    const response = await api.post('/certificates/preview', previewData);
    return response.data;
  },

  // Issue a new certificate
  issueCertificate: async (formData) => {
    const response = await api.post('/certificates/issue', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // Get certificate by ID
  getCertificate: async (certId) => {
    const response = await api.get(`/certificates/${certId}`);
    return response.data;
  },

  // Revoke certificate
  revokeCertificate: async (certId, issuerAddress) => {
    const response = await api.post(`/certificates/${certId}/revoke`, {
      issuerAddress,
    });
    return response.data;
  },

  // Get certificates by student email
  getStudentCertificates: async (email) => {
    const response = await api.get(`/certificates/student/${email}`);
    return response.data;
  },
};

export const verificationAPI = {
  // Verify certificate
  verifyCertificate: async (certId) => {
    const response = await api.get(`/verify/${certId}`);
    return response.data;
  },

  // Generate QR code
  generateQRCode: async (certId) => {
    const response = await api.get(`/verify/${certId}/qr`);
    return response.data;
  },

  // Bulk verify certificates
  bulkVerify: async (certIds) => {
    const response = await api.post('/verify/bulk', { certIds });
    return response.data;
  },

  // Get verification statistics
  getStats: async () => {
    const response = await api.get('/verify/stats/overview');
    return response.data;
  },
};

export const institutionAPI = {
  // Register institution
  registerInstitution: async (institutionData) => {
    const response = await api.post('/institutions/register', institutionData);
    return response.data;
  },

  // Authorize institution
  authorizeInstitution: async (institutionId, adminAddress) => {
    const response = await api.post(`/institutions/${institutionId}/authorize`, {
      adminAddress,
    });
    return response.data;
  },

  // Get all institutions
  getInstitutions: async (active = null) => {
    const params = active !== null ? { active: active.toString() } : {};
    const response = await api.get('/institutions', { params });
    return response.data;
  },

  // Get institution by address
  getInstitutionByAddress: async (address) => {
    const response = await api.get(`/institutions/address/${address}`);
    return response.data;
  },

  // Get institution statistics
  getInstitutionStats: async (institutionId) => {
    const response = await api.get(`/institutions/${institutionId}/stats`);
    return response.data;
  },
};

export const uploadAPI = {
  // Upload file to IPFS
  uploadFile: async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await api.post('/upload/file', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // Upload metadata to IPFS
  uploadMetadata: async (metadata) => {
    const response = await api.post('/upload/metadata', { metadata });
    return response.data;
  },

  // Get IPFS file URL
  getIPFSFile: async (hash) => {
    const response = await api.get(`/upload/ipfs/${hash}`);
    return response.data;
  },
};

export default api;
