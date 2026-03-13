import { useRef, useState } from 'react';
import { useEffect } from 'react';
import { Copy, Download, Image as ImageIcon, Plus, Search, Trash2 } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { deleteUrl, fetchUrls } from '../../features/urls/urlsSlice';
import { showToast } from '../../features/ui/uiSlice';
import { getDisplayTitle, getShortUrl } from '../../utils/urlHelpers';
import { downloadFileFromUrl } from '../../utils/downloadHelpers';
import CreateAssetModal from '../../components/Common/CreateAssetModal';
import ConfirmDialog from '../../components/Common/ConfirmDialog';
import CreationResultModal from '../../components/Home/CreationResultModal';
import './QRCodes.css';

const skeletonCards = Array.from({ length: 3 }, (_, index) => `qr-skeleton-${index}`);

const QRCodes = () => {
  const dispatch = useDispatch();
  const imageRefs = useRef({});
  const [copyStatus, setCopyStatus] = useState({ key: null, message: '' });
  const [selectedQrAsset, setSelectedQrAsset] = useState(null);
  const [modalFeedback, setModalFeedback] = useState('');
  const [pendingDelete, setPendingDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const { items, status, error } = useSelector((state) => state.urls);
  const normalizedQuery = searchTerm.trim().toLowerCase();
  const qrData = items.filter((item) => {
    if (!item.qrCodeUrl) {
      return false;
    }

    if (!normalizedQuery) {
      return true;
    }

    return getDisplayTitle(item).toLowerCase().includes(normalizedQuery);
  });

  useEffect(() => {
    dispatch(fetchUrls());
  }, [dispatch]);

  const showCopyStatus = (key, message) => {
    setCopyStatus({ key, message });
    window.clearTimeout(showCopyStatus.timeoutId);
    showCopyStatus.timeoutId = window.setTimeout(() => {
      setCopyStatus({ key: null, message: '' });
    }, 1500);
  };

  const copyText = async (key, value) => {
    try {
      await navigator.clipboard.writeText(value);
      showCopyStatus(key, 'Copied');
      setModalFeedback('Short link copied.');
    } catch {
      showCopyStatus(key, 'Failed');
      setModalFeedback('Copy failed.');
    }
  };

  const blobToClipboard = async (blob) => {
    await navigator.clipboard.write([new ClipboardItem({ [blob.type]: blob })]);
  };

  const copyQrImage = async (key, imageUrl) => {
    if (!navigator.clipboard || typeof ClipboardItem === 'undefined') {
      showCopyStatus(key, 'Unsupported');
      setModalFeedback('QR copy is not supported in this browser.');
      return;
    }

    try {
      const imageElement = imageRefs.current[key];

      if (imageElement?.complete && imageElement.naturalWidth > 0) {
        const canvas = document.createElement('canvas');
        canvas.width = imageElement.naturalWidth;
        canvas.height = imageElement.naturalHeight;

        const context = canvas.getContext('2d');
        context.drawImage(imageElement, 0, 0);

        const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
        if (blob) {
          await blobToClipboard(blob);
          showCopyStatus(key, 'QR copied');
          setModalFeedback('QR image copied.');
          return;
        }
      }
    } catch {
      // Fall through to direct fetch.
    }

    try {
      const response = await fetch(imageUrl, { mode: 'cors' });
      const blob = await response.blob();
      await blobToClipboard(blob);
      showCopyStatus(key, 'QR copied');
      setModalFeedback('QR image copied.');
    } catch {
      showCopyStatus(key, 'Copy failed');
      setModalFeedback('Copy failed.');
    }
  };

  const downloadQrImage = async (key, imageUrl) => {
    try {
      await downloadFileFromUrl(imageUrl, `${key}.png`);
      showCopyStatus(`download-${key}`, 'Downloaded');
      setModalFeedback('Image downloaded.');
    } catch {
      showCopyStatus(`download-${key}`, 'Failed');
      setModalFeedback('Download failed.');
    }
  };

  const openQrModal = (asset) => {
    setSelectedQrAsset(asset);
    setModalFeedback('');
  };

  const closeQrModal = () => {
    setSelectedQrAsset(null);
    setModalFeedback('');
  };

  const requestDelete = (asset) => {
    setPendingDelete(asset);
  };

  const handleDelete = async () => {
    if (!pendingDelete?.shortCode) {
      return;
    }

    setIsDeleting(true);
    const shortCode = pendingDelete.shortCode;
    const resultAction = await dispatch(deleteUrl(shortCode));
    setIsDeleting(false);

    if (!deleteUrl.fulfilled.match(resultAction)) {
      return;
    }

    dispatch(showToast({
      title: 'Deleted successfully',
    }));
    setPendingDelete(null);

    if (selectedQrAsset?.shortCode === shortCode) {
      closeQrModal();
    }
  };

  return (
    <>
      <div className="page-container">
        <div className="page-header">
          <h2 className="page-title">QR Collection</h2>
          <div className="page-header-actions">
            <div className="search-bar">
              <Search size={16} className="search-icon" />
              <input
                type="text"
                placeholder="Search by title..."
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
              />
            </div>
            <button type="button" className="page-create-btn" onClick={() => setIsCreateModalOpen(true)}>
              <Plus size={16} />
              Create QR Code
            </button>
          </div>
        </div>

        {status === 'failed' ? <div className="content-message error">{error}</div> : null}

        <div className="qr-grid">
          {status === 'loading'
            ? skeletonCards.map((skeletonId) => (
              <div key={skeletonId} className="qr-card qr-card-skeleton" aria-hidden="true">
                <div className="qr-main">
                  <div className="qr-image-placeholder qr-image-skeleton">
                    <div className="qr-skeleton-square" />
                  </div>

                  <div className="qr-copy">
                    <div className="qr-skeleton-line qr-skeleton-title" />
                    <div className="qr-short-link-row">
                      <div className="qr-skeleton-line qr-skeleton-short-link" />
                      <div className="qr-skeleton-action" />
                    </div>
                    <div className="qr-skeleton-line qr-skeleton-destination" />
                  </div>
                </div>

                <div className="qr-side">
                  <div className="qr-stats">
                    <div className="qr-skeleton-stat-value" />
                    <div className="qr-skeleton-stat-label" />
                  </div>
                  <div className="qr-actions">
                    <div className="qr-skeleton-action" />
                    <div className="qr-skeleton-save" />
                    <div className="qr-skeleton-action" />
                  </div>
                </div>
              </div>
            ))
            : null}

          {qrData.map((qr) => (
            <div key={qr.shortCode} className="qr-card" onClick={() => openQrModal(qr)} role="button" tabIndex={0}>
              <div className="qr-main">
                <div className="qr-image-placeholder">
                  <img
                    ref={(element) => {
                      imageRefs.current[qr.shortCode] = element;
                    }}
                    src={qr.qrCodeUrl}
                    alt={getDisplayTitle(qr)}
                    className="qr-preview-image"
                    crossOrigin="anonymous"
                    loading="lazy"
                    decoding="async"
                  />
                </div>

                <div className="qr-copy">
                  <h3>{getDisplayTitle(qr)}</h3>
                  <div className="qr-short-link-row">
                    <a
                      className="qr-short-link"
                      href={getShortUrl(qr.shortCode)}
                      target="_blank"
                      rel="noreferrer"
                      onClick={(event) => event.stopPropagation()}
                    >
                      {getShortUrl(qr.shortCode)}
                    </a>
                    <div className="copy-btn-wrap">
                      <button
                        type="button"
                        className="qr-icon-btn"
                        onClick={(event) => {
                          event.stopPropagation();
                          copyText(`short-${qr.shortCode}`, getShortUrl(qr.shortCode));
                        }}
                      >
                        <Copy size={15} />
                      </button>
                      {copyStatus.key === `short-${qr.shortCode}` ? (
                        <span className="copy-tooltip">{copyStatus.message}</span>
                      ) : null}
                    </div>
                  </div>
                  <a
                    className="qr-destination-link"
                    href={qr.longUrl}
                    target="_blank"
                    rel="noreferrer"
                    onClick={(event) => event.stopPropagation()}
                  >
                    {qr.longUrl}
                  </a>
                </div>
              </div>

              <div className="qr-side">
                <div className="qr-stats">
                  <span className="clicks-val">{qr.clickCount || 0}</span>
                  <span className="clicks-lbl">CLICKS</span>
                </div>
                <div className="qr-actions">
                  <div className="copy-btn-wrap">
                    <button
                      type="button"
                      className="qr-icon-btn"
                      onClick={(event) => {
                        event.stopPropagation();
                        copyQrImage(`image-${qr.shortCode}`, qr.qrCodeUrl);
                      }}
                    >
                      <ImageIcon size={15} />
                    </button>
                    {copyStatus.key === `image-${qr.shortCode}` ? (
                      <span className="copy-tooltip">{copyStatus.message}</span>
                    ) : null}
                  </div>
                  <div className="copy-btn-wrap">
                    <button
                      type="button"
                      className="qr-save-btn"
                      onClick={(event) => {
                        event.stopPropagation();
                        downloadQrImage(qr.shortCode, qr.qrCodeUrl);
                      }}
                    >
                      <Download size={14} /> Save
                    </button>
                    {copyStatus.key === `download-${qr.shortCode}` ? (
                      <span className="copy-tooltip">{copyStatus.message}</span>
                    ) : null}
                  </div>
                  <button
                      type="button"
                      className="qr-icon-btn qr-delete-btn"
                      onClick={(event) => {
                        event.stopPropagation();
                        requestDelete(qr);
                      }}
                    >
                      <Trash2 size={15} />
                  </button>
                </div>
              </div>
            </div>
          ))}

        </div>

        {status === 'succeeded' && !qrData.length ? (
          <div className="content-message">
            {normalizedQuery ? 'No QR codes match your search.' : 'No QR assets yet. Create one from the button above.'}
          </div>
        ) : null}
      </div>

      <CreationResultModal
        asset={selectedQrAsset}
        copyFeedback={modalFeedback}
        hideQrHeader
        onClose={closeQrModal}
        onViewLinks={closeQrModal}
        onCopyLink={(shortCode) => copyText(`modal-short-${shortCode}`, getShortUrl(shortCode))}
        onCopyQrCode={(imageUrl) => copyQrImage(`modal-image-${selectedQrAsset?.shortCode}`, imageUrl)}
        onDownloadQrImage={(imageUrl, shortCode) => downloadQrImage(shortCode, imageUrl)}
      />

      <ConfirmDialog
        isOpen={Boolean(pendingDelete)}
        title="Delete this QR code?"
        message={`This will remove ${getDisplayTitle(pendingDelete || {})} and its short link from your dashboard.`}
        confirmLabel="Delete QR code"
        isLoading={isDeleting}
        onConfirm={handleDelete}
        onClose={() => {
          if (!isDeleting) {
            setPendingDelete(null);
          }
        }}
      />

      <CreateAssetModal
        isOpen={isCreateModalOpen}
        defaultTab="qrcode"
        title="Create a new QR code"
        description="Generate a fresh QR asset directly from your QR dashboard."
        onClose={() => setIsCreateModalOpen(false)}
      />
    </>
  );
};

export default QRCodes;
