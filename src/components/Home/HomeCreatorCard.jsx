import { ArrowRight, LinkIcon, QrCode } from 'lucide-react';

const HomeCreatorCard = ({
  activeTab,
  formData,
  createError,
  createStatus,
  generateQrForLink,
  showTabs = true,
  onTabChange,
  onChange,
  onToggleQrForLink,
  onSubmit,
}) => {
  return (
    <div className="creator-card">
      {showTabs ? (
        <div className="creator-tabs-container">
          <div className="creator-tabs">
            <button
              type="button"
              className={`tab-btn ${activeTab === 'shortlink' ? 'active' : ''}`}
              onClick={() => onTabChange('shortlink')}
            >
              <LinkIcon size={16} /> Short Link
            </button>
            <button
              type="button"
              className={`tab-btn ${activeTab === 'qrcode' ? 'active' : ''}`}
              onClick={() => onTabChange('qrcode')}
            >
              <QrCode size={16} /> QR Code
            </button>
          </div>
        </div>
      ) : null}

      <form className="creator-form" onSubmit={onSubmit}>
        {createError ? <div className="form-feedback error">{createError}</div> : null}

        <div className="form-group full-width">
          <label>DESTINATION URL</label>
          <input
            type="url"
            name="longUrl"
            placeholder="https://very-long-destination-url.com/path"
            value={formData.longUrl}
            onChange={onChange}
            required
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>{activeTab === 'shortlink' ? 'TITLE' : 'QR LABEL'}</label>
            <input
              type="text"
              name="title"
              placeholder={activeTab === 'shortlink' ? 'e.g. Spring Launch' : 'e.g. Event Booth QR'}
              value={formData.title}
              onChange={onChange}
            />
          </div>
          <div className="form-group">
            <label>CUSTOM ALIAS</label>
            <input
              type="text"
              name="customAlias"
              placeholder="my-alias"
              value={formData.customAlias}
              onChange={onChange}
            />
          </div>
        </div>

        {activeTab === 'shortlink' ? (
          <label className="toggle-row">
            <input
              type="checkbox"
              checked={generateQrForLink}
              onChange={(event) => onToggleQrForLink(event.target.checked)}
            />
            <span>Also generate QR code</span>
          </label>
        ) : null}

        <div className="form-note">
          {activeTab === 'shortlink'
            ? 'Creates a short link tied to your authenticated user account.'
            : 'Creates a short link and QR asset in one request.'}
        </div>

        <button className="primary-btn submit-btn" type="submit" disabled={createStatus === 'loading'}>
          {createStatus === 'loading'
            ? 'Submitting...'
            : activeTab === 'shortlink'
              ? 'Create Tiny URL'
              : 'Generate QR Asset'}
          <ArrowRight size={18} />
        </button>
      </form>
    </div>
  );
};

export default HomeCreatorCard;
