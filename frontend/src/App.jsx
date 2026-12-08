import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { SystemStatusProvider } from './context/SystemStatusContext';
import { AppRoutes } from './routes/AppRoutes';

export default function App() {
  return (
    <ThemeProvider>
      <SystemStatusProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </SystemStatusProvider>
    </ThemeProvider>
  );
}
