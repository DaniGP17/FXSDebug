import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import { StateBagsPage } from './pages/StateBags';
import { ServerConfigProvider } from './context/ServerConfigContext';

export default function App() {
  return (
    <ServerConfigProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Navigate to="/statebags" replace />} />
            <Route path="statebags" element={<StateBagsPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ServerConfigProvider>
  );
}
