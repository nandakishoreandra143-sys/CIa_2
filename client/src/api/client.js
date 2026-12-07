import axios from 'axios';

const baseURL = import.meta.env.VITE_API_URL || '/api';

export const apiClient = axios.create({
  baseURL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export function extractApiError(error) {
  if (error?.response?.data?.error) {
    const apiErr = error.response.data.error;
    return {
      code: apiErr.code || 'API_ERROR',
      message: apiErr.message || 'Request failed',
      details: Array.isArray(apiErr.details) ? apiErr.details : [],
      status: error.response.status,
    };
  }
  if (error?.request) {
    return {
      code: 'NETWORK_ERROR',
      message: 'Unable to reach CampusMap Notes server. Please verify the API is running.',
      details: [],
      status: 0,
    };
  }
  return {
    code: 'UNKNOWN_ERROR',
    message: error?.message || 'An unexpected error occurred',
    details: [],
    status: 0,
  };
}
