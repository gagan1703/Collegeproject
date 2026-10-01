import React from 'react';

interface LoadingStateProps {
  message?: string;
  rows?: number;
}

export const LoadingState: React.FC<LoadingStateProps> = ({
  message = 'Loading data...',
  rows = 5,
}) => {
  return (
    <div className="w-full py-8">
      <div className="space-y-3">
        {Array.from({ length: rows }).map((_, i) => (
          <div
            key={i}
            className="w-full h-12 bg-slate-100 rounded-lg animate-pulse"
            style={{ opacity: 1 - i * 0.15 }}
          />
        ))}
      </div>
      <p className="text-center text-xs text-slate-400 mt-4">{message}</p>
    </div>
  );
};
