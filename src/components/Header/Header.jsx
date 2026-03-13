import { LogOut, Settings } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { logoutUser } from '../../features/auth/authSlice';
import './Header.css';

const Header = ({ pageName }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);
  const initials = user?.name
    ?.split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('') || 'U';

  const handleLogout = async () => {
    await dispatch(logoutUser());
    navigate('/login', { replace: true });
  };

  return (
    <header className="main-header">
      <div className="breadcrumb">
        <span className="bc-parent">Personal Space</span>
        <span className="bc-separator">/</span>
        <span className="bc-current">{pageName === 'Home' ? 'Home' : pageName}</span>
      </div>
      
      <div className="header-actions">
        <button className="icon-btn">
          <Settings size={20} />
        </button>
        <div className="header-user">
          <div className="user-copy">
            <strong>{user?.name || 'User'}</strong>
            <span>{user?.email}</span>
          </div>
          <div className="avatar">
            <span>{initials}</span>
          </div>
          <button className="icon-btn" onClick={handleLogout} type="button" aria-label="Logout">
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
