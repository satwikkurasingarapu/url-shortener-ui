import axios from 'axios';

const url = {
  prod: "https://refused-travesti-committee-them.trycloudflare.com",
  dev: "http://localhost:8080"
}

const env = "prod";

const apiClient = axios.create({
  baseURL: url[env],
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const getBaseUrl = () => {
  return url[env];
};

export default apiClient;
