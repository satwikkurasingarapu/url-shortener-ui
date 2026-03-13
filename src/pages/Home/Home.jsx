import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { createUrl } from '../../features/urls/urlsSlice';
import { getShortUrl, isExpiringSoon } from '../../utils/urlHelpers';
import { downloadFileFromUrl } from '../../utils/downloadHelpers';
import HomeCreatorCard from '../../components/Home/HomeCreatorCard';
import HomeStatsPanel from '../../components/Home/HomeStatsPanel';
import CreationResultModal from '../../components/Home/CreationResultModal';
import './Home.css';

const Home = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('shortlink');
  const [generateQrForLink, setGenerateQrForLink] = useState(false);
  const [createdAsset, setCreatedAsset] = useState(null);
  const [copyFeedback, setCopyFeedback] = useState('');
  const [formData, setFormData] = useState({
    longUrl: '',
    title: '',
    customAlias: '',
  });
  const { items, createStatus, createError } = useSelector((state) => state.urls);

  const metrics = {
    totalClicks: items.reduce((sum, item) => sum + (item.clickCount || 0), 0),
    totalAssets: items.length,
    qrAssets: items.filter((item) => item.qrCodeUrl).length,
    expiringSoonCount: items.filter((item) => isExpiringSoon(item.expiresAt)).length,
  };

  const latestAsset = items[0] || null;

  const handleChange = (event) => {
    setFormData((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const payload = {
      longUrl: formData.longUrl,
      title: formData.title || null,
      customAlias: formData.customAlias || null,
      generateQrCode: activeTab === 'qrcode' || generateQrForLink,
    };

    const resultAction = await dispatch(createUrl(payload));

    if (createUrl.fulfilled.match(resultAction)) {
      setFormData({
        longUrl: '',
        title: '',
        customAlias: '',
      });
      setCreatedAsset(resultAction.payload);
      setCopyFeedback('');
    }
  };

  const copyText = async (value, message) => {
    await navigator.clipboard.writeText(value);
    setCopyFeedback(message);
  };

  const copyQrImage = async (imageUrl) => {
    if (!navigator.clipboard || typeof ClipboardItem === 'undefined') {
      setCopyFeedback('QR copy is not supported in this browser.');
      return;
    }

    const response = await fetch(imageUrl);
    const blob = await response.blob();
    await navigator.clipboard.write([new ClipboardItem({ [blob.type]: blob })]);
    setCopyFeedback('QR image copied.');
  };

  const closeModal = () => {
    setCreatedAsset(null);
    setCopyFeedback('');
  };

  const downloadQrImage = async (imageUrl, shortCode) => {
    try {
      await downloadFileFromUrl(imageUrl, `${shortCode}.png`);
      setCopyFeedback('Image downloaded.');
    } catch {
      setCopyFeedback('Download failed.');
    }
  };

  return (
    <>
      <div className="home-container">
        <div className="hero-section">
          <h1 className="hero-title">
            One platform, <span className="gradient-text gradient-blue">total control.</span>
          </h1>
          <p className="hero-subtitle">
            Create authenticated short links, generate QR assets, and watch your real data update immediately.
          </p>
        </div>

        <div className="dashboard-grid">
          <HomeCreatorCard
            activeTab={activeTab}
            formData={formData}
            createError={createError}
            createStatus={createStatus}
            generateQrForLink={generateQrForLink}
            onTabChange={setActiveTab}
            onChange={handleChange}
            onToggleQrForLink={setGenerateQrForLink}
            onSubmit={handleSubmit}
          />

          <HomeStatsPanel metrics={metrics} latestAsset={latestAsset} />
        </div>
      </div>

      <CreationResultModal
        asset={createdAsset}
        copyFeedback={copyFeedback}
        onClose={closeModal}
        onViewLinks={() => navigate('/links')}
        onCopyLink={(shortCode) => copyText(getShortUrl(shortCode), 'Short link copied.')}
        onCopyQrCode={copyQrImage}
        onDownloadQrImage={downloadQrImage}
      />
    </>
  );
};

export default Home;
