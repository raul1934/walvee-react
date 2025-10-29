import React from 'react';
import GradientButton from '../common/GradientButton';
import { ShieldCheckIcon } from '@heroicons/react/24/outline';

const TERMS_URL = '#'; // TODO: Replace with actual Terms of Use URL
const PRIVACY_URL = '#'; // TODO: Replace with actual Privacy Policy URL

const StepPrivacy = ({ acceptedTerms, setAcceptedTerms, onFinish, onBack, isSaving }) => {
  const bullets = [
    "You can change or delete your data at any time",
    "We never share your data without your consent",
    "LGPD and Google policies compliant",
  ];

  return (
    <div className="w-full max-w-lg mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <ShieldCheckIcon className="w-6 h-6 text-blue-400" />
        <h2 className="text-2xl font-semibold">Privacy & Terms</h2>
      </div>
      
      <ul className="space-y-3 text-white/70 mb-8">
        {bullets.map((bullet, i) => (
          <li key={i} className="flex items-start">
            <span className="mr-3 mt-1">✓</span>
            <span>{bullet}</span>
          </li>
        ))}
      </ul>

      <div className="flex items-start p-4 rounded-lg bg-white/5">
        <input
          id="terms"
          type="checkbox"
          checked={acceptedTerms}
          onChange={(e) => setAcceptedTerms(e.target.checked)}
          className="h-5 w-5 rounded mt-0.5 border-gray-300 text-indigo-600 focus:ring-indigo-500 bg-transparent shrink-0"
          aria-describedby="terms-description"
        />
        <label htmlFor="terms" id="terms-description" className="ml-3 text-sm text-white/80">
          I have read and agree to the <a href={TERMS_URL} target="_blank" rel="noopener noreferrer" className="font-medium text-blue-400 hover:underline">Terms of Use</a> and the <a href={PRIVACY_URL} target="_blank" rel="noopener noreferrer" className="font-medium text-blue-400 hover:underline">Privacy Policy</a>.
        </label>
      </div>

      <div className="mt-8 flex justify-between">
        <button onClick={onBack} className="rounded-xl border border-white/10 bg-white/[0.04] hover:bg-white/[0.06] px-5 py-3 font-medium">
          Back
        </button>
        <GradientButton onClick={onFinish} disabled={!acceptedTerms || isSaving} aria-disabled={!acceptedTerms || isSaving}>
          {isSaving ? 'Finalizing...' : 'Start my journey'}
        </GradientButton>
      </div>
    </div>
  );
};

export default StepPrivacy;
