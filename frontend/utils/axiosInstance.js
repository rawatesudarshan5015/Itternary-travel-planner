// Frontend - utils/axiosInstance.js
// Axios instance with JWT interceptor and error handling

import axios from 'axios';
import { getSession, signOut } from 'next-auth/react';
import toast from 'react-hot-toast';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

const axiosInstance = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor - Add JWT to headers
axiosInstance.interceptors.request.use(
  async (config) => {
    try {
      // Get session to access backend token
      const session = await getSession();

      if (session?.backendToken) {
        config.headers.Authorization = `Bearer ${session.backendToken}`;
      }

      return config;
    } catch (error) {
      return Promise.reject(error);
    }
  },
  (error) => Promise.reject(error),
);

// Response Interceptor - Handle errors
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const { response, config } = error;

    // Handle 401 Unauthorized
    if (response?.status === 401) {
      toast.error('Your session has expired. Please sign in again.');
      await signOut({ redirect: true, callbackUrl: '/login' });
      return Promise.reject(error);
    }

    // Handle 403 Forbidden
    if (response?.status === 403) {
      toast.error('You do not have permission to perform this action.');
      return Promise.reject(error);
    }

    // Handle 404 Not Found
    if (response?.status === 404) {
      toast.error('Resource not found.');
      return Promise.reject(error);
    }

    // Handle 429 Rate Limit
    if (response?.status === 429) {
      toast.error('Too many requests. Please try again in a few moments.');
      return Promise.reject(error);
    }

    // Handle 500+ Server Errors
    if (response?.status >= 500) {
      toast.error('Server error. Please try again later.');
      return Promise.reject(error);
    }

    // Handle Network Errors
    if (!response) {
      toast.error('Network error. Please check your connection.');
      return Promise.reject(error);
    }

    // Default error
    const errorMessage = response?.data?.error?.message || 'Something went wrong.';
    toast.error(errorMessage);

    return Promise.reject(error);
  },
);

export default axiosInstance;
