import React from 'react';

const PercentIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M7 17L17 7m0 10a2.5 2.5 0 100-5 2.5 2.5 0 000 5zm-10-10a2.5 2.5 0 100-5 2.5 2.5 0 000 5z" />
  </svg>
);

export default PercentIcon;
