import axios from 'axios';


const urls = {
  prod: "https://tinyurl-api.satwik.site",
  dev: "http://localhost:8080"
};

// Access the environment variable
// Use import.meta.env for Vite or process.env for CRA
const currentEnv = import.meta.env?.VITE_APP_ENV || "prod";

const apiClient = axios.create({
  baseURL: urls[currentEnv],
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const getBaseUrl = () => {
  return urls[currentEnv];
};


export default apiClient;
