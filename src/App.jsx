
import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { LoadScript } from '@react-google-maps/api';
import { Toaster } from "@/components/ui/toaster";

// Import all page components
import Layout from '@/pages/Layout';
import Home from '@/pages/Home';
import City from '@/pages/City';
import TripDetails from '@/pages/TripDetails';
import Profile from '@/pages/Profile';
import EditProfile from '@/pages/EditProfile';
import Onboarding from '@/pages/Onboarding';
import InspirePrompt from '@/pages/InspirePrompt';
import PrivacySettings from '@/pages/PrivacySettings';
import Login from '@/pages/Login'; // Import the new Login page

const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
const libraries = ['places'];

function App() {
  return (
    <LoadScript googleMapsApiKey={GOOGLE_MAPS_API_KEY} libraries={libraries}>
      <Routes>
        {/* Routes with the main Layout (navbar, sidebar, etc.) */}
        <Route element={<Layout />}>
          <Route path="/home" element={<Home />} />
          <Route path="/city" element={<City />} />
          <Route path="/trip/:tripId" element={<TripDetails />} />
          <Route path="/profile/:userId" element={<Profile />} />
          <Route path="/edit-profile" element={<EditProfile />} />
          <Route path="/inspire" element={<InspirePrompt />} />
          <Route path="/privacy" element={<PrivacySettings />} />
        </Route>

        {/* Routes without the main Layout */}
        <Route path="/login" element={<Login />} />
        <Route path="/onboarding" element={<Onboarding />} />

        {/* Redirect root to /home by default */}
        <Route path="/" element={<Navigate to="/home" replace />} />

      </Routes>
      <Toaster />
    </LoadScript>
  );
}

export default App;
