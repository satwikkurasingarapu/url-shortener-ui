import { Outlet, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Sidebar from '../components/Sidebar/Sidebar';
import Header from '../components/Header/Header';
import ToastBanner from '../components/Common/ToastBanner';
import { clearToast } from '../features/ui/uiSlice';
import { fetchUrls } from '../features/urls/urlsSlice';
import './Layout.css';

const Layout = () => {
  const dispatch = useDispatch();
  const location = useLocation();
  const user = useSelector((state) => state.auth.user);
  const urlsStatus = useSelector((state) => state.urls.status);
  const toast = useSelector((state) => state.ui.toast);
  
  const path = location.pathname.substring(1) || 'home';
  const pageName = path.charAt(0).toUpperCase() + path.slice(1).replace('-', ' ');

  useEffect(() => {
    if (user && urlsStatus === 'idle') {
      dispatch(fetchUrls());
    }
  }, [dispatch, urlsStatus, user]);

  return (
    <div className="layout-container">
      <ToastBanner toast={toast} onClose={() => dispatch(clearToast())} />
      <Sidebar />
      <div className="main-content">
        <Header pageName={pageName} />
        <div className="page-content">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default Layout;
