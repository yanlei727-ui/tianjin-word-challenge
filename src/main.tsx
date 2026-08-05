import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import appStyles from './index.css?inline';

const styleElement = document.createElement('style');
styleElement.dataset.appStyles = '淳淳英语';
styleElement.textContent = appStyles;
document.head.appendChild(styleElement);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
