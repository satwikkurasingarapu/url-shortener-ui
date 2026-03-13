import { Layers, Zap } from 'lucide-react';
import { getShortUrl } from '../../utils/urlHelpers';

const HomeStatsPanel = ({ metrics, latestAsset }) => {
  return (
    <div className="stats-column">
      <div className="stat-card">
        <div className="stat-header">
          <div className="stat-icon-wrap purple">
            <Zap size={18} />
          </div>
          <h3>Total Clicks</h3>
        </div>
        <div className="stat-value">{metrics.totalClicks}</div>
        <div className="stat-change positive">Live sum from all your shortened assets</div>
      </div>

      <div className="stat-card">
        <div className="stat-header">
          <div className="stat-icon-wrap blue">
            <Layers size={18} />
          </div>
          <h3>Total Assets</h3>
        </div>
        <div className="stat-value">{metrics.totalAssets}</div>
        <div className="stat-subtitle">{metrics.qrAssets} QR assets and {metrics.expiringSoonCount} expiring soon</div>
      </div>

      {latestAsset ? (
        <div className="view-reports-btn latest-asset-card">
          <div>
            <strong>Latest asset</strong>
            <p>{latestAsset.title || latestAsset.shortCode}</p>
          </div>
          <a href={getShortUrl(latestAsset.shortCode)} target="_blank" rel="noreferrer">
            Open
          </a>
        </div>
      ) : (
        <div className="view-reports-btn empty-state-card">
          Create your first link to populate the dashboard.
        </div>
      )}
    </div>
  );
};

export default HomeStatsPanel;
