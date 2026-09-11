import { Navigate, Route, Routes } from 'react-router-dom';

import '@fontsource-variable/inter';
import './App.css';
import Home from './pages/home';
import CityPage from './pages/cityPage';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/la" element={<CityPage city="Los Angeles" />} />
      <Route path="/sf" element={<CityPage city="San Francisco" />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
