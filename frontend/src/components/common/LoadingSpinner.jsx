import React from 'react';

const LoadingSpinner = ({ text = 'Loading data...', size = 'md' }) => {
  const sizeClasses = {
    sm: 'w-5 h-5 border-2',
    md: 'w-8 h-8 border-3',
    lg: 'w-12 h-12 border-4'
  };

  return (
    <div className="flex flex-col items-center justify-center p-8 space-y-3">
      <div
        className={`${sizeClasses[size] || sizeClasses.md} border-blue-600 border-t-transparent rounded-full animate-spin`}
      />
      {text && <p className="text-xs font-medium text-slate-500 animate-pulse">{text}</p>}
    </div>
  );
};

export const CardSkeleton = () => (
  <div className="bg-white rounded-2xl p-5 border border-slate-200 animate-pulse space-y-4">
    <div className="h-40 bg-slate-200 rounded-xl" />
    <div className="h-4 bg-slate-200 rounded w-3/4" />
    <div className="h-3 bg-slate-200 rounded w-1/2" />
    <div className="flex justify-between items-center pt-2">
      <div className="h-6 w-16 bg-slate-200 rounded" />
      <div className="h-6 w-20 bg-slate-200 rounded" />
    </div>
  </div>
);

export default LoadingSpinner;
