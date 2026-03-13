import { getBaseUrl } from "../api/client";

const configuredBaseUrl = getBaseUrl();

export const getShortUrl = (shortCode) => `${configuredBaseUrl.replace(/\/$/, '')}/${shortCode}`;

export const getDisplayTitle = (url) => url.title || url.shortCode || 'Untitled link';

export const formatDateTime = (value) => {
  if (!value) {
    return 'Not set';
  }

  return new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value));
};

export const isExpiringSoon = (value) => {
  if (!value) {
    return false;
  }

  const expiry = new Date(value).getTime();
  const now = Date.now();
  const sevenDays = 7 * 24 * 60 * 60 * 1000;

  return expiry > now && expiry - now <= sevenDays;
};
