import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { ThemeProvider as MuiThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';

const ThemeContext = createContext();

export const useThemeMode = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useThemeMode must be used within ThemeProvider');
  }
  return context;
};

export const ThemeProvider = ({ children }) => {
  const [mode, setMode] = useState(() => {
    const savedMode = localStorage.getItem('themeMode');
    return savedMode || 'light';
  });

  useEffect(() => {
    localStorage.setItem('themeMode', mode);
  }, [mode]);

  const toggleTheme = () => {
    setMode((prevMode) => (prevMode === 'light' ? 'dark' : 'light'));
  };

  const theme = useMemo(
    () =>
      createTheme({
        palette: {
          mode,
          primary: {
            main: mode === 'light' ? 'hsl(217, 91%, 60%)' : 'hsl(217, 91%, 65%)',
            light: mode === 'light' ? 'hsl(217, 91%, 70%)' : 'hsl(217, 91%, 75%)',
            dark: mode === 'light' ? 'hsl(217, 91%, 50%)' : 'hsl(217, 91%, 55%)',
            contrastText: '#ffffff',
          },
          secondary: {
            main: mode === 'light' ? 'hsl(280, 85%, 60%)' : 'hsl(280, 85%, 65%)',
            light: mode === 'light' ? 'hsl(280, 85%, 70%)' : 'hsl(280, 85%, 75%)',
            dark: mode === 'light' ? 'hsl(280, 85%, 50%)' : 'hsl(280, 85%, 55%)',
            contrastText: '#ffffff',
          },
          success: {
            main: mode === 'light' ? 'hsl(142, 71%, 45%)' : 'hsl(142, 71%, 50%)',
            light: mode === 'light' ? 'hsl(142, 71%, 55%)' : 'hsl(142, 71%, 60%)',
            dark: mode === 'light' ? 'hsl(142, 71%, 35%)' : 'hsl(142, 71%, 40%)',
          },
          warning: {
            main: mode === 'light' ? 'hsl(36, 100%, 50%)' : 'hsl(36, 100%, 55%)',
            light: mode === 'light' ? 'hsl(36, 100%, 60%)' : 'hsl(36, 100%, 65%)',
            dark: mode === 'light' ? 'hsl(36, 100%, 40%)' : 'hsl(36, 100%, 45%)',
          },
          error: {
            main: mode === 'light' ? 'hsl(0, 84%, 60%)' : 'hsl(0, 84%, 65%)',
            light: mode === 'light' ? 'hsl(0, 84%, 70%)' : 'hsl(0, 84%, 75%)',
            dark: mode === 'light' ? 'hsl(0, 84%, 50%)' : 'hsl(0, 84%, 55%)',
          },
          background: {
            default: mode === 'light' ? '#f8f9fa' : '#0a0e27',
            paper: mode === 'light' ? '#ffffff' : '#131a35',
          },
          text: {
            primary: mode === 'light' ? 'rgba(0, 0, 0, 0.87)' : 'rgba(255, 255, 255, 0.95)',
            secondary: mode === 'light' ? 'rgba(0, 0, 0, 0.6)' : 'rgba(255, 255, 255, 0.7)',
          },
          divider: mode === 'light' ? 'rgba(0, 0, 0, 0.12)' : 'rgba(255, 255, 255, 0.12)',
        },
        typography: {
          fontFamily: [
            'Inter',
            'Roboto',
            'Noto Sans Devanagari',
            'Noto Sans Tamil',
            'Noto Sans Telugu',
            'Noto Sans Bengali',
            'Noto Sans Gujarati',
            'Noto Sans Kannada',
            '-apple-system',
            'BlinkMacSystemFont',
            'Arial',
            'sans-serif',
          ].join(','),
          h1: {
            fontWeight: 800,
            letterSpacing: '-0.02em',
            lineHeight: 1.2,
          },
          h2: {
            fontWeight: 700,
            letterSpacing: '-0.01em',
            lineHeight: 1.3,
          },
          h3: {
            fontWeight: 700,
            lineHeight: 1.3,
          },
          h4: {
            fontWeight: 600,
            lineHeight: 1.4,
          },
          h5: {
            fontWeight: 600,
            lineHeight: 1.4,
          },
          h6: {
            fontWeight: 600,
            lineHeight: 1.5,
          },
          button: {
            textTransform: 'none',
            fontWeight: 600,
            letterSpacing: '0.02em',
          },
          body1: {
            lineHeight: 1.7,
          },
          body2: {
            lineHeight: 1.6,
          },
        },
        shape: {
          borderRadius: 12,
        },
        shadows: [
          'none',
          mode === 'light' ? '0px 2px 4px rgba(0,0,0,0.04)' : '0px 2px 4px rgba(0,0,0,0.3)',
          mode === 'light' ? '0px 4px 8px rgba(0,0,0,0.06)' : '0px 4px 8px rgba(0,0,0,0.4)',
          mode === 'light' ? '0px 8px 16px rgba(0,0,0,0.08)' : '0px 8px 16px rgba(0,0,0,0.5)',
          mode === 'light' ? '0px 12px 24px rgba(0,0,0,0.1)' : '0px 12px 24px rgba(0,0,0,0.6)',
          mode === 'light' ? '0px 16px 32px rgba(0,0,0,0.12)' : '0px 16px 32px rgba(0,0,0,0.7)',
          mode === 'light' ? '0px 20px 40px rgba(0,0,0,0.14)' : '0px 20px 40px rgba(0,0,0,0.8)',
          mode === 'light' ? '0px 24px 48px rgba(0,0,0,0.16)' : '0px 24px 48px rgba(0,0,0,0.9)',
          mode === 'light' ? '0px 28px 56px rgba(0,0,0,0.18)' : '0px 28px 56px rgba(0,0,0,1.0)',
          mode === 'light' ? '0px 32px 64px rgba(0,0,0,0.20)' : '0px 32px 64px rgba(0,0,0,1.0)',
          mode === 'light' ? '0px 36px 72px rgba(0,0,0,0.22)' : '0px 36px 72px rgba(0,0,0,1.0)',
          mode === 'light' ? '0px 40px 80px rgba(0,0,0,0.24)' : '0px 40px 80px rgba(0,0,0,1.0)',
          mode === 'light' ? '0px 44px 88px rgba(0,0,0,0.26)' : '0px 44px 88px rgba(0,0,0,1.0)',
          mode === 'light' ? '0px 48px 96px rgba(0,0,0,0.28)' : '0px 48px 96px rgba(0,0,0,1.0)',
          mode === 'light' ? '0px 52px 104px rgba(0,0,0,0.30)' : '0px 52px 104px rgba(0,0,0,1.0)',
          mode === 'light' ? '0px 56px 112px rgba(0,0,0,0.32)' : '0px 56px 112px rgba(0,0,0,1.0)',
          mode === 'light' ? '0px 60px 120px rgba(0,0,0,0.34)' : '0px 60px 120px rgba(0,0,0,1.0)',
          mode === 'light' ? '0px 64px 128px rgba(0,0,0,0.36)' : '0px 64px 128px rgba(0,0,0,1.0)',
          mode === 'light' ? '0px 68px 136px rgba(0,0,0,0.38)' : '0px 68px 136px rgba(0,0,0,1.0)',
          mode === 'light' ? '0px 72px 144px rgba(0,0,0,0.40)' : '0px 72px 144px rgba(0,0,0,1.0)',
          mode === 'light' ? '0px 76px 152px rgba(0,0,0,0.42)' : '0px 76px 152px rgba(0,0,0,1.0)',
          mode === 'light' ? '0px 80px 160px rgba(0,0,0,0.44)' : '0px 80px 160px rgba(0,0,0,1.0)',
          mode === 'light' ? '0px 84px 168px rgba(0,0,0,0.46)' : '0px 84px 168px rgba(0,0,0,1.0)',
          mode === 'light' ? '0px 88px 176px rgba(0,0,0,0.48)' : '0px 88px 176px rgba(0,0,0,1.0)',
          mode === 'light' ? '0px 92px 184px rgba(0,0,0,0.50)' : '0px 92px 184px rgba(0,0,0,1.0)',
        ],
        components: {
          MuiCssBaseline: {
            styleOverrides: {
              body: {
                scrollBehavior: 'smooth',
                '&::-webkit-scrollbar': {
                  width: '10px',
                  height: '10px',
                },
                '&::-webkit-scrollbar-track': {
                  background: mode === 'light' ? '#f1f1f1' : '#1a1a2e',
                  borderRadius: '5px',
                },
                '&::-webkit-scrollbar-thumb': {
                  background: mode === 'light' 
                    ? 'linear-gradient(135deg, hsl(217, 91%, 60%), hsl(280, 85%, 60%))'
                    : 'linear-gradient(135deg, hsl(217, 91%, 65%), hsl(280, 85%, 65%))',
                  borderRadius: '5px',
                  '&:hover': {
                    background: mode === 'light'
                      ? 'linear-gradient(135deg, hsl(217, 91%, 50%), hsl(280, 85%, 50%))'
                      : 'linear-gradient(135deg, hsl(217, 91%, 55%), hsl(280, 85%, 55%))',
                  },
                },
              },
            },
          },
          MuiButton: {
            styleOverrides: {
              root: {
                borderRadius: '10px',
                padding: '10px 28px',
                fontSize: '0.95rem',
                fontWeight: 600,
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                '&:hover': {
                  transform: 'translateY(-2px)',
                  boxShadow: mode === 'light' 
                    ? '0px 8px 20px rgba(0,0,0,0.15)'
                    : '0px 8px 20px rgba(0,0,0,0.6)',
                },
                '&:active': {
                  transform: 'translateY(0)',
                },
              },
              contained: {
                background: mode === 'light'
                  ? 'linear-gradient(135deg, hsl(217, 91%, 60%), hsl(280, 85%, 60%))'
                  : 'linear-gradient(135deg, hsl(217, 91%, 65%), hsl(280, 85%, 65%))',
                boxShadow: mode === 'light'
                  ? '0px 4px 12px rgba(66, 165, 245, 0.3)'
                  : '0px 4px 12px rgba(66, 165, 245, 0.5)',
                '&:hover': {
                  background: mode === 'light'
                    ? 'linear-gradient(135deg, hsl(217, 91%, 55%), hsl(280, 85%, 55%))'
                    : 'linear-gradient(135deg, hsl(217, 91%, 60%), hsl(280, 85%, 60%))',
                  boxShadow: mode === 'light'
                    ? '0px 8px 24px rgba(66, 165, 245, 0.4)'
                    : '0px 8px 24px rgba(66, 165, 245, 0.6)',
                },
              },
              outlined: {
                borderWidth: '2px',
                '&:hover': {
                  borderWidth: '2px',
                  backgroundColor: mode === 'light' 
                    ? 'rgba(66, 165, 245, 0.08)'
                    : 'rgba(66, 165, 245, 0.15)',
                },
              },
            },
          },
          MuiTextField: {
            styleOverrides: {
              root: {
                '& .MuiOutlinedInput-root': {
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  '&:hover': {
                    transform: 'translateY(-1px)',
                  },
                  '&.Mui-focused': {
                    transform: 'translateY(-1px)',
                    boxShadow: mode === 'light'
                      ? '0px 4px 12px rgba(66, 165, 245, 0.2)'
                      : '0px 4px 12px rgba(66, 165, 245, 0.4)',
                  },
                },
              },
            },
          },
          MuiPaper: {
            styleOverrides: {
              root: {
                backgroundImage: 'none',
                backgroundColor: mode === 'light' ? '#ffffff' : '#131a35',
              },
              elevation1: {
                boxShadow: mode === 'light' 
                  ? '0px 2px 8px rgba(0,0,0,0.06)'
                  : '0px 2px 8px rgba(0,0,0,0.4)',
              },
              elevation2: {
                boxShadow: mode === 'light'
                  ? '0px 4px 12px rgba(0,0,0,0.08)'
                  : '0px 4px 12px rgba(0,0,0,0.5)',
              },
              elevation3: {
                boxShadow: mode === 'light'
                  ? '0px 8px 16px rgba(0,0,0,0.1)'
                  : '0px 8px 16px rgba(0,0,0,0.6)',
              },
            },
          },
          MuiAppBar: {
            styleOverrides: {
              root: {
                boxShadow: mode === 'light'
                  ? '0px 2px 12px rgba(0,0,0,0.08)'
                  : '0px 2px 12px rgba(0,0,0,0.6)',
                backdropFilter: 'blur(20px) saturate(180%)',
                backgroundColor: mode === 'light'
                  ? 'rgba(66, 165, 245, 0.85)'
                  : 'rgba(19, 26, 53, 0.85)',
                borderBottom: mode === 'light'
                  ? '1px solid rgba(255, 255, 255, 0.2)'
                  : '1px solid rgba(255, 255, 255, 0.1)',
              },
            },
          },
          MuiCard: {
            styleOverrides: {
              root: {
                transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                backgroundColor: mode === 'light' 
                  ? 'rgba(255, 255, 255, 0.9)'
                  : 'rgba(19, 26, 53, 0.9)',
                backdropFilter: 'blur(10px) saturate(150%)',
                border: mode === 'light'
                  ? '1px solid rgba(255, 255, 255, 0.5)'
                  : '1px solid rgba(255, 255, 255, 0.1)',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: mode === 'light'
                    ? '0px 12px 32px rgba(66, 165, 245, 0.2)'
                    : '0px 12px 32px rgba(66, 165, 245, 0.4)',
                },
              },
            },
          },
          MuiDialog: {
            styleOverrides: {
              paper: {
                backdropFilter: 'blur(20px) saturate(180%)',
                backgroundColor: mode === 'light'
                  ? 'rgba(255, 255, 255, 0.95)'
                  : 'rgba(19, 26, 53, 0.95)',
                border: mode === 'light'
                  ? '1px solid rgba(255, 255, 255, 0.3)'
                  : '1px solid rgba(255, 255, 255, 0.1)',
                boxShadow: mode === 'light'
                  ? '0px 12px 40px rgba(0, 0, 0, 0.15)'
                  : '0px 12px 40px rgba(0, 0, 0, 0.8)',
              },
            },
          },
          MuiChip: {
            styleOverrides: {
              root: {
                transition: 'all 0.2s ease-in-out',
                fontWeight: 600,
                '&:hover': {
                  transform: 'scale(1.05)',
                },
              },
            },
          },
          MuiTableCell: {
            styleOverrides: {
              root: {
                borderBottom: mode === 'light'
                  ? '1px solid rgba(0, 0, 0, 0.08)'
                  : '1px solid rgba(255, 255, 255, 0.08)',
              },
              head: {
                fontWeight: 700,
                backgroundColor: mode === 'light'
                  ? 'rgba(66, 165, 245, 0.08)'
                  : 'rgba(66, 165, 245, 0.15)',
              },
            },
          },
        },
      }),
    [mode]
  );

  return (
    <ThemeContext.Provider value={{ mode, toggleTheme }}>
      <MuiThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </MuiThemeProvider>
    </ThemeContext.Provider>
  );
};
