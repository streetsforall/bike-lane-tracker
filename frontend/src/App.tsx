import { Navigate, Route, Routes } from 'react-router-dom';

import '@fontsource-variable/inter';
import './App.css';
import Home from './pages/home';
import CityPage from './pages/cityPage';
import Footer from './components/Footer';

function App() {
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
