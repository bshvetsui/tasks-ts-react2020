import { createGlobalStyle, DefaultTheme } from 'styled-components';

export const theme: DefaultTheme = {
  colors: {
    background: '#0d1117',
    surface: '#161b22',
    surfaceAlt: '#1f2933',
    border: '#30363d',
    textPrimary: '#f5f5f5',
    textMuted: '#94a3b8',
    accent: '#3b82f6',
    accentMuted: '#1d4ed8',
    danger: '#f87171',
    success: '#34d399',
  },
};

export const GlobalStyle = createGlobalStyle`
  *, *::before, *::after {
    box-sizing: border-box;
  }

  body {
    margin: 0;
    font-family: 'Inter', 'Segoe UI', sans-serif;
    background-color: ${({ theme }) => theme.colors.background};
    color: ${({ theme }) => theme.colors.textPrimary};
    min-height: 100vh;
  }

  #root {
    min-height: 100vh;
  }
`;
