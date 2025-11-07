import React from 'react';

interface LoadingSpinnerProps {
  text?: string;
}

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ text }) => {
  return (
    <div className="flex flex-col items-center justify-center text-center">
      <div className="w-16 h-16 border-4 border-t-4 border-gray-600 border-t-purple-500 rounded-full animate-spin"></div>
      <p className="mt-4 text-lg text-gray-300 transition-opacity duration-300">
        {text || 'Cargando...'}
      </p>
    </div>
  );
};

export default LoadingSpinner;