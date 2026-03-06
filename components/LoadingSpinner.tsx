
import React from 'react';

interface LoadingSpinnerProps {
  text?: string;
}

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ text }) => {
  return (
    <div className="flex flex-col items-center justify-center py-16">
      <div className="w-16 h-16 border-8 border-sky-200 border-t-sky-500 rounded-full animate-spin"></div>
      <p className="mt-6 text-xl font-semibold text-sky-600">{text || "Creando un juego para ti..."}</p>
    </div>
  );
};

export default LoadingSpinner;
