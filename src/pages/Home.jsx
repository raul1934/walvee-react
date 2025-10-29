
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';

// A simple, stable loader component.
const Loader = () => (
  <div className="flex justify-center items-center h-full">
    <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent" />
  </div>
);

// A simple placeholder for logged-out users.
const LoggedOutHome = ({ onLoginClick }) => (
  <div className="text-center">
    <h1 className="text-4xl font-bold text-white mb-4">Welcome to Walvee</h1>
    <p className="text-xl text-gray-300 mb-8">Your next adventure is just a click away.</p>
    <button 
      onClick={onLoginClick}
      className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg transition-colors"
    >
      Login to Get Started
    </button>
  </div>
);

// A simple placeholder for logged-in users.
const LoggedInHome = ({ user }) => (
  <div className="text-center">
    <h1 className="text-4xl font-bold text-white mb-4">Welcome back, {user.displayName || 'Traveler'}!</h1>
    <p className="text-xl text-gray-300">You are successfully logged in. The routing is now fixed.</p>
    <p className="text-gray-400 mt-8">We can now rebuild the trip list and other features on this stable foundation.</p>
  </div>
);

/**
 * This is a completely rebuilt Home page, focusing on stability.
 * It only does one thing: checks if the user is authenticated and shows the correct view.
 * All data fetching and side effects have been removed to guarantee a successful render.
 */
export default function Home() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  // Wait for the authentication status to be determined.
  if (authLoading) {
    return <Loader />;
  }

  const handleLoginClick = () => {
    navigate('/login');
  };

  return (
    <div className="h-full flex items-center justify-center container mx-auto px-4">
      {user ? <LoggedInHome user={user} /> : <LoggedOutHome onLoginClick={handleLoginClick} />}
    </div>
  );
}
