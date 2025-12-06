import React, { useState } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  Menu,
  MenuItem,
  IconButton,
  Chip,
  useTheme,
  useMediaQuery,
  Tooltip,
} from '@mui/material';
import {
  AccountBalanceWallet,
  School,
  Person,
  Business,
  AdminPanelSettings,
  Menu as MenuIcon,
  Brightness4,
  Brightness7,
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import { useWallet } from '../contexts/WalletContext';
import { useThemeMode } from '../contexts/ThemeContext';

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { account, isConnected, connectWallet, disconnectWallet, isLoading } = useWallet();
  const { mode, toggleTheme } = useThemeMode();
  const [anchorEl, setAnchorEl] = useState(null);
  const [mobileMenuAnchor, setMobileMenuAnchor] = useState(null);

  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleMobileMenuOpen = (event) => {
    setMobileMenuAnchor(event.currentTarget);
  };

  const handleMobileMenuClose = () => {
    setMobileMenuAnchor(null);
  };

  const handleConnectWallet = async () => {
    try {
      await connectWallet();
    } catch (error) {
      console.error('Failed to connect wallet:', error);
    }
  };

  const handleDisconnectWallet = () => {
    disconnectWallet();
    handleMenuClose();
  };

  const handleNavigation = (path) => {
    navigate(path);
    handleMobileMenuClose();
  };

  const formatAddress = (address) => {
    if (!address) return '';
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const navigationItems = [
    { label: 'Home', path: '/', icon: null },
    { label: 'Institution', path: '/institution', icon: <School /> },
    { label: 'Student', path: '/student', icon: <Person /> },
    { label: 'Employer', path: '/employer', icon: <Business /> },
    { label: 'Admin', path: '/admin', icon: <AdminPanelSettings /> },
  ];

  return (
    <AppBar 
      position="static" 
      elevation={0}
      sx={{
        background: mode === 'light'
          ? 'linear-gradient(135deg, hsl(217, 91%, 60%) 0%, hsl(280, 85%, 60%) 100%)'
          : 'linear-gradient(135deg, hsl(217, 91%, 25%) 0%, hsl(280, 85%, 25%) 100%)',
        backdropFilter: 'blur(20px) saturate(180%)',
        borderBottom: `1px solid ${mode === 'light' ? 'rgba(255, 255, 255, 0.2)' : 'rgba(255, 255, 255, 0.1)'}`,
        boxShadow: mode === 'light'
          ? '0px 4px 20px rgba(66, 165, 245, 0.3)'
          : '0px 4px 20px rgba(0, 0, 0, 0.5)',
      }}
    >
      <Toolbar sx={{ py: 1.5 }}>
        <Typography
          variant="h6"
          component="div"
          sx={{ 
            flexGrow: 1, 
            cursor: 'pointer',
            fontWeight: 800,
            fontSize: '1.6rem',
            background: 'linear-gradient(135deg, #ffffff 0%, rgba(255,255,255,0.8) 100%)',
            backgroundClip: 'text',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            letterSpacing: '-0.02em',
            '&:hover': {
              transform: 'scale(1.05)',
              filter: 'drop-shadow(0px 2px 8px rgba(255,255,255,0.5))',
            },
          }}
          onClick={() => navigate('/')}
        >
          CertChain
        </Typography>

        {isMobile ? (
          <>
            <Tooltip title={mode === 'light' ? 'Dark Mode' : 'Light Mode'}>
              <IconButton
                color="inherit"
                onClick={toggleTheme}
                sx={{
                  mr: 1,
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  '&:hover': {
                    transform: 'rotate(180deg) scale(1.1)',
                    backgroundColor: 'rgba(255,255,255,0.15)',
                  },
                }}
              >
                {mode === 'light' ? <Brightness4 /> : <Brightness7 />}
              </IconButton>
            </Tooltip>
            <IconButton
              color="inherit"
              onClick={handleMobileMenuOpen}
              sx={{ 
                ml: 1,
                transition: 'all 0.3s ease',
                '&:hover': {
                  backgroundColor: 'rgba(255,255,255,0.15)',
                  transform: 'scale(1.1)',
                },
              }}
            >
              <MenuIcon />
            </IconButton>
            <Menu
              anchorEl={mobileMenuAnchor}
              open={Boolean(mobileMenuAnchor)}
              onClose={handleMobileMenuClose}
              PaperProps={{
                sx: {
                  mt: 1,
                  minWidth: 200,
                },
              }}
            >
              {navigationItems.map((item) => (
                <MenuItem
                  key={item.path}
                  onClick={() => handleNavigation(item.path)}
                  selected={location.pathname === item.path}
                  sx={{
                    py: 1.5,
                    '&.Mui-selected': {
                      background: 'linear-gradient(135deg, hsl(217, 91%, 95%), hsl(280, 85%, 95%))',
                      fontWeight: 600,
                    },
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    {item.icon}
                    {item.label}
                  </Box>
                </MenuItem>
              ))}
            </Menu>
          </>
        ) : (
          <Box sx={{ display: 'flex', gap: 0.5, mr: 2 }}>
            {navigationItems.map((item) => (
              <Button
                key={item.path}
                color="inherit"
                onClick={() => navigate(item.path)}
                startIcon={item.icon}
                sx={{
                  backgroundColor: location.pathname === item.path 
                    ? 'rgba(255,255,255,0.25)' 
                    : 'transparent',
                  borderRadius: '10px',
                  px: 2.5,
                  py: 1,
                  fontWeight: location.pathname === item.path ? 700 : 600,
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  position: 'relative',
                  '&:hover': {
                    backgroundColor: 'rgba(255,255,255,0.2)',
                    transform: 'translateY(-2px)',
                    boxShadow: '0px 4px 12px rgba(0,0,0,0.2)',
                  },
                  ...(location.pathname === item.path && {
                    '&::after': {
                      content: '""',
                      position: 'absolute',
                      bottom: 4,
                      left: '50%',
                      transform: 'translateX(-50%)',
                      width: '70%',
                      height: '3px',
                      background: 'linear-gradient(90deg, transparent, white, transparent)',
                      borderRadius: '2px 2px 0 0',
                    },
                  }),
                }}
              >
                {item.label}
              </Button>
            ))}
          </Box>
        )}

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          {!isMobile && (
            <Tooltip title={mode === 'light' ? 'Dark Mode' : 'Light Mode'}>
              <IconButton
                color="inherit"
                onClick={toggleTheme}
                sx={{
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  '&:hover': {
                    transform: 'rotate(180deg) scale(1.15)',
                    backgroundColor: 'rgba(255,255,255,0.15)',
                  },
                }}
              >
                {mode === 'light' ? <Brightness4 /> : <Brightness7 />}
              </IconButton>
            </Tooltip>
          )}
          
          {isConnected ? (
            <>
              <Chip
                icon={<AccountBalanceWallet />}
                label={formatAddress(account)}
                onClick={handleMenuOpen}
                sx={{ 
                  color: 'white',
                  borderColor: 'rgba(255,255,255,0.6)',
                  backgroundColor: 'rgba(255,255,255,0.15)',
                  backdropFilter: 'blur(10px)',
                  fontWeight: 700,
                  fontSize: '0.9rem',
                  height: '38px',
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  cursor: 'pointer',
                  border: '2px solid rgba(255,255,255,0.3)',
                  '&:hover': {
                    backgroundColor: 'rgba(255,255,255,0.25)',
                    borderColor: 'white',
                    transform: 'scale(1.05)',
                    boxShadow: '0px 4px 16px rgba(255,255,255,0.3)',
                  },
                  '& .MuiChip-icon': {
                    color: 'white',
                  },
                }}
              />
              <Menu
                anchorEl={anchorEl}
                open={Boolean(anchorEl)}
                onClose={handleMenuClose}
                anchorOrigin={{
                  vertical: 'bottom',
                  horizontal: 'right',
                }}
                transformOrigin={{
                  vertical: 'top',
                  horizontal: 'right',
                }}
                PaperProps={{
                  sx: {
                    mt: 1,
                  },
                }}
              >
                <MenuItem 
                  onClick={handleDisconnectWallet}
                  sx={{
                    color: 'error.main',
                    fontWeight: 600,
                    '&:hover': {
                      backgroundColor: 'error.light',
                      color: 'white',
                    },
                  }}
                >
                  Disconnect Wallet
                </MenuItem>
              </Menu>
            </>
          ) : (
            <Button
              color="inherit"
              variant="outlined"
              startIcon={<AccountBalanceWallet />}
              onClick={handleConnectWallet}
              disabled={isLoading}
              sx={{
                borderColor: 'rgba(255,255,255,0.7)',
                color: 'white',
                borderRadius: '10px',
                borderWidth: '2px',
                px: 3,
                py: 1,
                fontWeight: 700,
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                '&:hover': {
                  backgroundColor: 'rgba(255,255,255,0.2)',
                  borderColor: 'white',
                  borderWidth: '2px',
                  transform: 'translateY(-2px)',
                  boxShadow: '0px 6px 16px rgba(0,0,0,0.3)',
                },
                '&:disabled': {
                  borderColor: 'rgba(255,255,255,0.3)',
                  color: 'rgba(255,255,255,0.5)',
                },
              }}
            >
              {isLoading ? 'Connecting...' : 'Connect Wallet'}
            </Button>
          )}
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;
