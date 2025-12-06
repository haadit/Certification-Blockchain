import React, { useState } from 'react';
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
  Paper,
  Chip,
  Divider,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
} from '@mui/material';
import {
  Search,
  Verified,
  Block,
  Warning,
  CheckCircle,
  Cancel,
  QrCodeScanner,
} from '@mui/icons-material';
import { verificationAPI } from '../services/api';

const EmployerVerification = () => {
  const [certId, setCertId] = useState('');
  const [verificationResult, setVerificationResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleVerify = async () => {
    if (!certId.trim()) {
      setError('Please enter a certificate ID');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      setVerificationResult(null);
      
      const response = await verificationAPI.verifyCertificate(certId);
      setVerificationResult(response);
    } catch (error) {
      console.error('Error verifying certificate:', error);
      if (error.response?.status === 404) {
        setError('Certificate not found');
      } else {
        setError('Failed to verify certificate');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleQRScan = () => {
    // This would integrate with a QR code scanner
    // For now, we'll show a placeholder
    setError('QR code scanning feature coming soon');
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'VALID':
        return <CheckCircle color="success" />;
      case 'REVOKED':
        return <Cancel color="error" />;
      case 'NOT_FOUND':
        return <Warning color="warning" />;
      default:
        return <Warning color="warning" />;
    }
  };

  const getStatusChip = (status) => {
    const getColor = (status) => {
      switch (status) {
        case 'VALID':
          return 'success';
        case 'REVOKED':
          return 'error';
        case 'NOT_FOUND':
          return 'warning';
        default:
          return 'default';
      }
    };

    return (
      <Chip
        icon={getStatusIcon(status)}
        label={status}
        color={getColor(status)}
        variant="outlined"
      />
    );
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom fontWeight="bold">
          Employer Verification Portal
        </Typography>
        <Typography variant="h6" color="text.secondary">
          Verify candidate certificates instantly and reliably
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {/* Verification Form */}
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
            Certificate Verification
          </Typography>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={8}>
              <TextField
                fullWidth
                label="Certificate ID"
                value={certId}
                onChange={(e) => setCertId(e.target.value)}
                placeholder="Enter certificate ID or scan QR code"
                helperText="Enter the certificate ID provided by the candidate"
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: '8px',
                  },
                }}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Button
                  variant="contained"
                  fullWidth
                  startIcon={<Search />}
                  onClick={handleVerify}
                  disabled={loading}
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
                  {loading ? <CircularProgress size={24} /> : 'Verify'}
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<QrCodeScanner />}
                  onClick={handleQRScan}
                  sx={{
                    borderRadius: '8px',
                    py: 1.5,
                    fontWeight: 600,
                    borderWidth: '2px',
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    '&:hover': {
                      transform: 'translateY(-2px)',
                      borderWidth: '2px',
                    },
                  }}
                >
                  Scan QR
                </Button>
              </Box>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Verification Result */}
      {verificationResult && (
        <Card sx={{ mb: 4 }}>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
              <Typography variant="h6">
                Verification Result
              </Typography>
              {getStatusChip(verificationResult.status)}
            </Box>

            {verificationResult.success ? (
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <Paper 
                    variant="outlined" 
                    sx={{ 
                      p: 3,
                      borderRadius: '12px',
                      backdropFilter: 'blur(20px) saturate(180%)',
                      backgroundColor: 'rgba(255, 255, 255, 0.6)',
                      border: '1px solid rgba(255, 255, 255, 0.18)',
                      boxShadow: '0px 4px 16px rgba(0, 0, 0, 0.08)',
                      transition: 'all 0.3s ease',
                      '&:hover': {
                        boxShadow: '0px 8px 24px rgba(25, 118, 210, 0.15)',
                        backgroundColor: 'rgba(255, 255, 255, 0.75)',
                      },
                    }}
                  >
                    <Typography variant="h6" gutterBottom fontWeight="bold">
                      Certificate Details
                    </Typography>
                    <List dense>
                      <ListItem>
                        <ListItemText
                          primary="Student Name"
                          secondary={verificationResult.certificate.studentName}
                          primaryTypographyProps={{ fontWeight: 500 }}
                        />
                      </ListItem>
                      <ListItem>
                        <ListItemText
                          primary="Course"
                          secondary={verificationResult.certificate.course}
                          primaryTypographyProps={{ fontWeight: 500 }}
                        />
                      </ListItem>
                      <ListItem>
                        <ListItemText
                          primary="Institution"
                          secondary={verificationResult.certificate.institution}
                          primaryTypographyProps={{ fontWeight: 500 }}
                        />
                      </ListItem>
                      <ListItem>
                        <ListItemText
                          primary="Issue Date"
                          secondary={new Date(verificationResult.certificate.issueDate).toLocaleDateString()}
                          primaryTypographyProps={{ fontWeight: 500 }}
                        />
                      </ListItem>
                      <ListItem>
                        <ListItemText
                          primary="Verified At"
                          secondary={new Date(verificationResult.certificate.verifiedAt).toLocaleString()}
                          primaryTypographyProps={{ fontWeight: 500 }}
                        />
                      </ListItem>
                    </List>
                  </Paper>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Paper 
                    variant="outlined" 
                    sx={{ 
                      p: 3,
                      borderRadius: '12px',
                      backdropFilter: 'blur(20px) saturate(180%)',
                      backgroundColor: 'rgba(255, 255, 255, 0.6)',
                      border: '1px solid rgba(255, 255, 255, 0.18)',
                      boxShadow: '0px 4px 16px rgba(0, 0, 0, 0.08)',
                      transition: 'all 0.3s ease',
                      '&:hover': {
                        boxShadow: '0px 8px 24px rgba(46, 125, 50, 0.15)',
                        backgroundColor: 'rgba(255, 255, 255, 0.75)',
                      },
                    }}
                  >
                    <Typography variant="h6" gutterBottom fontWeight="bold">
                      Blockchain Information
                    </Typography>
                    <List dense>
                      <ListItem>
                        <ListItemText
                          primary="Certificate ID"
                          secondary={verificationResult.certificate.certId}
                          primaryTypographyProps={{ fontWeight: 500 }}
                          secondaryTypographyProps={{ fontFamily: 'monospace', fontSize: '0.85rem' }}
                        />
                      </ListItem>
                      <ListItem>
                        <ListItemText
                          primary="Issuer Address"
                          secondary={verificationResult.certificate.issuer}
                          primaryTypographyProps={{ fontWeight: 500 }}
                          secondaryTypographyProps={{ fontFamily: 'monospace', fontSize: '0.85rem' }}
                        />
                      </ListItem>
                      <ListItem>
                        <ListItemText
                          primary="IPFS Hash"
                          secondary={verificationResult.certificate.ipfsHash}
                          primaryTypographyProps={{ fontWeight: 500 }}
                          secondaryTypographyProps={{ fontFamily: 'monospace', fontSize: '0.85rem' }}
                        />
                      </ListItem>
                      <ListItem>
                        <ListItemText
                          primary="Status"
                          secondary={verificationResult.certificate.isValid ? 'Valid' : 'Revoked'}
                          primaryTypographyProps={{ fontWeight: 500 }}
                        />
                      </ListItem>
                    </List>
                  </Paper>
                </Grid>
              </Grid>
            ) : (
              <Alert 
                severity="warning"
                sx={{
                  borderRadius: '12px',
                  '& .MuiAlert-icon': {
                    fontSize: '1.5rem',
                  },
                }}
              >
                {verificationResult.error || 'Certificate verification failed'}
              </Alert>
            )}

            {verificationResult.success && verificationResult.certificate.isValid && (
              <Box sx={{ mt: 3 }}>
                <Button
                  variant="contained"
                  onClick={() => window.open(verificationResult.certificate.ipfsUrl, '_blank')}
                  sx={{
                    borderRadius: '8px',
                    px: 4,
                    py: 1.5,
                    fontWeight: 600,
                    boxShadow: '0px 4px 12px rgba(25, 118, 210, 0.3)',
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    '&:hover': {
                      transform: 'translateY(-2px)',
                      boxShadow: '0px 6px 20px rgba(25, 118, 210, 0.4)',
                    },
                  }}
                >
                  View Certificate PDF
                </Button>
              </Box>
            )}
          </CardContent>
        </Card>
      )}

      {/* Instructions */}
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            How to Verify Certificates
          </Typography>
          <Box component="ol" sx={{ pl: 2 }}>
            <li>
              <Typography variant="body1">
                <strong>Get Certificate ID:</strong> Ask the candidate to provide their certificate ID or QR code.
              </Typography>
            </li>
            <li>
              <Typography variant="body1">
                <strong>Enter ID:</strong> Enter the certificate ID in the field above and click "Verify".
              </Typography>
            </li>
            <li>
              <Typography variant="body1">
                <strong>Review Results:</strong> Check the verification status and certificate details.
              </Typography>
            </li>
            <li>
              <Typography variant="body1">
                <strong>View Certificate:</strong> Click "View Certificate PDF" to see the original document.
              </Typography>
            </li>
          </Box>
          
          <Divider sx={{ my: 2 }} />
          
          <Typography variant="h6" gutterBottom>
            Verification Status Meanings
          </Typography>
          <List dense>
            <ListItem>
              <ListItemIcon>
                <CheckCircle color="success" />
              </ListItemIcon>
              <ListItemText
                primary="Valid"
                secondary="Certificate is authentic and has not been revoked"
              />
            </ListItem>
            <ListItem>
              <ListItemIcon>
                <Cancel color="error" />
              </ListItemIcon>
              <ListItemText
                primary="Revoked"
                secondary="Certificate has been revoked by the issuing institution"
              />
            </ListItem>
            <ListItem>
              <ListItemIcon>
                <Warning color="warning" />
              </ListItemIcon>
              <ListItemText
                primary="Not Found"
                secondary="Certificate ID does not exist in our system"
              />
            </ListItem>
          </List>
        </CardContent>
      </Card>
    </Container>
  );
};

export default EmployerVerification;
