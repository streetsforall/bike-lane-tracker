import { useLayoutEffect } from 'react';
import {
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigationType,
} from 'react-router-dom';

import '@fontsource-variable/inter';
import './App.css';
import Home from './pages/home';
import CityPage from './pages/cityPage';
import Footer from './components/Footer';

function App() {
  const { pathname } = useLocation();
  const navigationType = useNavigationType();

  // Start new pages at the top. Back/forward and reloads ('POP') are skipped so
  // the browser can restore the previous scroll position.
  useLayoutEffect(() => {
    if (navigationType !== 'POP') window.scrollTo(0, 0);
  }, [pathname, navigationType]);

  return (
    <div className="flex min-h-screen flex-col">
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/la" element={<CityPage city="Los Angeles" />} />
        <Route path="/sf" element={<CityPage city="San Francisco" />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Footer />
    </div>
  );
}

export default App;
