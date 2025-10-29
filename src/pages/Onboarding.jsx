import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAuth } from 'firebase/auth';
import { getFirestore, doc, setDoc, serverTimestamp, getDoc } from 'firebase/firestore';
import { debounce } from 'lodash';

import WalveeLogo from '../assets/logo_gradiente.png'; 
import StepperDots from '../components/onboarding/StepperDots';
import StepName from '../components/onboarding/StepName';
import StepProfile from '../components/onboarding/StepProfile';
import StepPrivacy from '../components/onboarding/StepPrivacy';

const Onboarding = () => {
  const [activeStep, setActiveStep] = useState(0);
  const [userData, setUserData] = useState({
    displayName: '',
    location: { display: '' },
    age: null,
    gender: null,
    acceptedTermsAt: null,
  });
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  
  const auth = getAuth();
  const navigate = useNavigate();
  const db = getFirestore();

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(user => {
      if (user) {
        const userRef = doc(db, "users", user.uid);
        getDoc(userRef).then(docSnap => {
          if (docSnap.exists()) {
            const data = docSnap.data();
            if (data.onboardingCompleted) {
              navigate('/home'); // or your app's home route
            } else {
              setUserData(prev => ({ ...prev, ...data, displayName: data.displayName || user.displayName || '' }));
              // Logic to jump to the first incomplete step could be added here
            }
          } else {
             setUserData(prev => ({ ...prev, displayName: user.displayName || '' }));
          }
          setIsLoading(false);
        });
      } else {
        navigate('/login'); // or your app's login route
      }
    });
    return () => unsubscribe();
  }, [auth, db, navigate]);

  const saveUserData = useCallback(debounce(async (data) => {
    setIsSaving(true);
    const user = auth.currentUser;
    if (user) {
      const userRef = doc(db, "users", user.uid);
      try {
        await setDoc(userRef, { ...data, updatedAt: serverTimestamp() }, { merge: true });
      } catch (error) {
        console.error("Error saving user data:", error);
        // TODO: Show a non-blocking toast error
      }
    }
    setIsSaving(false);
  }, 500), [auth, db]);

  const handleNext = (dataToSave) => {
    saveUserData(dataToSave);
    setActiveStep(prev => prev + 1);
  };

  const handleBack = () => {
    setActiveStep(prev => prev - 1);
  };

  const handleFinish = async () => {
    setIsSaving(true);
    const finalData = {
        ...userData,
        onboardingCompleted: true,
        acceptedTermsAt: serverTimestamp(),
        updatedAt: serverTimestamp()
    };
    await saveUserData.flush(finalData); // Ensure debounced function runs immediately
    navigate('/home'); // Navigate after saving
  };

  const renderStep = () => {
    switch (activeStep) {
      case 0:
        return <StepName 
                    displayName={userData.displayName} 
                    setDisplayName={val => setUserData({...userData, displayName: val})} 
                    onNext={() => handleNext({ displayName: userData.displayName })} 
                    isSaving={isSaving} 
                />;
      case 1:
        return <StepProfile 
                    userData={userData} 
                    setUserData={setUserData} 
                    onNext={() => handleNext({ location: userData.location, age: userData.age, gender: userData.gender })} 
                    onBack={handleBack} 
                    isSaving={isSaving} 
                />;
      case 2:
        return <StepPrivacy 
                    acceptedTerms={!!userData.acceptedTermsAt} 
                    setAcceptedTerms={(val) => setUserData({...userData, acceptedTermsAt: val ? new Date() : null})} 
                    onFinish={handleFinish} 
                    onBack={handleBack} 
                    isSaving={isSaving} 
                />;
      default:
        return null;
    }
  };
  
  if (isLoading) {
    return <div className="min-h-[100dvh] bg-[#0b1220] flex items-center justify-center"><p>Loading...</p></div>;
  }

  return (
    <div className="text-white flex flex-col items-center justify-center p-4">
        {/* TODO: Replace with a proper dark ocean/reef background image/gradient */}
        <div className="w-full max-w-4xl mx-auto flex flex-col items-center text-center px-4 z-10">

            <div className="relative mb-4">
                <div className="absolute -inset-1 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full blur-xl opacity-50"></div>
                <img src={WalveeLogo} alt="Walvee Logo" className="relative w-20 h-20 rounded-full"/>
            </div>

            <h1 className="text-3xl sm:text-4xl font-semibold">Welcome to Walvee!</h1>
            <p className="text-white/60 mt-2 mb-6">Let's personalize your experience in just a few steps</p>
            <StepperDots current={activeStep} total={3} />
        </div>

        <div className="w-full max-w-3xl mt-8">
            <div className="rounded-2xl p-6 sm:p-8 bg-white/[0.03] border border-white/5 shadow-[0_0_40px_-12px_rgba(99,102,241,0.45)]">
                {renderStep()}
            </div>
        </div>
    </div>
  );
};

export default Onboarding;
