import React from 'react';
import GradientButton from '../common/GradientButton';
import { MapPinIcon } from '@heroicons/react/24/outline';

const StepProfile = ({ userData, setUserData, onNext, onBack, isSaving }) => {
  const handleInputChange = (field, value) => {
    setUserData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="w-full max-w-lg mx-auto">
      <h2 className="text-2xl font-semibold mb-6">Let's personalize your experience</h2>

      <div className="space-y-6">
        <div>
            <label htmlFor="location" className="block text-sm font-medium text-white/80 mb-1">Where do you live?</label>
            <div className="relative">
                <MapPinIcon className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-white/40" />
                <input
                    id="location"
                    type="text"
                    value={userData.location?.display || ''}
                    onChange={(e) => setUserData(prev => ({ ...prev, location: { display: e.target.value } }))}
                    placeholder="City, Country"
                    className="w-full bg-white/[0.06] border border-white/10 rounded-xl pl-11 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500/60"
                />
            </div>
        </div>

        <div className="text-sm text-white/60">About you</div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
                <label htmlFor="age" className="block text-sm font-medium text-white/80 mb-1">Age (optional)</label>
                <input
                    id="age"
                    type="number"
                    min="0"
                    max="120"
                    value={userData.age || ''}
                    onChange={(e) => handleInputChange('age', e.target.value ? parseInt(e.target.value, 10) : null)}
                    placeholder="e.g., 30"
                    className="w-full bg-white/[0.06] border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500/60"
                />
            </div>
            <div>
                <label htmlFor="gender" className="block text-sm font-medium text-white/80 mb-1">Gender (optional)</label>
                <select
                    id="gender"
                    value={userData.gender || ''}
                    onChange={(e) => handleInputChange('gender', e.target.value || null)}
                    className="w-full bg-white/[0.06] border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500/60 appearance-none"
                >
                    <option value="">Select...</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Non-binary">Non-binary</option>
                    <option value="Prefer not to say">Prefer not to say</option>
                </select>
            </div>
        </div>
      </div>

      <div className="mt-8 flex justify-between">
        <button onClick={onBack} className="rounded-xl border border-white/10 bg-white/[0.04] hover:bg-white/[0.06] px-5 py-3 font-medium">
          Back
        </button>
        <GradientButton onClick={onNext} disabled={isSaving}>
          {isSaving ? 'Saving...' : 'Continue'}
        </GradientButton>
      </div>
    </div>
  );
};

export default StepProfile;
