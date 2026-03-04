import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
});

// Trends
export const getTrendsByDrug = (params) =>
  api.get('/api/v1/trends/by-drug', { params });

export const getMonthlyTrend = (params) =>
  api.get('/api/v1/trends/monthly', { params });

// Anomalies
export const detectAnomalies = (params) =>
  api.get('/api/v1/anomalies/detect', { params });

// Compare
export const compareRates = (params) =>
  api.get('/api/v1/compare/rates', { params });

export const compareJurisdictions = (params) =>
  api.get('/api/v1/compare/jurisdictions', { params });

export const getPanels = () =>
  api.get('/api/v1/compare/panels');

export default api;