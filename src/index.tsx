import React from 'react';
import ReactDOM from 'react-dom';
import ReactModal from 'react-modal';
import { ThemeProvider } from 'styled-components';
import App from './App';
import { GlobalStyle } from './styles/global';
import { darkTheme } from './styles/themes';

ReactModal.setAppElement('#root');

ReactDOM.render(
  <React.StrictMode>
    <ThemeProvider theme={darkTheme}>
      <GlobalStyle />
      <App />
    </ThemeProvider>
  </React.StrictMode>,
  document.getElementById('root'),
);
