import React from 'react';
import GradientButton from '../common/GradientButton';
import { UserIcon } from '@heroicons/react/24/outline';

const StepName = ({ displayName, setDisplayName, onNext, isSaving }) => {
  const isNameValid = displayName.trim().length >= 2;

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && isNameValid) {
      onNext();
    }
  };

  return (
    <div className="w-full max-w-lg mx-auto">
        <h2 className="text-2xl font-semibold mb-2">What would you like to be called?</h2>
        <p className="text-white/60 mb-6">This will be the name shown to other travelers.</p>

        <div className="relative">
            <UserIcon className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-white/40" />
            <input
                id="displayName"
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Your name or nickname"
                aria-describedby="displayName-helper"
                className="w-full bg-white/[0.06] border border-white/10 rounded-xl pl-11 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500/60"
                autoFocus
            />
        </div>
        <p id="displayName-helper" className="sr-only">This will be the name shown to other travelers.</p>

        <div className="mt-8 text-right">
            <GradientButton onClick={onNext} disabled={!isNameValid || isSaving} aria-disabled={!isNameValid || isSaving}>
                {isSaving ? 'Saving...' : 'Continue'}
            </GradientButton>
        </div>
    </div>
  );
};

export default StepName;
