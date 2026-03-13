import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import HomeCreatorCard from '../Home/HomeCreatorCard';
import CreationResultModal from '../Home/CreationResultModal';
import { clearCreateState, createUrl } from '../../features/urls/urlsSlice';
import { getShortUrl } from '../../utils/urlHelpers';
import { downloadFileFromUrl } from '../../utils/downloadHelpers';
import './CreateAssetModal.css';

const initialFormData = {
  longUrl: '',
  title: '',
  customAlias: '',
};

const CreateAssetModal = ({
  isOpen,
  defaultTab = 'shortlink',
  title,
  description,
  submitToastMessage,
  onClose,
}) => {
  const dispatch = useDispatch();
  const { createStatus, createError } = useSelector((state) => state.urls);
  const [activeTab, setActiveTab] = useState(defaultTab);
  const [generateQrForLink, setGenerateQrForLink] = useState(defaultTab === 'qrcode');
  const [formData, setFormData] = useState(initialFormData);
  const [createdAsset, setCreatedAsset] = useState(null);
  const [copyFeedback, setCopyFeedback] = useState('');
  const isShowingResult = Boolean(createdAsset);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    setActiveTab(defaultTab);
    setGenerateQrForLink(defaultTab === 'qrcode');
    setFormData(initialFormData);
    setCopyFeedback('');
    dispatch(clearCreateState());
  }, [defaultTab, dispatch, isOpen]);

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && createStatus !== 'loading' && !createdAsset) {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [createStatus, createdAsset, isOpen, onClose]);

  const handleChange = (event) => {
    setFormData((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  };

  const handleTabChange = (nextTab) => {
    setActiveTab(nextTab);
    setGenerateQrForLink(nextTab === 'qrcode');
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
      setFormData(initialFormData);
      setCopyFeedback(submitToastMessage || '');
      setCreatedAsset(resultAction.payload);
    }
  };

  const closeCreateModal = () => {
    if (createStatus === 'loading') {
      return;
    }

    dispatch(clearCreateState());
    setFormData(initialFormData);
    setCopyFeedback('');
    setCreatedAsset(null);
    onClose();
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

  const downloadQrImage = async (imageUrl, shortCode) => {
    try {
      await downloadFileFromUrl(imageUrl, `${shortCode}.png`);
      setCopyFeedback('Image downloaded.');
    } catch {
      setCopyFeedback('Download failed.');
    }
  };

  if (!isOpen) {
    return null;
  }

  return (
    <>
      {!isShowingResult ? (
        <div className="create-asset-backdrop" onClick={closeCreateModal}>
          <div className="create-asset-modal" onClick={(event) => event.stopPropagation()}>
            <button
              type="button"
              className="create-asset-close"
              onClick={closeCreateModal}
              aria-label="Close create asset popup"
            >
              <X size={20} />
            </button>

            <div className="create-asset-header">
              <h3>{title}</h3>
              <p>{description}</p>
            </div>

            <HomeCreatorCard
              activeTab={activeTab}
              formData={formData}
              createError={createError}
              createStatus={createStatus}
              generateQrForLink={generateQrForLink}
              showTabs={false}
              onTabChange={handleTabChange}
              onChange={handleChange}
              onToggleQrForLink={setGenerateQrForLink}
              onSubmit={handleSubmit}
            />
          </div>
        </div>
      ) : null}

      <CreationResultModal
        asset={createdAsset}
        copyFeedback={copyFeedback}
        hideQrHeader={defaultTab === 'qrcode'}
        viewLinksLabel={defaultTab === 'shortlink' ? 'Done' : 'Close'}
        onClose={() => {
          setCreatedAsset(null);
          setCopyFeedback('');
          onClose();
        }}
        onViewLinks={onClose}
        onCopyLink={(shortCode) => copyText(getShortUrl(shortCode), 'Short link copied.')}
        onCopyQrCode={copyQrImage}
        onDownloadQrImage={downloadQrImage}
      />
    </>
  );
};

export default CreateAssetModal;
