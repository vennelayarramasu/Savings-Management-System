import React from 'react';

export const Badge = ({ children, className = '' }) => {
  return (
    <span className={`inline-block bg-emerald-100 text-emerald-800 px-2 py-1 rounded-full text-xs font-medium ${className}`}> 
      {children}
    </span>
  );
};
