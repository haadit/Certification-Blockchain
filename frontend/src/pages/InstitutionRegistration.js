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
} from '@mui/material';
import { useWallet } from '../contexts/WalletContext';
import { institutionAPI } from '../services/api';

const InstitutionRegistration = () => {
  const { account, isConnected } = useWallet();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    contactPerson: '',
    website: '',
    description: '',
  });

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    
    if (!isConnected) {
      setError('Please connect your wallet first');
      return;
    }

    if (!formData.name || !formData.email) {
      setError('Please fill in all required fields');
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const response = await institutionAPI.registerInstitution({
        ...formData,
        address: account,
      });

      setSuccess('Institution registered successfully! Awaiting admin approval.');
      setFormData({
        name: '',
        email: '',
        contactPerson: '',
        website: '',
        description: '',
      });
    } catch (error) {
      console.error('Error registering institution:', error);
      setError(error.response?.data?.error || 'Failed to register institution');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom fontWeight="bold">
          Register Institution
        </Typography>
        <Typography variant="h6" color="text.secondary">
          Register your educational institution to start issuing blockchain certificates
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

      <Card>
        <CardContent>
          <form onSubmit={handleSubmit}>
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <Alert severity="info">
                  Please ensure your wallet is connected. Your wallet address will be used as the institution identifier.
                </Alert>
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Institution Name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  helperText="Official name of your institution"
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Email Address"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                  helperText="Official contact email"
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Contact Person"
                  name="contactPerson"
                  value={formData.contactPerson}
                  onChange={handleInputChange}
                  helperText="Name of the primary contact person"
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Website"
                  name="website"
                  value={formData.website}
                  onChange={handleInputChange}
                  helperText="Institution website URL"
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Description"
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  multiline
                  rows={4}
                  helperText="Brief description of your institution"
                />
              </Grid>

              <Grid item xs={12}>
                <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
                  <Button
                    type="submit"
                    variant="contained"
                    size="large"
                    disabled={loading || !isConnected}
                  >
                    {loading ? <CircularProgress size={24} /> : 'Register Institution'}
                  </Button>
                </Box>
              </Grid>
            </Grid>
          </form>
        </CardContent>
      </Card>

      <Card sx={{ mt: 4 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Registration Process
          </Typography>
          <Box component="ol" sx={{ pl: 2 }}>
            <li>
              <Typography variant="body1">
                <strong>Submit Registration:</strong> Fill out the form above with your institution details.
              </Typography>
            </li>
            <li>
              <Typography variant="body1">
                <strong>Admin Review:</strong> Your registration will be reviewed by our admin team.
              </Typography>
            </li>
            <li>
              <Typography variant="body1">
                <strong>Blockchain Authorization:</strong> Once approved, your wallet will be authorized on the blockchain.
              </Typography>
            </li>
            <li>
              <Typography variant="body1">
                <strong>Start Issuing:</strong> You can then start issuing certificates through the institution dashboard.
              </Typography>
            </li>
          </Box>
        </CardContent>
      </Card>
    </Container>
  );
};

export default InstitutionRegistration;
