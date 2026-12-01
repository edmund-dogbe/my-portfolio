import React from 'react';
import ReactDOM from 'react-dom/client';
import '@fontsource-variable/inter/wght.css';
import '@fontsource/cal-sans/400.css';
import './index.css';
import App from './App';
import { initAnalytics, trackPageView } from './utils/analytics';

// Initialize analytics
initAnalytics();

// Track initial page view
trackPageView(window.location.pathname);

const container = document.getElementById('root');
// createRoot replaces the prerendered markup with new nodes. Its entrance animation has already
// played, so the replacements must not fade in from zero a second time.
if (container.hasChildNodes()) document.documentElement.classList.add('static-replaced');
const root = ReactDOM.createRoot(container);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
