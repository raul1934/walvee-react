
import React, { useState, useEffect, useRef, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { MapPin, Map, Heart, Users, Sparkles } from "lucide-react";
import { motion } from "framer-motion";

// Firebase imports
import { db } from "@/firebase/config";
import { collection, query, where, getDocs, orderBy } from "firebase/firestore";

import { Button } from "@/components/ui/button";
import PlaceCategoryFilter from "../city/PlaceCategoryFilter";
import CityTripGrid from "../city/CityTripGrid";
import CityTopPlaces from "../city/CityTopPlaces";
import CityLocals from "../city/CityLocals";
import CityFavorites from "../city/CityFavorites";
import PlaceModal from "../city/PlaceModal";

const tabs = [
  { id: "all", label: "All Trips", icon: Map },
  { id: "places", label: "Top Places", icon: Sparkles },
  { id: "locals", label: "Locals", icon: Users },
  { id: "favorites", label: "Favorites", icon: Heart }
];

export default function CityModalContent({ cityName, user, onAddToTrip }) {
  const [activeTab, setActiveTab] = useState("all");
  const [placeCategory, setPlaceCategory] = useState("all");
  const [selectedPlace, setSelectedPlace] = useState(null);
  const [isPlaceModalOpen, setIsPlaceModalOpen] = useState(false);
  const navigate = useNavigate();

  // Fetch trips for this city from Firestore
  const { data: trips = [], isLoading } = useQuery({
    queryKey: ['cityTrips', cityName],
    queryFn: async () => {
      if (!cityName) return [];
      const tripsRef = collection(db, "trips");
      const normalizedCity = cityName.toLowerCase().split(',')[0].trim();
      
      const q = query(tripsRef, orderBy("likes", "desc"));
      const snapshot = await getDocs(q);
      
      return snapshot.docs
        .map(doc => ({ id: doc.id, ...doc.data() }))
        .filter(trip => 
          trip.destination?.toLowerCase().includes(normalizedCity)
        );
    },
    enabled: !!cityName,
    staleTime: 10 * 60 * 1000, // 10 minutes
  });

  const topPlaces = useMemo(() => {
    const placeMap = new Map();
    trips.forEach(trip => {
      trip.itinerary?.forEach(day => {
        day.places?.forEach(place => {
          const key = place.place_id || place.name;
          if (!placeMap.has(key)) {
            placeMap.set(key, { ...place, mentions: 0 });
          }
          placeMap.get(key).mentions++;
        });
      });
    });
    return Array.from(placeMap.values()).sort((a, b) => b.mentions - a.mentions).slice(0, 20);
  }, [trips]);

  const filteredPlaces = useMemo(() => {
    if (placeCategory === "all") return topPlaces;
    return topPlaces.filter(p => p.types?.includes(placeCategory));
  }, [topPlaces, placeCategory]);

  const handlePlaceClick = (place) => {
    setSelectedPlace(place);
    setIsPlaceModalOpen(true);
  };

  const handleClosePlaceModal = () => setIsPlaceModalOpen(false);
  const handleLoginRedirect = () => navigate('/login');

  return (
    <div className="min-h-full bg-[#0C0E11] text-white">
      <div className="relative text-center py-8 px-6 bg-gradient-to-b from-transparent via-[#0C0E11]/50 to-[#0C0E11]">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">{cityName}</h1>
        <p className="text-gray-300 mt-2">Trips, tips, and journeys by travelers and locals.</p>
      </div>

      <div className="sticky top-0 z-10 bg-[#0C0E11]/95 border-b border-[#1F1F1F]">
        <div className="container mx-auto px-6 py-3">
          <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide">
            {tabs.map(tab => (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold text-sm transition-all ${activeTab === tab.id ? 'bg-blue-600 text-white' : 'bg-[#1A1B23] text-gray-400 hover:text-white'}`}>
                <tab.icon className="w-4 h-4" /> {tab.label}
              </button>
            ))}
          </div>
          {activeTab === "places" && (
            <div className="border-t border-[#1F1F1F] pt-3 mt-3">
              <PlaceCategoryFilter activeCategory={placeCategory} onCategoryChange={setPlaceCategory} />
            </div>
          )}
        </div>
      </div>

      <div className="pb-8">
        {activeTab === "all" && <CityTripGrid trips={trips} isLoading={isLoading} currentUserId={user?.id} />}
        {activeTab === "places" && <CityTopPlaces places={filteredPlaces} isLoading={isLoading} onPlaceClick={handlePlaceClick} />}
        {activeTab === "locals" && <div className="container mx-auto px-6"><CityLocals cityName={cityName} /></div>}
        {activeTab === "favorites" && <CityFavorites cityName={cityName} user={user} onPlaceClick={handlePlaceClick} onLoginRedirect={handleLoginRedirect} />}
      </div>

      {selectedPlace && (
        <PlaceModal place={selectedPlace} trip={{ destination: cityName }} isOpen={isPlaceModalOpen} onClose={handleClosePlaceModal} user={user} onLoginRedirect={handleLoginRedirect} />
      )}
    </div>
  );
}
