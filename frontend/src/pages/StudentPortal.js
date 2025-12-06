import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Grid,
  Alert,
  CircularProgress,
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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import {
  Search,
  Visibility,
  Download,
  Share,
  QrCode,
  Verified,
  Block,
} from '@mui/icons-material';
import { certificateAPI, verificationAPI } from '../services/api';

const StudentPortal = () => {
  const [email, setEmail] = useState('');
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [qrDialogOpen, setQrDialogOpen] = useState(false);
  const [selectedCertificate, setSelectedCertificate] = useState(null);
  const [qrCode, setQrCode] = useState(null);

  const handleSearch = async () => {
    if (!email.trim()) {
      setError('Please enter your email address');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      const response = await certificateAPI.getStudentCertificates(email);
      setCertificates(response.certificates || []);
    } catch (error) {
      console.error('Error fetching certificates:', error);
      setError('Failed to fetch certificates');
    } finally {
      setLoading(false);
    }
  };

  const handleViewCertificate = (certificate) => {
    try {
      // The certificate data already has ipfs_url from the database
      if (certificate.ipfs_url) {
        window.open(certificate.ipfs_url, '_blank');
      } else {
        setError('Certificate PDF URL not available');
      }
    } catch (error) {
      console.error('Error viewing certificate:', error);
      setError('Failed to view certificate');
    }
  };

  const handleGenerateQR = async (certificate) => {
    try {
      setSelectedCertificate(certificate);
      const response = await verificationAPI.generateQRCode(certificate.cert_id);
      setQrCode(response.qrCode);
      setQrDialogOpen(true);
    } catch (error) {
      console.error('Error generating QR code:', error);
      setError('Failed to generate QR code');
    }
  };

  const handleShareCertificate = (certificate) => {
    const verificationUrl = `${window.location.origin}/verify/${certificate.cert_id}`;
    if (navigator.share) {
      navigator.share({
        title: `${certificate.student_name} - ${certificate.course}`,
        text: `Certificate verification for ${certificate.student_name}`,
        url: verificationUrl,
      });
    } else {
      navigator.clipboard.writeText(verificationUrl);
      setError('Verification URL copied to clipboard!');
    }
  };

  const getStatusChip = (isValid) => {
    return (
      <Chip
        icon={isValid ? <Verified /> : <Block />}
        label={isValid ? 'Valid' : 'Revoked'}
        color={isValid ? 'success' : 'error'}
        variant="outlined"
      />
    );
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom fontWeight="bold">
          Student Portal
        </Typography>
        <Typography variant="h6" color="text.secondary">
          View and manage your digital certificates
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {/* Search Section */}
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
            Find Your Certificates
          </Typography>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={8}>
              <TextField
                fullWidth
                label="Email Address"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                helperText="Enter the email address associated with your certificates"
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: '8px',
                  },
                }}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <Button
                variant="contained"
                fullWidth
                startIcon={<Search />}
                onClick={handleSearch}
                disabled={loading}
                size="large"
                sx={{
                  borderRadius: '8px',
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
                {loading ? <CircularProgress size={24} /> : 'Search Certificates'}
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Certificates List */}
      {certificates.length > 0 && (
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Your Certificates ({certificates.length})
            </Typography>
            <TableContainer 
              component={Paper} 
              variant="outlined"
              sx={{
                borderRadius: '12px',
                overflow: 'hidden',
              }}
            >
              <Table>
                <TableHead>
                  <TableRow sx={{ backgroundColor: 'grey.50' }}>
                    <TableCell sx={{ fontWeight: 600 }}>Student Name</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Course</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Institution</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Issue Date</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {certificates.map((certificate) => (
                    <TableRow 
                      key={certificate.cert_id}
                      sx={{
                        transition: 'all 0.2s ease',
                        '&:hover': {
                          backgroundColor: 'rgba(25, 118, 210, 0.04)',
                          transform: 'scale(1.01)',
                        },
                      }}
                    >
                      <TableCell sx={{ fontWeight: 500 }}>{certificate.student_name}</TableCell>
                      <TableCell>{certificate.course}</TableCell>
                      <TableCell>{certificate.institution}</TableCell>
                      <TableCell>
                        {new Date(certificate.issue_date).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        {getStatusChip(certificate.is_valid)}
                      </TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', gap: 0.5 }}>
                          <Tooltip title="View Certificate">
                            <IconButton
                              size="small"
                              onClick={() => handleViewCertificate(certificate)}
                              sx={{
                                transition: 'all 0.2s ease',
                                '&:hover': {
                                  backgroundColor: 'primary.main',
                                  color: 'white',
                                  transform: 'scale(1.1)',
                                },
                              }}
                            >
                              <Visibility />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Generate QR Code">
                            <IconButton
                              size="small"
                              onClick={() => handleGenerateQR(certificate)}
                              sx={{
                                transition: 'all 0.2s ease',
                                '&:hover': {
                                  backgroundColor: 'success.main',
                                  color: 'white',
                                  transform: 'scale(1.1)',
                                },
                              }}
                            >
                              <QrCode />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Share Certificate">
                            <IconButton
                              size="small"
                              onClick={() => handleShareCertificate(certificate)}
                              sx={{
                                transition: 'all 0.2s ease',
                                '&:hover': {
                                  backgroundColor: 'warning.main',
                                  color: 'white',
                                  transform: 'scale(1.1)',
                                },
                              }}
                            >
                              <Share />
                            </IconButton>
                          </Tooltip>
                        </Box>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      )}

      {/* No Certificates Found */}
      {certificates.length === 0 && !loading && email && (
        <Card>
          <CardContent sx={{ textAlign: 'center', py: 4 }}>
            <Typography variant="h6" color="text.secondary">
              No certificates found for this email address
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              Please check your email address or contact your institution
            </Typography>
          </CardContent>
        </Card>
      )}

      {/* QR Code Dialog */}
      <Dialog open={qrDialogOpen} onClose={() => setQrDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Certificate QR Code</DialogTitle>
        <DialogContent>
          {selectedCertificate && (
            <Box sx={{ textAlign: 'center', py: 2 }}>
              <Typography variant="h6" gutterBottom>
                {selectedCertificate.student_name}
              </Typography>
              <Typography variant="body1" color="text.secondary" gutterBottom>
                {selectedCertificate.course} - {selectedCertificate.institution}
              </Typography>
              {qrCode && (
                <Box sx={{ mt: 2 }}>
                  <img src={qrCode} alt="QR Code" style={{ maxWidth: '100%', height: 'auto' }} />
                </Box>
              )}
              <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                Scan this QR code to verify the certificate
              </Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setQrDialogOpen(false)}>Close</Button>
          <Button
            variant="contained"
            onClick={() => {
              const link = document.createElement('a');
              link.href = qrCode;
              link.download = `certificate-qr-${selectedCertificate?.cert_id}.png`;
              link.click();
            }}
          >
            Download QR Code
          </Button>
        </DialogActions>
      </Dialog>

      {/* Instructions */}
      <Card sx={{ mt: 4 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            How to Use Your Certificates
          </Typography>
          <Box component="ol" sx={{ pl: 2 }}>
            <li>
              <Typography variant="body1">
                <strong>Search:</strong> Enter your email address to find all certificates issued to you.
              </Typography>
            </li>
            <li>
              <Typography variant="body1">
                <strong>View:</strong> Click the view icon to open the certificate PDF.
              </Typography>
            </li>
            <li>
              <Typography variant="body1">
                <strong>Share:</strong> Use the share button to copy the verification URL or share via social media.
              </Typography>
            </li>
            <li>
              <Typography variant="body1">
                <strong>QR Code:</strong> Generate a QR code for easy verification by employers or other institutions.
              </Typography>
            </li>
          </Box>
        </CardContent>
      </Card>
    </Container>
  );
};

export default StudentPortal;
