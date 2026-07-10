import React from 'react'
import ReactDOM from 'react-dom/client'
import App from '@/App.jsx'
import '@/index.css'

// Sync dark class with system preference
const syncDarkMode = () => {
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  document.documentElement.classList.toggle('dark', prefersDark);
};

syncDarkMode();
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', syncDarkMode);

ReactDOM.createRoot(document.getElementById('root')).render(
  <App />
)