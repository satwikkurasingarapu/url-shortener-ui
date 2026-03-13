import { Link2 } from 'lucide-react';
import './Auth.css';

const AuthLayout = ({ title, subtitle, children }) => {
  return (
    <div className="auth-shell">
      <section className="auth-panel">
        <div className="auth-card">
          <div className="auth-brand">
            <div className="auth-brand-badge">
              <Link2 size={20} />
            </div>
            <div className="auth-brand-copy">
              <h1>Lynx</h1>
              <p>Dynamic link operations</p>
            </div>
          </div>

          <div className="auth-heading">
            <h2>{title}</h2>
            <p>{subtitle}</p>
          </div>

          {children}
        </div>
      </section>

      <aside className="auth-showcase">
        <div className="showcase-card">
          <span className="showcase-kicker">JWT secured workflow</span>
          <h3>Shorten, track, and ship faster.</h3>
          <p>
            Sign in to manage short links, generate QR codes, and monitor asset performance from one dashboard.
          </p>

          <div className="showcase-metrics">
            <div className="metric-box">
              <strong>24h</strong>
              <span>Session-ready auth cookie lifecycle</span>
            </div>
            <div className="metric-box">
              <strong>1-click</strong>
              <span>Create links and QR assets from the same form</span>
            </div>
            <div className="metric-box">
              <strong>Live</strong>
              <span>Dashboard stats sourced from your backend data</span>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
};

export default AuthLayout;
