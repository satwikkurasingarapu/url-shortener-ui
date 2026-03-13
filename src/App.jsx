import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './layouts/Layout';
import Home from './pages/Home/Home';
import Links from './pages/Links/Links';
import QRCodes from './pages/QRCodes/QRCodes';
import Stats from './pages/Stats/Stats';
import ProtectedRoute from './components/ProtectedRoute';
import PublicRoute from './components/PublicRoute';
import Login from './pages/Auth/Login';
import Signup from './pages/Auth/Signup';
import './App.css';

function App() {
  return (
    <Router>
      <Routes>
        <Route element={<PublicRoute />}>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route path="/" element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="links" element={<Links />} />
            <Route path="qrcodes" element={<QRCodes />} />
            <Route path="stats" element={<Stats />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
