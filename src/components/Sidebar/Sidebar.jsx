import { Link, useLocation } from 'react-router-dom';
import { Home, Link as LinkIcon, QrCode, BarChart2, Star, Link2 } from 'lucide-react';
import { useSelector } from 'react-redux';
import './Sidebar.css';

const Sidebar = () => {
  const location = useLocation();
  const currentPath = location.pathname;
  const user = useSelector((state) => state.auth.user);
  const urls = useSelector((state) => state.urls.items);

  const navItems = [
    { name: 'Home', path: '/', icon: Home },
    { name: 'Links', path: '/links', icon: LinkIcon },
    { name: 'QR Codes', path: '/qrcodes', icon: QrCode },
    { name: 'Stats', path: '/stats', icon: BarChart2 },
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-icon-wrap">
          <Link2 className="logo-icon" size={20} />
        </div>
        <h1>Lynx</h1>
      </div>

      <nav className="sidebar-nav">
        <ul>
          {navItems.map((item) => {
            const isActive = currentPath === item.path || (currentPath !== '/' && item.path !== '/' && currentPath.startsWith(item.path));
            return (
              <li key={item.name}>
                <Link to={item.path} className={`nav-link ${isActive ? 'active' : ''}`}>
                  <item.icon className="nav-icon" size={20} />
                  <span>{item.name}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="sidebar-footer">
        <div className="pro-card">
          <div className="pro-header">
            <Star size={16} className="pro-icon" />
            <span>{user?.name || 'Workspace'}</span>
          </div>
          <p>{urls.length} assets available in your authenticated dashboard.</p>
          <button className="pro-btn" type="button">{user?.email || 'Signed in'}</button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
