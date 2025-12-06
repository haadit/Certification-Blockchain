import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import {
  Container,
  Typography,
  Box,
  Card,
  CardContent,
  Grid,
  Alert,
  CircularProgress,
  Paper,
  Chip,
  Button,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider,
} from '@mui/material';
import {
  Verified,
  Block,
  Warning,
  CheckCircle,
  Cancel,
  Download,
  Share,
} from '@mui/icons-material';
import { verificationAPI } from '../services/api';

const CertificateVerification = () => {
  const { certId } = useParams();
  const [verificationResult, setVerificationResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (certId) {
      verifyCertificate();
    }
  }, [certId]);

  const verifyCertificate = async () => {
    try {
      setLoading(true);
      setError(null);
      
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
        size="large"
      />
    );
  };

  const handleShare = () => {
    const url = window.location.href;
    if (navigator.share) {
      navigator.share({
        title: 'Certificate Verification',
        text: `Certificate verification for ${verificationResult?.certificate?.studentName}`,
        url: url,
      });
    } else {
      navigator.clipboard.writeText(url);
      setError('Verification URL copied to clipboard!');
    }
  };

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
          <Box sx={{ textAlign: 'center' }}>
            <CircularProgress size={60} />
            <Typography variant="h6" sx={{ mt: 2 }}>
              Verifying Certificate...
            </Typography>
          </Box>
        </Box>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box sx={{ mb: 4, textAlign: 'center' }}>
        <Typography variant="h4" component="h1" gutterBottom fontWeight="bold">
          Certificate Verification
        </Typography>
        <Typography variant="h6" color="text.secondary">
          Blockchain-powered certificate verification
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {verificationResult && (
        <>
          {/* Verification Status */}
          <Card 
            sx={{ 
              mb: 4,
              backdropFilter: 'blur(20px) saturate(180%)',
              backgroundColor: verificationResult.success && verificationResult.status === 'VALID'
                ? 'rgba(46, 125, 50, 0.15)'
                : 'rgba(211, 47, 47, 0.15)',
              border: verificationResult.success && verificationResult.status === 'VALID'
                ? '1px solid rgba(255, 255, 255, 0.3)'
                : '1px solid rgba(255, 255, 255, 0.3)',
              boxShadow: '0px 8px 32px rgba(0, 0, 0, 0.1)',
            }}
          >
            <CardContent sx={{ textAlign: 'center', py: 5 }}>
              <Box sx={{ mb: 3 }}>
                {getStatusChip(verificationResult.status)}
              </Box>
              
              {verificationResult.success ? (
                <>
                  <Typography variant="h5" gutterBottom fontWeight="bold">
                    Certificate Verification {verificationResult.status}
                  </Typography>
                  <Typography variant="body1" color="text.secondary" sx={{ fontSize: '1.1rem' }}>
                    This certificate has been verified on the blockchain
                  </Typography>
                </>
              ) : (
                <>
                  <Typography variant="h5" gutterBottom color="error" fontWeight="bold">
                    Verification Failed
                  </Typography>
                  <Typography variant="body1" color="text.secondary" sx={{ fontSize: '1.1rem' }}>
                    {verificationResult.error || 'Unable to verify this certificate'}
                  </Typography>
                </>
              )}
            </CardContent>
          </Card>

          {/* Certificate Details */}
          {verificationResult.success && (
            <>
              <Grid container spacing={3} sx={{ mb: 4 }}>
                <Grid item xs={12} md={6}>
                  <Card
                    sx={{
                      backdropFilter: 'blur(20px) saturate(180%)',
                      backgroundColor: 'rgba(255, 255, 255, 0.6)',
                      border: '1px solid rgba(255, 255, 255, 0.18)',
                      boxShadow: '0px 4px 16px rgba(0, 0, 0, 0.08)',
                      transition: 'all 0.3s ease',
                      '&:hover': {
                        boxShadow: '0px 8px 24px rgba(25, 118, 210, 0.2)',
                        transform: 'translateY(-2px)',
                        backgroundColor: 'rgba(255, 255, 255, 0.75)',
                      },
                    }}
                  >
                    <CardContent>
                      <Typography variant="h6" gutterBottom fontWeight="bold">
                        Student Information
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
                      </List>
                    </CardContent>
                  </Card>
                </Grid>
                
                <Grid item xs={12} md={6}>
                  <Card
                    sx={{
                      backdropFilter: 'blur(20px) saturate(180%)',
                      backgroundColor: 'rgba(255, 255, 255, 0.6)',
                      border: '1px solid rgba(255, 255, 255, 0.18)',
                      boxShadow: '0px 4px 16px rgba(0, 0, 0, 0.08)',
                      transition: 'all 0.3s ease',
                      '&:hover': {
                        boxShadow: '0px 8px 24px rgba(46, 125, 50, 0.2)',
                        transform: 'translateY(-2px)',
                        backgroundColor: 'rgba(255, 255, 255, 0.75)',
                      },
                    }}
                  >
                    <CardContent>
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
                            primary="Verified At"
                            secondary={new Date(verificationResult.certificate.verifiedAt).toLocaleString()}
                            primaryTypographyProps={{ fontWeight: 500 }}
                          />
                        </ListItem>
                      </List>
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>

              {/* Actions */}
              <Card 
                sx={{ 
                  mb: 4,
                  background: 'linear-gradient(135deg, rgba(255,255,255,1) 0%, rgba(245,247,250,1) 100%)',
                }}
              >
                <CardContent sx={{ p: 3 }}>
                  <Typography variant="h6" gutterBottom fontWeight="bold">
                    Actions
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                    <Button
                      variant="contained"
                      startIcon={<Download />}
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
                    <Button
                      variant="outlined"
                      startIcon={<Share />}
                      onClick={handleShare}
                      sx={{
                        borderRadius: '8px',
                        px: 4,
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
                      Share Verification
                    </Button>
                  </Box>
                </CardContent>
              </Card>

              {/* Verification Details */}
              <Card
                sx={{
                  backdropFilter: 'blur(20px) saturate(180%)',
                  backgroundColor: 'rgba(255, 255, 255, 0.7)',
                  border: '1px solid rgba(255, 255, 255, 0.18)',
                  boxShadow: '0px 8px 32px rgba(0, 0, 0, 0.1)',
                }}
              >
                <CardContent sx={{ p: 3 }}>
                  <Typography variant="h6" gutterBottom fontWeight="bold">
                    Verification Details
                  </Typography>
                  <Paper 
                    variant="outlined" 
                    sx={{ 
                      p: 3, 
                      backgroundColor: 'rgba(255,255,255,0.7)',
                      borderRadius: '12px',
                      border: '1px solid rgba(25, 118, 210, 0.1)',
                    }}
                  >
                    <Typography variant="body1" color="text.secondary" gutterBottom sx={{ mb: 2, lineHeight: 1.8 }}>
                      This certificate has been verified using blockchain technology, ensuring its authenticity and immutability.
                    </Typography>
                    <Divider sx={{ my: 3 }} />
                    <List dense>
                      <ListItem sx={{ py: 1 }}>
                        <ListItemIcon>
                          <Verified color="primary" sx={{ fontSize: '1.8rem' }} />
                        </ListItemIcon>
                        <ListItemText
                          primary="Blockchain Verified"
                          secondary="Certificate data is stored on the blockchain and cannot be altered"
                          primaryTypographyProps={{ fontWeight: 600 }}
                        />
                      </ListItem>
                      <ListItem sx={{ py: 1 }}>
                        <ListItemIcon>
                          <CheckCircle color="success" sx={{ fontSize: '1.8rem' }} />
                        </ListItemIcon>
                        <ListItemText
                          primary="Immutable Record"
                          secondary="Certificate details are permanently recorded and timestamped"
                          primaryTypographyProps={{ fontWeight: 600 }}
                        />
                      </ListItem>
                      <ListItem sx={{ py: 1 }}>
                        <ListItemIcon>
                          <Verified color="primary" sx={{ fontSize: '1.8rem' }} />
                        </ListItemIcon>
                        <ListItemText
                          primary="Institution Verified"
                          secondary="Issuing institution is authorized and verified"
                          primaryTypographyProps={{ fontWeight: 600 }}
                        />
                      </ListItem>
                    </List>
                  </Paper>
                </CardContent>
              </Card>
            </>
          )}
        </>
      )}

      {/* About Verification */}
      <Card sx={{ mt: 4 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            About Blockchain Verification
          </Typography>
          <Typography variant="body1" paragraph>
            This certificate verification system uses blockchain technology to ensure the authenticity and integrity of academic certificates. 
            Each certificate is stored on the blockchain with cryptographic proof, making it impossible to forge or alter.
          </Typography>
          <Typography variant="body1">
            The verification process checks the certificate against the blockchain record, confirming its authenticity and current status.
          </Typography>
        </CardContent>
      </Card>
    </Container>
  );
};

export default CertificateVerification;
