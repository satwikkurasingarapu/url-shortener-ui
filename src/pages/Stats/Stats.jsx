import { useSelector } from 'react-redux';
import { Calendar } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { isExpiringSoon } from '../../utils/urlHelpers';
import './Stats.css';

const Stats = () => {
  const { items, status, error } = useSelector((state) => state.urls);

  const formatter = new Intl.DateTimeFormat('en-US', { weekday: 'short' });
  const dailyMap = new Map();

  for (let index = 6; index >= 0; index -= 1) {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - index);
    const key = date.toISOString().slice(0, 10);
    dailyMap.set(key, {
      name: formatter.format(date),
      links: 0,
      qrcode: 0,
    });
  }

  items.forEach((item) => {
    if (!item.createdAt) {
      return;
    }

    const createdDate = new Date(item.createdAt);
    createdDate.setHours(0, 0, 0, 0);
    const key = createdDate.toISOString().slice(0, 10);

    if (dailyMap.has(key)) {
      const current = dailyMap.get(key);
      current.links += 1;
      current.qrcode += item.qrCodeUrl ? 1 : 0;
    }
  });

  const chartData = Array.from(dailyMap.values());

  const stats = {
    totalClicks: items.reduce((sum, item) => sum + (item.clickCount || 0), 0),
    qrCodes: items.filter((item) => item.qrCodeUrl).length,
    activeLinks: items.filter((item) => item.isActive !== false).length,
    expiringSoon: items.filter((item) => isExpiringSoon(item.expiresAt)).length,
  };

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="custom-tooltip">
          <p className="label">{`${label}`}</p>
          <p className="intro" style={{ color: payload[0].color }}>
            {`Links: ${payload[0].value}`}
          </p>
          <p className="intro" style={{ color: payload[1].color }}>
            {`QR Codes: ${payload[1].value}`}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="page-container">
      <div className="stats-page-header">
        <div className="header-text">
          <h2 className="page-title">Live Analytics</h2>
          <p className="page-subtitle">Current metrics derived from your authenticated URL inventory.</p>
        </div>
        
        <button className="date-filter-btn" type="button">
          <Calendar size={16} /> Last 7 Days
        </button>
      </div>

      {status === 'loading' ? <div className="content-message">Loading analytics...</div> : null}
      {status === 'failed' ? <div className="content-message error">{error}</div> : null}

      <div className="stats-overview-grid">
        <div className="stat-overview-card">
          <span className="card-label">TOTAL HITS</span>
          <div className="card-value">{stats.totalClicks}</div>
          <span className="card-change positive">Across all tracked links</span>
        </div>
        <div className="stat-overview-card">
          <span className="card-label">ACTIVE LINKS</span>
          <div className="card-value">{stats.activeLinks}</div>
          <span className="card-change positive">Currently enabled assets</span>
        </div>
        <div className="stat-overview-card">
          <span className="card-label">EXPIRING SOON</span>
          <div className="card-value">{stats.expiringSoon}</div>
          <span className="card-change negative">Within the next 7 days</span>
        </div>
        <div className="stat-overview-card">
          <span className="card-label">QR SCANS</span>
          <div className="card-value">{stats.qrCodes}</div>
          <span className="card-change positive">Generated QR assets</span>
        </div>
      </div>

      <div className="chart-container-card">
        <div className="chart-header">
          <h3>Creation Activity</h3>
          <div className="chart-legend">
            <div className="legend-item">
              <span className="legend-dot links"></span> Links
            </div>
            <div className="legend-item">
              <span className="legend-dot qrcodes"></span> QR Codes
            </div>
          </div>
        </div>
        
        <div className="chart-wrapper">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart
              data={chartData}
              margin={{ top: 20, right: 0, left: -20, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#232738" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#8b92a5', fontSize: 12 }} dy={10} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: '#8b92a5', fontSize: 12 }} />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.05)' }} />
              <Bar dataKey="links" stackId="a" fill="#6366f1" radius={[0, 0, 4, 4]} barSize={40} />
              <Bar dataKey="qrcode" stackId="a" fill="#0891b2" radius={[4, 4, 0, 0]} barSize={40} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default Stats;
