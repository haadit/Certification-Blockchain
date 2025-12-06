import React from 'react';
import {
  Container,
  Typography,
  Box,
  Grid,
  Card,
  CardContent,
  CardActions,
  Button,
  Paper,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  useTheme,
} from '@mui/material';
import {
  School,
  Person,
  Business,
  Verified,
  Security,
  Speed,
  CheckCircle,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';


const Home = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  const features = [
    {
      icon: <Security />,
      title: 'Immutable Records',
      description: 'Certificates stored on blockchain cannot be altered or faked',
    },
    {
      icon: <Speed />,
      title: 'Instant Verification',
      description: 'Verify certificate authenticity in seconds with QR codes',
    },
    {
      icon: <Verified />,
      title: 'Trust & Transparency',
      description: 'Every certificate is traceable and time-stamped',
    },
  ];

  const userTypes = [
    {
      title: 'Institution Dashboard',
      description: 'Issue and manage digital certificates for your students',
      icon: <School />,
      path: '/institution',
      color: 'hsl(217, 91%, 60%)',
      gradient: 'linear-gradient(135deg, hsl(217, 91%, 60%), hsl(217, 91%, 70%))',
    },
    {
      title: 'Student Portal',
      description: 'View and share your digital certificates securely',
      icon: <Person />,
      path: '/student',
      color: 'hsl(142, 71%, 45%)',
      gradient: 'linear-gradient(135deg, hsl(142, 71%, 45%), hsl(142, 71%, 55%))',
    },
    {
      title: 'Employer Verification',
      description: 'Verify candidate certificates instantly and reliably',
      icon: <Business />,
      path: '/employer',
      color: 'hsl(36, 100%, 50%)',
      gradient: 'linear-gradient(135deg, hsl(36, 100%, 50%), hsl(36, 100%, 60%))',
    },
  ];

  const benefits = [
    'Eliminates fake certificates',
    'Reduces verification time',
    'Builds trust among institutions',
    'Automates verification process',
    'Provides immutable proof',
    'Enables instant verification',
  ];

  return (
    <Box>
      {/* Hero Section */}
      <Box
        sx={{
          background: isDark
            ? 'linear-gradient(135deg, hsl(217, 91%, 20%) 0%, hsl(280, 85%, 20%) 50%, hsl(217, 91%, 25%) 100%)'
            : 'linear-gradient(135deg, hsl(217, 91%, 60%) 0%, hsl(280, 85%, 60%) 50%, hsl(217, 91%, 65%) 100%)',
          color: 'white',
          py: { xs: 8, md: 12 },
          textAlign: 'center',
          position: 'relative',
          overflow: 'hidden',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: '-50%',
            left: '-50%',
            width: '200%',
            height: '200%',
            background: 'radial-gradient(circle at 30% 50%, rgba(255,255,255,0.15) 0%, transparent 50%)',
            animation: 'float 20s ease-in-out infinite',
            pointerEvents: 'none',
          },
          '&::after': {
            content: '""',
            position: 'absolute',
            top: '-50%',
            right: '-50%',
            width: '200%',
            height: '200%',
            background: 'radial-gradient(circle at 70% 80%, rgba(255,255,255,0.1) 0%, transparent 50%)',
            animation: 'float 15s ease-in-out infinite reverse',
            pointerEvents: 'none',
          },
          '@keyframes float': {
            '0%, 100%': { transform: 'translate(0, 0) rotate(0deg)' },
            '50%': { transform: 'translate(30px, -30px) rotate(5deg)' },
          },
        }}
      >
        <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1 }}>
          <Typography 
            variant="h2" 
            component="h1" 
            gutterBottom 
            sx={{
              fontSize: { xs: '2.8rem', md: '4rem' },
              fontWeight: 800,
              mb: 2,
              background: 'linear-gradient(135deg, #ffffff 0%, rgba(255,255,255,0.85) 100%)',
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              animation: 'fadeInUp 0.8s ease-out',
              '@keyframes fadeInUp': {
                '0%': {
                  opacity: 0,
                  transform: 'translateY(30px)',
                },
                '100%': {
                  opacity: 1,
                  transform: 'translateY(0)',
                },
              },
            }}
          >
            CertChain
          </Typography>
          <Typography 
            variant="h5" 
            component="h2" 
            gutterBottom 
            sx={{ 
              mb: 3, 
              opacity: 0.95,
              fontSize: { xs: '1.3rem', md: '1.6rem' },
              fontWeight: 600,
              animation: 'fadeInUp 0.8s ease-out 0.2s both',
            }}
          >
            Blockchain-Based Academic Certificate Verification System
          </Typography>
          <Typography 
            variant="h6" 
            sx={{ 
              mb: 6, 
              opacity: 0.9, 
              maxWidth: '800px', 
              mx: 'auto',
              fontSize: { xs: '1.05rem', md: '1.15rem' },
              lineHeight: 1.8,
              fontWeight: 400,
              animation: 'fadeInUp 0.8s ease-out 0.4s both',
            }}
          >
            Transform education verification with immutable blockchain technology. 
            Issue, verify, and manage academic certificates with complete transparency and security.
          </Typography>
          <Button
            variant="contained"
            size="large"
            sx={{
              background: 'linear-gradient(135deg, #ffffff 0%, rgba(255,255,255,0.95) 100%)',
              color: isDark ? 'hsl(217, 91%, 30%)' : 'hsl(217, 91%, 60%)',
              px: 6,
              py: 2,
              fontSize: '1.1rem',
              fontWeight: 700,
              borderRadius: '12px',
              boxShadow: '0px 8px 24px rgba(0,0,0,0.3)',
              animation: 'fadeInUp 0.8s ease-out 0.6s both, pulse 2s ease-in-out infinite',
              '@keyframes pulse': {
                '0%, 100%': { transform: 'scale(1)' },
                '50%': { transform: 'scale(1.02)' },
              },
              '&:hover': {
                background: 'linear-gradient(135deg, #ffffff 0%, rgba(255,255,255,0.9) 100%)',
                transform: 'translateY(-3px) scale(1.02)',
                boxShadow: '0px 12px 32px rgba(0,0,0,0.4)',
              },
            }}
            onClick={() => navigate('/institution')}
          >
            Get Started
          </Button>
        </Container>
      </Box>

      {/* Features Section */}
      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Typography variant="h3" component="h2" textAlign="center" gutterBottom fontWeight="bold">
          Why Choose CertChain?
        </Typography>
        <Typography variant="h6" textAlign="center" color="text.secondary" sx={{ mb: 6 }}>
          Revolutionary features that make certificate verification simple, secure, and reliable
        </Typography>
        
        <Grid container spacing={4}>
          {features.map((feature, index) => (
            <Grid item xs={12} md={4} key={index}>
              <Card 
                elevation={0}
                sx={{ 
                  height: '100%', 
                  textAlign: 'center',
                  position: 'relative',
                  overflow: 'hidden',
                  backdropFilter: 'blur(20px) saturate(150%)',
                  backgroundColor: isDark ? 'rgba(19, 26, 53, 0.8)' : 'rgba(255, 255, 255, 0.8)',
                  border: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid rgba(66, 165, 245, 0.2)',
                  boxShadow: isDark ? '0px 8px 32px rgba(0, 0, 0, 0.6)' : '0px 8px 32px rgba(66, 165, 245, 0.15)',
                  transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                  '&:hover': {
                    transform: 'translateY(-10px) scale(1.02)',
                    boxShadow: isDark 
                      ? '0px 16px 48px rgba(66, 165, 245, 0.4)'
                      : '0px 16px 48px rgba(66, 165, 245, 0.3)',
                    backgroundColor: isDark ? 'rgba(19, 26, 53, 0.95)' : 'rgba(255, 255, 255, 0.95)',
                    borderColor: 'hsl(217, 91%, 60%)',
                    '& .feature-icon': {
                      transform: 'scale(1.15) rotate(10deg)',
                      boxShadow: '0px 8px 24px rgba(66, 165, 245, 0.5)',
                    },
                  },
                }}
              >
                <CardContent sx={{ p: 5 }}>
                  <Box
                    className="feature-icon"
                    sx={{
                      display: 'inline-flex',
                      p: 3,
                      borderRadius: '50%',
                      background: 'linear-gradient(135deg, hsl(217, 91%, 60%), hsl(280, 85%, 60%))',
                      color: 'white',
                      mb: 3,
                      transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                      boxShadow: '0px 6px 20px rgba(66, 165, 245, 0.4)',
                      '& svg': {
                        fontSize: '2.8rem',
                      },
                    }}
                  >
                    {feature.icon}
                  </Box>
                  <Typography variant="h5" component="h3" gutterBottom fontWeight="bold" sx={{ mb: 2 }}>
                    {feature.title}
                  </Typography>
                  <Typography variant="body1" color="text.secondary" sx={{ lineHeight: 1.8, fontSize: '1.05rem' }}>
                    {feature.description}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* User Types Section */}
      <Box sx={{ backgroundColor: isDark ? 'background.default' : 'grey.50', py: 8 }}>
        <Container maxWidth="lg">
          <Typography variant="h3" component="h2" textAlign="center" gutterBottom fontWeight="bold">
            For Everyone
          </Typography>
          <Typography variant="h6" textAlign="center" color="text.secondary" sx={{ mb: 6 }}>
            Tailored solutions for institutions, students, and employers
          </Typography>
          
          <Grid container spacing={4}>
            {userTypes.map((userType, index) => (
              <Grid item xs={12} md={4} key={index}>
                <Card 
                  elevation={0}
                  sx={{ 
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    backdropFilter: 'blur(20px) saturate(150%)',
                    backgroundColor: isDark ? 'rgba(19, 26, 53, 0.8)' : 'rgba(255, 255, 255, 0.8)',
                    border: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid rgba(66, 165, 245, 0.2)',
                    boxShadow: isDark ? '0px 8px 32px rgba(0, 0, 0, 0.6)' : '0px 8px 32px rgba(66, 165, 245, 0.15)',
                    transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                    '&:hover': {
                      transform: 'translateY(-10px) scale(1.02)',
                      boxShadow: `0px 20px 50px ${userType.color}60`,
                      backgroundColor: isDark ? 'rgba(19, 26, 53, 0.95)' : 'rgba(255, 255, 255, 0.95)',
                      borderColor: userType.color,
                      '& .portal-icon': {
                        transform: 'scale(1.2) rotate(-10deg)',
                        boxShadow: `0px 8px 24px ${userType.color}80`,
                      },
                    },
                  }}
                >
                  <CardContent sx={{ p: 4, flexGrow: 1 }}>
                    <Box
                      className="portal-icon"
                      sx={{
                        display: 'inline-flex',
                        p: 2.5,
                        borderRadius: '50%',
                        background: userType.gradient,
                        color: 'white',
                        mb: 3,
                        transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                        boxShadow: `0px 6px 20px ${userType.color}50`,
                        '& svg': {
                          fontSize: '2.8rem',
                        },
                      }}
                    >
                      {userType.icon}
                    </Box>
                    <Typography variant="h5" component="h3" gutterBottom fontWeight="bold" sx={{ mb: 2 }}>
                      {userType.title}
                    </Typography>
                    <Typography variant="body1" color="text.secondary" sx={{ mb: 3, lineHeight: 1.8, fontSize: '1.05rem' }}>
                      {userType.description}
                    </Typography>
                  </CardContent>
                  <CardActions sx={{ p: 3, pt: 0 }}>
                    <Button
                      variant="contained"
                      fullWidth
                      onClick={() => navigate(userType.path)}
                      sx={{
                        background: userType.gradient,
                        py: 1.5,
                        fontWeight: 700,
                        fontSize: '1rem',
                        borderRadius: '10px',
                        boxShadow: `0px 4px 12px ${userType.color}50`,
                        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                        '&:hover': {
                          background: userType.gradient,
                          transform: 'translateY(-2px)',
                          boxShadow: `0px 8px 24px ${userType.color}70`,
                          filter: 'brightness(1.1)',
                        },
                      }}
                    >
                      Access Portal
                    </Button>
                  </CardActions>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* Benefits Section */}
      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Grid container spacing={6} alignItems="center">
          <Grid item xs={12} md={6}>
            <Typography variant="h3" component="h2" gutterBottom fontWeight="bold">
              Key Benefits
            </Typography>
            <Typography variant="h6" color="text.secondary" sx={{ mb: 4 }}>
              Experience the future of academic verification with blockchain technology
            </Typography>
            <List>
              {benefits.map((benefit, index) => (
                <ListItem key={index} sx={{ px: 0 }}>
                  <ListItemIcon>
                    <CheckCircle color="primary" />
                  </ListItemIcon>
                  <ListItemText primary={benefit} />
                </ListItem>
              ))}
            </List>
          </Grid>
          <Grid item xs={12} md={6}>
              <Paper
                elevation={0}
                sx={{
                  p: 6,
                  background: isDark
                    ? 'linear-gradient(135deg, hsl(217, 91%, 25%) 0%, hsl(280, 85%, 25%) 100%)'
                    : 'linear-gradient(135deg, hsl(217, 91%, 60%) 0%, hsl(280, 85%, 60%) 100%)',
                  color: 'white',
                  textAlign: 'center',
                  borderRadius: '20px',
                  position: 'relative',
                  overflow: 'hidden',
                  transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                  '&:hover': {
                    transform: 'translateY(-6px) scale(1.02)',
                    boxShadow: isDark
                      ? '0px 20px 50px rgba(66, 165, 245, 0.4)'
                      : '0px 20px 50px rgba(66, 165, 245, 0.3)',
                  },
                  '&::before': {
                    content: '""',
                    position: 'absolute',
                    top: '-50%',
                    right: '-50%',
                    width: '200%',
                    height: '200%',
                    background: 'radial-gradient(circle, rgba(255,255,255,0.15) 0%, transparent 70%)',
                    animation: 'rotate 20s linear infinite',
                    pointerEvents: 'none',
                  },
                  '@keyframes rotate': {
                    '0%': { transform: 'rotate(0deg)' },
                    '100%': { transform: 'rotate(360deg)' },
                  },
                }}
              >
                <Typography variant="h4" component="h3" gutterBottom fontWeight="bold" sx={{ position: 'relative', zIndex: 1, mb: 2 }}>
                  Ready to Get Started?
                </Typography>
                <Typography variant="h6" sx={{ mb: 4, opacity: 0.95, position: 'relative', zIndex: 1 }}>
                  Join the blockchain revolution in education
                </Typography>
                <Button
                  variant="contained"
                  size="large"
                  sx={{
                    background: 'linear-gradient(135deg, #ffffff 0%, rgba(255,255,255,0.95) 100%)',
                    color: isDark ? 'hsl(217, 91%, 30%)' : 'hsl(217, 91%, 60%)',
                    px: 6,
                    py: 2,
                    fontSize: '1.1rem',
                    fontWeight: 700,
                    borderRadius: '12px',
                    boxShadow: '0px 8px 24px rgba(0,0,0,0.3)',
                    position: 'relative',
                    zIndex: 1,
                    '&:hover': {
                      background: 'linear-gradient(135deg, #ffffff 0%, rgba(255,255,255,0.9) 100%)',
                      transform: 'translateY(-3px) scale(1.05)',
                      boxShadow: '0px 12px 32px rgba(0,0,0,0.4)',
                    },
                  }}
                  onClick={() => navigate('/institution/register')}
                >
                  Register Institution
                </Button>
              </Paper>
          </Grid>
        </Grid>
      </Container>

      {/* Footer */}
      <Box
        sx={{
          background: isDark
            ? 'linear-gradient(135deg, hsl(217, 91%, 15%) 0%, hsl(280, 85%, 15%) 100%)'
            : 'linear-gradient(135deg, hsl(217, 91%, 55%) 0%, hsl(280, 85%, 55%) 100%)',
          color: 'white',
          py: 6,
          textAlign: 'center',
          position: 'relative',
          borderTop: `1px solid ${isDark ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.2)'}`,
        }}
      >
        <Container maxWidth="lg">
          <Typography variant="h5" component="h3" gutterBottom fontWeight="bold" sx={{ mb: 1 }}>
            CertChain
          </Typography>
          <Typography variant="body1" sx={{ opacity: 0.9, mb: 2, fontSize: '1.05rem' }}>
            Blockchain-Powered Academic Certificate Verification System
          </Typography>
          <Typography variant="body2" sx={{ opacity: 0.7 }}>
            © 2024 CertChain. All rights reserved.
          </Typography>
        </Container>
      </Box>
    </Box>
  );
};

export default Home;
