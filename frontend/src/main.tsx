import ReactDOM from 'react-dom/client';

import { AppProviders } from './app/providers/app-providers';
import { AppRouter } from './app/router/app-router';
import './styles.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <AppProviders>
    <AppRouter />
  </AppProviders>,
);
