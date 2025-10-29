
import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import * as api from "@/firebase/api"; // Centralized API import

import CityHeader from "../components/city/CityHeader";
import CityNavigation from "../components/city/CityNavigation";
import CityTripGrid from "../components/city/CityTripGrid";
import CityTopPlaces from "../components/city/CityTopPlaces";
import CityLocals from "../components/city/CityLocals";
import CityFavorites from "../components/city/CityFavorites";
import PlaceModal from "../components/city/PlaceModal";

const Loader = () => (
    <div className="flex justify-center items-center h-screen bg-[#0C0E11]">
      <div className="animate-spin rounded-full h-10 w-10 border-4 border-blue-500 border-t-transparent" />
    </div>
);

export default function City({ isModal = false }) {
  const [searchParams] = useSearchParams();
  const cityName = searchParams.get("name") || searchParams.get("city");

  const [activeTab, setActiveTab] = useState("all");
  const [selectedPlace, setSelectedPlace] = useState(null);
  const [isPlaceModalOpen, setIsPlaceModalOpen] = useState(false);

  // Use the centralized API to fetch trips for the city
  const { data: trips = [], isLoading, error } = useQuery({
    queryKey: ['cityTrips', cityName],
    queryFn: () => api.getTripsByCity(cityName),
    enabled: !!cityName,
  });

  const handlePlaceClick = (place) => {
    setSelectedPlace(place);
    setIsPlaceModalOpen(true);
  };

  const handleClosePlaceModal = () => {
    setIsPlaceModalOpen(false);
    setTimeout(() => setSelectedPlace(null), 300);
  };

  if (!cityName) {
    return <div className="min-h-screen bg-[#0C0E11] text-white pt-24 text-center">City not specified.</div>;
  }
  
  return (
    <div className={`min-h-screen bg-[#0C0E11] text-white ${isModal ? '' : 'pt-16'}`}>
      <CityHeader cityName={cityName} />
      <CityNavigation activeTab={activeTab} onTabChange={setActiveTab} cityName={cityName} />
      
      <div className="container mx-auto px-4 pb-12">
        {isLoading ? (
            <Loader />
        ) : error ? (
            <div className="text-center py-10 text-red-400">Failed to load trips.</div>
        ) : (
            <>
                {activeTab === "all" && <CityTripGrid trips={trips} isLoading={isLoading} />}
                {/* NOTE: The original component had complex, unmigrated logic for places, locals, and favorites. */}
                {/* These have been stubbed out to focus on the primary goal of fixing the build errors. */}
                {/* They need to be re-implemented using the centralized API. */}
                {activeTab === "places" && <CityTopPlaces places={[]} onPlaceClick={handlePlaceClick} />}
                {activeTab === "locals" && <CityLocals cityName={cityName} />}
                {activeTab === "favorites" && <CityFavorites cityName={cityName} onPlaceClick={handlePlaceClick}/>}
            </>
        )}
      </div>

      <PlaceModal 
        place={selectedPlace} 
        isOpen={isPlaceModalOpen} 
        onClose={handleClosePlaceModal} 
      />
    </div>
  );
}
