import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link2, Copy, Search, ExternalLink, Trash2, Plus } from 'lucide-react';
import { deleteUrl, fetchUrls } from '../../features/urls/urlsSlice';
import { showToast } from '../../features/ui/uiSlice';
import { formatDateTime, getDisplayTitle, getShortUrl } from '../../utils/urlHelpers';
import CreateAssetModal from '../../components/Common/CreateAssetModal';
import ConfirmDialog from '../../components/Common/ConfirmDialog';
import './Links.css';

const skeletonRows = Array.from({ length: 4 }, (_, index) => `link-skeleton-${index}`);

const Links = () => {
  const dispatch = useDispatch();
  const [searchTerm, setSearchTerm] = useState('');
  const [copyStatus, setCopyStatus] = useState({ key: null, message: '' });
  const [pendingDelete, setPendingDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const { items, status, error } = useSelector((state) => state.urls);

  useEffect(() => {
    dispatch(fetchUrls());
  }, [dispatch]);

  const normalizedQuery = searchTerm.trim().toLowerCase();
  const linksData = items.filter((item) => {
    if (!normalizedQuery) {
      return true;
    }

    return [item.title, item.longUrl, item.shortCode]
      .filter(Boolean)
      .some((value) => value.toLowerCase().includes(normalizedQuery));
  });

  const handleCopy = async (shortCode) => {
    try {
      await navigator.clipboard.writeText(getShortUrl(shortCode));
      setCopyStatus({ key: shortCode, message: 'Copied' });
    } catch {
      setCopyStatus({ key: shortCode, message: 'Failed' });
    }

    window.clearTimeout(handleCopy.timeoutId);
    handleCopy.timeoutId = window.setTimeout(() => {
      setCopyStatus({ key: null, message: '' });
    }, 1400);
  };

  const requestDelete = (link) => {
    setPendingDelete(link);
  };

  const handleDelete = async () => {
    if (!pendingDelete?.shortCode) {
      return;
    }

    setIsDeleting(true);
    const resultAction = await dispatch(deleteUrl(pendingDelete.shortCode));
    setIsDeleting(false);

    if (deleteUrl.fulfilled.match(resultAction)) {
      dispatch(showToast({
        title: 'Deleted successfully',
      }));
      setPendingDelete(null);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h2 className="page-title">Tiny URLs</h2>
        <div className="page-header-actions">
          <div className="search-bar">
            <Search size={16} className="search-icon" />
            <input
              type="text"
              placeholder="Search links..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </div>
          <button type="button" className="page-create-btn" onClick={() => setIsCreateModalOpen(true)}>
            <Plus size={16} />
            Create Link
          </button>
        </div>
      </div>

      {status === 'failed' ? <div className="content-message error">{error}</div> : null}

      <div className="links-list">
        {status === 'loading'
          ? skeletonRows.map((skeletonId) => (
            <div key={skeletonId} className="link-card link-card-skeleton" aria-hidden="true">
              <div className="link-main">
                <div className="link-title-row">
                  <div className="link-icon-wrap skeleton-block skeleton-icon" />
                  <div className="skeleton-copy">
                    <div className="skeleton-block skeleton-line skeleton-title" />
                  </div>
                </div>

                <div className="link-details">
                  <div className="short-link-row">
                    <div className="skeleton-block skeleton-line skeleton-short-link" />
                    <div className="skeleton-block skeleton-action" />
                  </div>
                  <div className="skeleton-block skeleton-line skeleton-destination" />
                  <div className="skeleton-block skeleton-line skeleton-meta" />
                </div>
              </div>

              <div className="link-side">
                <div className="link-stats">
                  <div className="skeleton-block skeleton-stat-value" />
                  <div className="skeleton-block skeleton-stat-label" />
                </div>
                <div className="link-actions">
                  <div className="skeleton-block skeleton-action" />
                  <div className="skeleton-block skeleton-action" />
                </div>
              </div>
            </div>
          ))
          : null}

        {linksData.map((link) => (
          <div key={link.shortCode} className="link-card">
            <div className="link-main">
              <div className="link-title-row">
                <div className="link-icon-wrap">
                  <Link2 size={18} className="link-icon" />
                </div>
                <h3>{getDisplayTitle(link)}</h3>
              </div>

              <div className="link-details">
                <div className="short-link-row">
                  <a
                    className="short-path"
                    href={getShortUrl(link.shortCode)}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {getShortUrl(link.shortCode)}
                  </a>
                  <div className="copy-btn-wrap">
                    <button className="icon-action-btn" type="button" onClick={() => handleCopy(link.shortCode)}>
                      <Copy size={16} />
                    </button>
                    {copyStatus.key === link.shortCode ? (
                      <span className="copy-tooltip">{copyStatus.message}</span>
                    ) : null}
                  </div>
                </div>
                <a className="dest-path" href={link.longUrl} target="_blank" rel="noreferrer">
                  {link.longUrl}
                </a>
                <span className="link-meta">Created {formatDateTime(link.createdAt)}</span>
              </div>
            </div>

            <div className="link-side">
              <div className="link-stats">
                <span className="clicks-val">{link.clickCount || 0}</span>
                <span className="clicks-lbl">CLICKS</span>
              </div>
              <div className="link-actions">
                <a className="icon-action-btn" href={link.longUrl} target="_blank" rel="noreferrer">
                  <ExternalLink size={16} />
                </a>
                <button className="icon-action-btn delete-action-btn" type="button" onClick={() => requestDelete(link)}>
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          </div>
        ))}

        {status === 'succeeded' && !linksData.length ? (
          <div className="content-message">No links match your search yet.</div>
        ) : null}
      </div>

      <ConfirmDialog
        isOpen={Boolean(pendingDelete)}
        title="Delete this link?"
        message={`This will permanently remove ${getDisplayTitle(pendingDelete || {})} from your dashboard.`}
        confirmLabel="Delete link"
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
        defaultTab="shortlink"
        title="Create a new short link"
        description="Build and save a new short link without leaving your links dashboard."
        onClose={() => setIsCreateModalOpen(false)}
      />
    </div>
  );
};

export default Links;
