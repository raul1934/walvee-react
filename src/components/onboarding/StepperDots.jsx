import React from 'react';

const StepperDots = ({ current, total = 3, className = '' }) => {
  return (
    <div className={`flex items-center justify-center space-x-2 ${className}`} aria-label="Onboarding progress">
      {Array.from({ length: total }).map((_, index) => (
        <div
          key={index}
          className={`h-3 w-3 rounded-full transition-all duration-300 ${index === current ? 'bg-white scale-110' : 'bg-white/20'}`}
          aria-current={index === current ? 'step' : false}
        />
      ))}
    </div>
  );
};

export default StepperDots;
