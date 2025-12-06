import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Box,
  Card,
  CardContent,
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
  TextField,
} from '@mui/material';
import {
  CheckCircle,
  Cancel,
  Refresh,
  Visibility,
  Block,
} from '@mui/icons-material';
import { useWallet } from '../contexts/WalletContext';
import { institutionAPI } from '../services/api';

const AdminDashboard = () => {
  const { account, isConnected } = useWallet();
  const [institutions, setInstitutions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [approveDialogOpen, setApproveDialogOpen] = useState(false);
  const [selectedInstitution, setSelectedInstitution] = useState(null);

  useEffect(() => {
    if (isConnected) {
      loadInstitutions();
    }
  }, [isConnected]);

  const loadInstitutions = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await institutionAPI.getInstitutions();
      setInstitutions(response.institutions || []);
    } catch (error) {
      console.error('Error loading institutions:', error);
      setError('Failed to load institutions');
    } finally {
      setLoading(false);
    }
  };

  const handleApproveInstitution = async (institution) => {
    setSelectedInstitution(institution);
    setApproveDialogOpen(true);
  };

  const confirmApprove = async () => {
    try {
      setLoading(true);
      setError(null);
      
      await institutionAPI.authorizeInstitution(selectedInstitution.id, account);
      
      setSuccess(`Institution "${selectedInstitution.name}" approved successfully!`);
      setApproveDialogOpen(false);
      setSelectedInstitution(null);
      
      // Reload institutions
      loadInstitutions();
    } catch (error) {
      console.error('Error approving institution:', error);
      setError('Failed to approve institution');
    } finally {
      setLoading(false);
    }
  };

  const getStatusChip = (isActive) => {
    return (
      <Chip
        icon={isActive ? <CheckCircle /> : <Block />}
        label={isActive ? 'Active' : 'Pending'}
        color={isActive ? 'success' : 'warning'}
        variant="outlined"
      />
    );
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
  };

  const formatAddress = (address) => {
    if (!address) return '';
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  if (!isConnected) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Alert severity="warning">
          Please connect your wallet to access the admin dashboard.
        </Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom fontWeight="bold">
          Admin Dashboard
        </Typography>
        <Typography variant="h6" color="text.secondary">
          Manage institution approvals and system administration
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          Connected as: {formatAddress(account)}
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

      {/* Statistics */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h4" color="primary" fontWeight="bold">
                {institutions.length}
              </Typography>
              <Typography variant="h6" color="text.secondary">
                Total Institutions
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h4" color="success.main" fontWeight="bold">
                {institutions.filter(inst => inst.is_active).length}
              </Typography>
              <Typography variant="h6" color="text.secondary">
                Active Institutions
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h4" color="warning.main" fontWeight="bold">
                {institutions.filter(inst => !inst.is_active).length}
              </Typography>
              <Typography variant="h6" color="text.secondary">
                Pending Approval
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Actions */}
      <Card sx={{ mb: 4 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Quick Actions
          </Typography>
          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
            <Button
              variant="outlined"
              startIcon={<Refresh />}
              onClick={loadInstitutions}
              disabled={loading}
            >
              Refresh
            </Button>
          </Box>
        </CardContent>
      </Card>

      {/* Institutions Table */}
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Institution Management
          </Typography>
          <TableContainer component={Paper} variant="outlined">
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Name</TableCell>
                  <TableCell>Email</TableCell>
                  <TableCell>Wallet Address</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Created</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {institutions.map((institution) => (
                  <TableRow key={institution.id}>
                    <TableCell>
                      <Box>
                        <Typography variant="body1" fontWeight="bold">
                          {institution.name}
                        </Typography>
                        {institution.contact_person && (
                          <Typography variant="body2" color="text.secondary">
                            Contact: {institution.contact_person}
                          </Typography>
                        )}
                      </Box>
                    </TableCell>
                    <TableCell>{institution.email}</TableCell>
                    <TableCell>
                      <Tooltip title={institution.wallet_address}>
                        <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>
                          {formatAddress(institution.wallet_address)}
                        </Typography>
                      </Tooltip>
                    </TableCell>
                    <TableCell>
                      {getStatusChip(institution.is_active)}
                    </TableCell>
                    <TableCell>
                      {formatDate(institution.created_at)}
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', gap: 1 }}>
                        {!institution.is_active && (
                          <Tooltip title="Approve Institution">
                            <IconButton
                              size="small"
                              color="success"
                              onClick={() => handleApproveInstitution(institution)}
                            >
                              <CheckCircle />
                            </IconButton>
                          </Tooltip>
                        )}
                        <Tooltip title="View Details">
                          <IconButton
                            size="small"
                            onClick={() => {
                              console.log('Institution details:', institution);
                            }}
                          >
                            <Visibility />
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

      {/* Approval Confirmation Dialog */}
      <Dialog open={approveDialogOpen} onClose={() => setApproveDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Approve Institution</DialogTitle>
        <DialogContent>
          {selectedInstitution && (
            <Box sx={{ pt: 2 }}>
              <Typography variant="h6" gutterBottom>
                {selectedInstitution.name}
              </Typography>
              <Typography variant="body1" color="text.secondary" gutterBottom>
                Email: {selectedInstitution.email}
              </Typography>
              <Typography variant="body1" color="text.secondary" gutterBottom>
                Wallet: {selectedInstitution.wallet_address}
              </Typography>
              <Typography variant="body1" color="text.secondary" gutterBottom>
                Contact: {selectedInstitution.contact_person}
              </Typography>
              {selectedInstitution.description && (
                <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                  Description: {selectedInstitution.description}
                </Typography>
              )}
              <Alert severity="warning" sx={{ mt: 2 }}>
                This action will authorize the institution to issue certificates on the blockchain.
              </Alert>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setApproveDialogOpen(false)}>Cancel</Button>
          <Button
            onClick={confirmApprove}
            variant="contained"
            color="success"
            disabled={loading}
          >
            {loading ? <CircularProgress size={24} /> : 'Approve Institution'}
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

export default AdminDashboard;

