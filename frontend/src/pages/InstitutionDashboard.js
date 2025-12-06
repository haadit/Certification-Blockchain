import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Box,
  Card,
  CardContent,
  Button,
  TextField,
  Grid,
  Alert,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  IconButton,
  Tooltip,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
} from '@mui/material';
import {
  Upload,
  Add,
  Visibility,
  Block,
  Refresh,
  Download,
} from '@mui/icons-material';
import { useWallet } from '../contexts/WalletContext';
import { certificateAPI, institutionAPI } from '../services/api';

const InstitutionDashboard = () => {
  const { account, isConnected } = useWallet();
  const [institution, setInstitution] = useState(null);
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [issueDialogOpen, setIssueDialogOpen] = useState(false);
  const [templateDialogOpen, setTemplateDialogOpen] = useState(false);
  const [previewDialogOpen, setPreviewDialogOpen] = useState(false);
  const [templates, setTemplates] = useState([]);
  const [languages, setLanguages] = useState([{ code: 'en', name: 'English' }]);
  const [selectedLanguage, setSelectedLanguage] = useState('en');
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [useTemplate, setUseTemplate] = useState(false);
  const [certificatePreview, setCertificatePreview] = useState(null);
  const [showPreview, setShowPreview] = useState(false);
  const [formData, setFormData] = useState({
    studentName: '',
    course: '',
    institution: '',
    studentEmail: '',
  });

  useEffect(() => {
    if (isConnected && account) {
      loadInstitutionData();
      loadTemplates();
      loadLanguages();
    }
  }, [isConnected, account]);

  // Clear preview when language changes so user knows to regenerate
  useEffect(() => {
    if (certificatePreview) {
      // Clean up blob URL if exists
      if (certificatePreview && certificatePreview.startsWith('blob:')) {
        URL.revokeObjectURL(certificatePreview);
      }
      setCertificatePreview(null);
      setShowPreview(false);
    }
  }, [selectedLanguage]);

  const loadTemplates = async () => {
    try {
      const response = await certificateAPI.getTemplates();
      setTemplates(response.templates || []);
    } catch (error) {
      console.error('Error loading templates:', error);
    }
  };

  const loadLanguages = async () => {
    try {
      console.log('[loadLanguages] Fetching languages from API...');
      const response = await certificateAPI.getLanguages();
      console.log('[loadLanguages] API response:', response);
      console.log('[loadLanguages] Languages array:', response.languages);
      console.log('[loadLanguages] Languages count:', response.languages?.length || 0);
      setLanguages(response.languages || []);
      console.log('[loadLanguages] Languages state updated');
    } catch (error) {
      console.error('[loadLanguages] Error loading languages:', error);
      console.error('[loadLanguages] Error details:', error.response?.data || error.message);
      // Set fallback to at least have English available
      setLanguages([{ code: 'en', name: 'English' }]);
    }
  };

  // Map template IDs to their HTML preview URLs
  const getTemplateImage = (templateId) => {
    return `http://localhost:3001/api/certificates/template-preview/${templateId}?language=${selectedLanguage}`;
  };

  const loadInstitutionData = async () => {
    try {
      setLoading(true);
      
      // Get institution details
      const institutionResponse = await institutionAPI.getInstitutionByAddress(account);
      setInstitution(institutionResponse.institution);

      // Get institution statistics
      if (institutionResponse.institution?.id) {
        const statsResponse = await institutionAPI.getInstitutionStats(institutionResponse.institution.id);
        setCertificates(statsResponse.statistics);
      }
    } catch (error) {
      console.error('Error loading institution data:', error);
      setError('Failed to load institution data');
    } finally {
      setLoading(false);
    }
  };

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file && file.type === 'application/pdf') {
      setSelectedFile(file);
    } else {
      setError('Please select a valid PDF file');
    }
  };

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleTemplateSelect = (template) => {
    setSelectedTemplate(template);
    setUseTemplate(true);
    setTemplateDialogOpen(false);
    // Auto-fill institution name
    setFormData(prev => ({
      ...prev,
      institution: institution?.name || prev.institution
    }));
    setIssueDialogOpen(true);
  };

  const handleUseCustomFile = () => {
    setUseTemplate(false);
    setSelectedTemplate(null);
    setTemplateDialogOpen(false);
    // Auto-fill institution name
    setFormData(prev => ({
      ...prev,
      institution: institution?.name || prev.institution
    }));
    setIssueDialogOpen(true);
  };

  const handleGeneratePreview = async () => {
    try {
      setLoading(true);
      setError(null);

      if (!useTemplate && !selectedFile) {
        setError('Please select a certificate file or template');
        return;
      }

      if (!formData.studentName || !formData.course || !formData.institution) {
        setError('Please fill in all required fields');
        return;
      }

      // Only generate preview if using template
      if (useTemplate && selectedTemplate) {
        const previewData = {
          studentName: formData.studentName,
          course: formData.course,
          institution: formData.institution,
          studentEmail: formData.studentEmail,
          templateType: selectedTemplate.id,
          language: selectedLanguage
        };

        console.log('[PREVIEW] Generating preview with language:', selectedLanguage);
        console.log('[PREVIEW] Preview data:', previewData);
        const response = await certificateAPI.generatePreview(previewData);
        console.log('Preview response received');
        console.log('Response keys:', Object.keys(response));
        console.log('PDF data URI length:', response.pdf?.length || 0);
        console.log('PDF data URI preview (first 100 chars):', response.pdf?.substring(0, 100));
        
        // Ensure the PDF data URI is correctly formatted
        let pdfDataUri = response.pdf;
        if (!pdfDataUri) {
          throw new Error('No PDF data received from server');
        }
        
        // Verify the data URI format
        if (!pdfDataUri.startsWith('data:application/pdf;base64,')) {
          console.error('Invalid PDF data URI format:', pdfDataUri.substring(0, 200));
          throw new Error('Invalid PDF data format received from server');
        }
        
        // Extract base64 data
        const base64Data = pdfDataUri.split(',')[1];
        console.log('Base64 data length:', base64Data?.length || 0);
        
        if (!base64Data || base64Data.length === 0) {
          console.error('Base64 data is empty! Full URI:', pdfDataUri.substring(0, 200));
          throw new Error('PDF base64 data is empty - PDF generation may have failed on server');
        }
        
        // Convert data URI to Blob URL for better browser compatibility
        try {
          console.log('Decoding base64 to binary...');
          const binaryString = atob(base64Data);
          console.log('Binary string length:', binaryString.length);
          
          const bytes = new Uint8Array(binaryString.length);
          for (let i = 0; i < binaryString.length; i++) {
            bytes[i] = binaryString.charCodeAt(i);
          }
          
          console.log('Creating blob from bytes...');
          const blob = new Blob([bytes], { type: 'application/pdf' });
          console.log('Blob created, size:', blob.size, 'bytes');
          
          if (blob.size === 0) {
            throw new Error('Created blob is empty (0 bytes)');
          }
          
          const blobUrl = URL.createObjectURL(blob);
          console.log('Blob URL created:', blobUrl);
          
          // Clean up previous blob URL if exists
          if (certificatePreview && certificatePreview.startsWith('blob:')) {
            URL.revokeObjectURL(certificatePreview);
          }
          
          setCertificatePreview(blobUrl);
        } catch (blobError) {
          console.error('Error creating blob URL:', blobError);
          console.error('Error details:', {
            name: blobError.name,
            message: blobError.message,
            stack: blobError.stack
          });
          // Fallback to data URI if blob creation fails
          console.log('Falling back to data URI');
          setCertificatePreview(pdfDataUri);
        }
        
        setIssueDialogOpen(false); // Close form dialog
        setShowPreview(true);
      } else {
        // For uploaded files, just show the file
        const fileUrl = URL.createObjectURL(selectedFile);
        setCertificatePreview(fileUrl);
        setIssueDialogOpen(false); // Close form dialog
        setShowPreview(true);
      }
    } catch (error) {
      console.error('Error generating preview:', error);
      setError(error.response?.data?.error || 'Failed to generate preview');
    } finally {
      setLoading(false);
    }
  };

  const handleIssueCertificate = async () => {
    try {
      setLoading(true);
      setError(null);

      if (!useTemplate && !selectedFile) {
        setError('Please select a certificate file or template');
        return;
      }

      if (!formData.studentName || !formData.course || !formData.institution) {
        setError('Please fill in all required fields');
        return;
      }

      const data = new FormData();
      
      if (useTemplate && selectedTemplate) {
        // Use template
        data.append('templateType', selectedTemplate.id);
        data.append('language', selectedLanguage);
      } else {
        // Use uploaded file
        data.append('certificate', selectedFile);
      }
      
      data.append('studentName', formData.studentName);
      data.append('course', formData.course);
      data.append('institution', formData.institution);
      data.append('studentEmail', formData.studentEmail);
      data.append('issuerAddress', account);

      const response = await certificateAPI.issueCertificate(data);
      
      setSuccess('Certificate issued successfully!');
      
      // Clean up blob URL before closing
      if (certificatePreview && certificatePreview.startsWith('blob:')) {
        URL.revokeObjectURL(certificatePreview);
      }
      
      setIssueDialogOpen(false);
      setPreviewDialogOpen(false);
      setTemplateDialogOpen(false);
      setShowPreview(false);
      setCertificatePreview(null);
      setFormData({
        studentName: '',
        course: '',
        institution: '',
        studentEmail: '',
      });
      setSelectedFile(null);
      setSelectedTemplate(null);
      setUseTemplate(false);
      
      // Reload data
      loadInstitutionData();
    } catch (error) {
      console.error('Error issuing certificate:', error);
      setError(error.response?.data?.error || 'Failed to issue certificate');
    } finally {
      setLoading(false);
    }
  };

  const handleRevokeCertificate = async (certId) => {
    try {
      setLoading(true);
      await certificateAPI.revokeCertificate(certId, account);
      setSuccess('Certificate revoked successfully!');
      loadInstitutionData();
    } catch (error) {
      console.error('Error revoking certificate:', error);
      setError('Failed to revoke certificate');
    } finally {
      setLoading(false);
    }
  };

  if (!isConnected) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Alert severity="warning">
          Please connect your wallet to access the institution dashboard.
        </Alert>
      </Container>
    );
  }

  if (!institution) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Alert severity="info">
          Institution not found. Please register your institution first.
        </Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom fontWeight="bold">
          Institution Dashboard
        </Typography>
        <Typography variant="h6" color="text.secondary">
          Welcome, {institution.name}
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess(null)}>
          {success}
        </Alert>
      )}

      {/* Institution Status */}
      <Card 
        sx={{ 
          mb: 4,
          backdropFilter: 'blur(20px) saturate(180%)',
          backgroundColor: 'rgba(255, 255, 255, 0.7)',
          border: '1px solid rgba(255, 255, 255, 0.18)',
          boxShadow: '0px 8px 32px rgba(0, 0, 0, 0.1)',
        }}
      >
        <CardContent sx={{ p: 3 }}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={8}>
              <Typography variant="h6" gutterBottom fontWeight="bold">
                Institution Status
              </Typography>
              <Box sx={{ display: 'flex', gap: 1.5, mb: 2, flexWrap: 'wrap' }}>
                <Chip
                  label={institution.is_active ? 'Active' : 'Pending Approval'}
                  color={institution.is_active ? 'success' : 'warning'}
                  variant="outlined"
                  sx={{
                    fontWeight: 600,
                    borderWidth: '2px',
                    transition: 'all 0.2s ease',
                    '&:hover': {
                      transform: 'scale(1.05)',
                    },
                  }}
                />
                <Chip
                  label={institution.blockchain_authorized ? 'Blockchain Authorized' : 'Not Authorized'}
                  color={institution.blockchain_authorized ? 'success' : 'error'}
                  variant="outlined"
                  sx={{
                    fontWeight: 600,
                    borderWidth: '2px',
                    transition: 'all 0.2s ease',
                    '&:hover': {
                      transform: 'scale(1.05)',
                    },
                  }}
                />
              </Box>
              <Typography variant="body2" color="text.secondary" sx={{ fontFamily: 'monospace' }}>
                Wallet Address: {account}
              </Typography>
            </Grid>
            <Grid item xs={12} md={4} sx={{ textAlign: { xs: 'left', md: 'right' } }}>
              <Button
                variant="outlined"
                startIcon={<Refresh />}
                onClick={loadInstitutionData}
                disabled={loading}
                sx={{
                  borderRadius: '8px',
                  fontWeight: 600,
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  '&:hover': {
                    transform: 'translateY(-2px)',
                  },
                }}
              >
                Refresh
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Statistics */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={4}>
          <Card
            sx={{
              backdropFilter: 'blur(20px) saturate(180%)',
              background: 'linear-gradient(135deg, rgba(25, 118, 210, 0.8) 0%, rgba(66, 165, 245, 0.8) 100%)',
              color: 'white',
              border: '1px solid rgba(255, 255, 255, 0.18)',
              boxShadow: '0px 8px 32px rgba(25, 118, 210, 0.2)',
              transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
              '&:hover': {
                transform: 'translateY(-4px)',
                boxShadow: '0px 12px 32px rgba(25, 118, 210, 0.4)',
                background: 'linear-gradient(135deg, rgba(25, 118, 210, 0.9) 0%, rgba(66, 165, 245, 0.9) 100%)',
              },
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h4" fontWeight="bold" sx={{ mb: 1 }}>
                {certificates.totalCertificates || 0}
              </Typography>
              <Typography variant="h6" sx={{ opacity: 0.9 }}>
                Total Certificates
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card
            sx={{
              backdropFilter: 'blur(20px) saturate(180%)',
              background: 'linear-gradient(135deg, rgba(46, 125, 50, 0.8) 0%, rgba(76, 175, 80, 0.8) 100%)',
              color: 'white',
              border: '1px solid rgba(255, 255, 255, 0.18)',
              boxShadow: '0px 8px 32px rgba(46, 125, 50, 0.2)',
              transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
              '&:hover': {
                transform: 'translateY(-4px)',
                boxShadow: '0px 12px 32px rgba(46, 125, 50, 0.4)',
                background: 'linear-gradient(135deg, rgba(46, 125, 50, 0.9) 0%, rgba(76, 175, 80, 0.9) 100%)',
              },
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h4" fontWeight="bold" sx={{ mb: 1 }}>
                {certificates.validCertificates || 0}
              </Typography>
              <Typography variant="h6" sx={{ opacity: 0.9 }}>
                Valid Certificates
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card
            sx={{
              backdropFilter: 'blur(20px) saturate(180%)',
              background: 'linear-gradient(135deg, rgba(211, 47, 47, 0.8) 0%, rgba(239, 83, 80, 0.8) 100%)',
              color: 'white',
              border: '1px solid rgba(255, 255, 255, 0.18)',
              boxShadow: '0px 8px 32px rgba(211, 47, 47, 0.2)',
              transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
              '&:hover': {
                transform: 'translateY(-4px)',
                boxShadow: '0px 12px 32px rgba(211, 47, 47, 0.4)',
                background: 'linear-gradient(135deg, rgba(211, 47, 47, 0.9) 0%, rgba(239, 83, 80, 0.9) 100%)',
              },
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h4" fontWeight="bold" sx={{ mb: 1 }}>
                {certificates.revokedCertificates || 0}
              </Typography>
              <Typography variant="h6" sx={{ opacity: 0.9 }}>
                Revoked Certificates
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Actions */}
      <Card 
        sx={{ 
          mb: 4,
          backdropFilter: 'blur(20px) saturate(180%)',
          backgroundColor: 'rgba(255, 255, 255, 0.7)',
          border: '1px solid rgba(255, 255, 255, 0.18)',
          boxShadow: '0px 8px 32px rgba(0, 0, 0, 0.1)',
        }}
      >
        <CardContent sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom fontWeight="bold">
            Quick Actions
          </Typography>
          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mb: 2 }}>
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={() => setTemplateDialogOpen(true)}
              disabled={!institution.is_active || !institution.blockchain_authorized}
              sx={{
                borderRadius: '8px',
                px: 4,
                py: 1.5,
                fontWeight: 600,
                boxShadow: '0px 4px 12px rgba(25, 118, 210, 0.3)',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                '&:hover:not(:disabled)': {
                  transform: 'translateY(-2px)',
                  boxShadow: '0px 6px 20px rgba(25, 118, 210, 0.4)',
                },
              }}
            >
              Issue Certificate
            </Button>
            <Button
              variant="outlined"
              startIcon={<Upload />}
              onClick={() => {
                setUseTemplate(false);
                setSelectedTemplate(null);
                setFormData(prev => ({
                  ...prev,
                  institution: institution?.name || prev.institution
                }));
                setIssueDialogOpen(true);
              }}
              disabled={!institution.is_active || !institution.blockchain_authorized}
              sx={{
                borderRadius: '8px',
                px: 4,
                py: 1.5,
                fontWeight: 600,
                borderWidth: '2px',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                '&:hover:not(:disabled)': {
                  transform: 'translateY(-2px)',
                  borderWidth: '2px',
                },
              }}
            >
              Upload Certificate
            </Button>
          </Box>
          {(!institution.is_active || !institution.blockchain_authorized) && (
            <Alert 
              severity="warning" 
              sx={{ 
                mt: 2,
                borderRadius: '8px',
                '& .MuiAlert-icon': {
                  fontSize: '1.5rem',
                },
              }}
            >
              Your institution needs to be active and blockchain-authorized to issue certificates.
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Template Selection Dialog */}
      <Dialog open={templateDialogOpen} onClose={() => setTemplateDialogOpen(false)} maxWidth="lg" fullWidth>
        <DialogTitle>Choose Certificate Template</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            <Typography variant="h6" gutterBottom>
              Select a Template
            </Typography>
            <Grid container spacing={3} sx={{ mb: 3 }}>
              {templates.map((template) => (
                <Grid item xs={12} sm={6} md={4} key={template.id}>
                  <Card
                    sx={{
                      cursor: 'pointer',
                      transition: 'all 0.3s',
                      '&:hover': {
                        transform: 'translateY(-4px)',
                        boxShadow: 4,
                      },
                      border: selectedTemplate?.id === template.id ? 2 : 1,
                      borderColor: selectedTemplate?.id === template.id ? 'primary.main' : 'divider',
                      overflow: 'hidden',
                    }}
                    onClick={() => handleTemplateSelect(template)}
                  >
                    <Box
                      sx={{
                        position: 'relative',
                        width: '100%',
                        height: 200,
                        overflow: 'hidden',
                        backgroundColor: '#f5f5f5',
                      }}
                    >
                      <iframe
                        key={`${template.id}-${selectedLanguage}`}
                        src={getTemplateImage(template.id)}
                        title={template.name}
                        style={{
                          width: '100%',
                          height: '100%',
                          border: 'none',
                          transform: 'scale(0.5)',
                          transformOrigin: 'top left',
                          width: '200%',
                          height: '200%',
                        }}
                      />
                      {selectedTemplate?.id === template.id && (
                        <Box
                          sx={{
                            position: 'absolute',
                            top: 8,
                            right: 8,
                            backgroundColor: 'primary.main',
                            borderRadius: '50%',
                            width: 32,
                            height: 32,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: 'white',
                          }}
                        >
                          ✓
                        </Box>
                      )}
                    </Box>
                    <CardContent sx={{ textAlign: 'center', py: 2 }}>
                      <Typography variant="h6" sx={{ fontWeight: 600 }}>
                        {template.name}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
            <Box sx={{ mt: 3, pt: 3, borderTop: 1, borderColor: 'divider' }}>
              <Typography variant="h6" gutterBottom>
                Or Upload Custom Certificate
              </Typography>
              <Button
                variant="outlined"
                startIcon={<Upload />}
                onClick={handleUseCustomFile}
                fullWidth
              >
                Upload Custom PDF Certificate
              </Button>
            </Box>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setTemplateDialogOpen(false)}>Cancel</Button>
        </DialogActions>
      </Dialog>

      {/* Issue Certificate Dialog */}
      <Dialog open={issueDialogOpen} onClose={() => setIssueDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          Issue New Certificate
          {useTemplate && selectedTemplate && (
            <Typography variant="caption" display="block" color="text.secondary" sx={{ mt: 0.5 }}>
              Using {selectedTemplate.name} Template
            </Typography>
          )}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Student Name"
                  name="studentName"
                  value={formData.studentName}
                  onChange={handleInputChange}
                  required
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Course"
                  name="course"
                  value={formData.course}
                  onChange={handleInputChange}
                  required
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Institution"
                  name="institution"
                  value={formData.institution}
                  onChange={handleInputChange}
                  required
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Student Email"
                  name="studentEmail"
                  type="email"
                  value={formData.studentEmail}
                  onChange={handleInputChange}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>Language</InputLabel>
                  <Select
                    value={selectedLanguage}
                    label="Language"
                    onChange={(e) => {
                      setSelectedLanguage(e.target.value);
                      // Preview will be cleared by useEffect when language changes
                    }}
                  >
                    {languages.map((lang) => (
                      <MenuItem key={lang.code} value={lang.code}>
                        {lang.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              {!useTemplate && (
                <Grid item xs={12}>
                  <Box sx={{ mt: 2 }}>
                    <input
                      accept="application/pdf"
                      style={{ display: 'none' }}
                      id="certificate-upload"
                      type="file"
                      onChange={handleFileSelect}
                    />
                    <label htmlFor="certificate-upload">
                      <Button
                        variant="outlined"
                        component="span"
                        startIcon={<Upload />}
                        fullWidth
                      >
                        {selectedFile ? selectedFile.name : 'Select Certificate PDF'}
                      </Button>
                    </label>
                  </Box>
                </Grid>
              )}
            </Grid>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => {
            // Clean up blob URL before closing
            if (certificatePreview && certificatePreview.startsWith('blob:')) {
              URL.revokeObjectURL(certificatePreview);
            }
            setIssueDialogOpen(false);
            setSelectedTemplate(null);
            setUseTemplate(false);
            setSelectedFile(null);
            setShowPreview(false);
            setCertificatePreview(null);
          }}>Cancel</Button>
          <Button
            onClick={handleGeneratePreview}
            variant="contained"
            disabled={loading || (!useTemplate && !selectedFile) || !formData.studentName || !formData.course || !formData.institution}
          >
            {loading ? <CircularProgress size={24} /> : 'Generate Preview'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Certificate Preview Dialog */}
      <Dialog 
        open={showPreview && !!certificatePreview} 
        onClose={() => {
          // Clean up blob URL before closing
          if (certificatePreview && certificatePreview.startsWith('blob:')) {
            URL.revokeObjectURL(certificatePreview);
          }
          setShowPreview(false);
          setCertificatePreview(null);
        }} 
        maxWidth="lg" 
        fullWidth
      >
        <DialogTitle>
          Certificate Preview
          {useTemplate && selectedTemplate && (
            <Typography variant="caption" display="block" color="text.secondary" sx={{ mt: 0.5 }}>
              {selectedTemplate.name} Template
            </Typography>
          )}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2, display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
            {certificatePreview ? (
              <Box sx={{ width: '100%', height: '600px' }}>
                <iframe
                  key={`preview-${selectedLanguage}-${certificatePreview}`}
                  src={certificatePreview}
                  title="Certificate Preview"
                  style={{
                    width: '100%',
                    height: '100%',
                    border: 'none',
                    borderRadius: '8px',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                  }}
                  onLoad={() => {
                    console.log('PDF iframe loaded successfully');
                  }}
                  onError={(e) => {
                    console.error('PDF iframe error:', e);
                    console.error('Failed URL:', certificatePreview);
                  }}
                />
              </Box>
            ) : (
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <Typography color="error">Failed to load certificate preview</Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                  Please check the browser console for error details
                </Typography>
              </Box>
            )}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button 
            onClick={() => {
              // Clean up blob URL before closing
              if (certificatePreview && certificatePreview.startsWith('blob:')) {
                URL.revokeObjectURL(certificatePreview);
              }
              setShowPreview(false);
              setCertificatePreview(null);
              setIssueDialogOpen(true);
            }}
            variant="outlined"
          >
            Edit Details
          </Button>
          <Button
            onClick={handleIssueCertificate}
            variant="contained"
            disabled={loading}
            startIcon={loading ? <CircularProgress size={20} /> : null}
          >
            {loading ? 'Issuing...' : 'Issue Certificate'}
          </Button>
        </DialogActions>
      </Dialog>

      {loading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
          <CircularProgress />
        </Box>
      )}
    </Container>
  );
};

export default InstitutionDashboard;
