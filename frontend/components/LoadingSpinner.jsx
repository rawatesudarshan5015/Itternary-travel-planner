// Frontend - components/LoadingSpinner.jsx
// Reusable loading spinner component

import React from 'react';
import { ClipLoader } from 'react-spinners';

export default function LoadingSpinner({
  fullScreen = false,
  size = 50,
  color = '#2563eb',
  message = 'Loading...',
}) {
  if (fullScreen) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-8 text-center">
          <ClipLoader color={color} size={size} loading />
          {message && <p className="mt-4 text-gray-600">{message}</p>}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center py-12">
      <ClipLoader color={color} size={size} loading />
      {message && <p className="mt-4 text-gray-600">{message}</p>}
    </div>
  );
}
