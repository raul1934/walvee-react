import React from 'react';

const GradientButton = React.forwardRef(({ className, children, ...props }, ref) => {
  return (
    <button
      ref={ref}
      className={`relative inline-flex items-center justify-center rounded-xl px-5 py-3 font-medium text-white bg-gradient-to-r from-[#3B82F6] to-[#8B5CF6] shadow-[0_10px_35px_-12px_rgba(59,130,246,0.55)] hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
      {...props}
    >
      {children}
    </button>
  );
});

GradientButton.displayName = 'GradientButton';

export default GradientButton;
