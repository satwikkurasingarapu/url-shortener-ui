import { Check, Copy, Download, QrCode, X } from 'lucide-react';
import { getShortUrl } from '../../utils/urlHelpers';

const CreationResultModal = ({
  asset,
  copyFeedback,
  hideQrHeader = false,
  viewLinksLabel = 'View link details',
  onClose,
  onViewLinks,
  onCopyLink,
  onCopyQrCode,
  onDownloadQrImage,
}) => {
  const isQrResult = Boolean(asset?.qrCodeUrl);

  if (!asset) {
    return null;
  }

  return (
    <div className="result-modal-backdrop" onClick={onClose}>
      <div className="result-modal" onClick={(event) => event.stopPropagation()}>
        <button type="button" className="result-close-btn" onClick={onClose} aria-label="Close popup">
          <X size={22} />
        </button>

        {!isQrResult ? (
          <>
            <div className="result-header">
              <h3>Your link is ready!</h3>
              <p>Share it now or open your links dashboard to manage it.</p>
            </div>

            <div className="result-link-card">
              <span>{getShortUrl(asset.shortCode)}</span>
            </div>

            <div className="result-actions">
              <button type="button" className="result-action secondary" onClick={onViewLinks}>
                <Check size={18} />
                {viewLinksLabel}
              </button>
              <button type="button" className="result-action primary" onClick={() => onCopyLink(asset.shortCode)}>
                <Copy size={18} />
                Copy link
              </button>
            </div>
          </>
        ) : (
          <>
            {!hideQrHeader ? (
              <div className="result-header">
                <h3>Your QR code is ready!</h3>
                <p>Copy the link, copy the QR image, or download the generated asset.</p>
              </div>
            ) : (
              <div className="result-header compact">
                <p>Copy the link, copy the QR image, or download the generated asset.</p>
              </div>
            )}

            <div className="result-qr-preview">
              <img
                src={asset.qrCodeUrl}
                alt={asset.title || asset.shortCode}
                loading="lazy"
                decoding="async"
              />
              <div className="result-short-pill">{getShortUrl(asset.shortCode)}</div>
            </div>

            <div className="result-qr-actions">
              <button type="button" className="result-qr-action primary" onClick={() => onCopyLink(asset.shortCode)}>
                <Copy size={22} />
                <span>Copy link</span>
              </button>
              <button type="button" className="result-qr-action" onClick={() => onCopyQrCode(asset.qrCodeUrl)}>
                <QrCode size={22} />
                <span>Copy QR Code</span>
              </button>
              <button
                type="button"
                className="result-qr-action"
                onClick={() => onDownloadQrImage(asset.qrCodeUrl, asset.shortCode)}
              >
                <Download size={22} />
                <span>Download image</span>
              </button>
            </div>
          </>
        )}

        {copyFeedback ? <div className="result-feedback">{copyFeedback}</div> : null}
      </div>
    </div>
  );
};

export default CreationResultModal;
