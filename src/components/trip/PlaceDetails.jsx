import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { X, Clock, MapPin, Star, Phone, Globe, Heart, Navigation, Camera, Info, Car, Bus, Bike, Footprints, Trash2, DollarSign } from "lucide-react";
import { Button } from "@/components/ui/button";
import UserAvatar from "../common/UserAvatar";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useFavorites } from "../hooks/useFavorites";

// Firebase imports
import { db } from "@/firebase/config";
import { collection, query, where, getDocs, addDoc, deleteDoc, doc } from "firebase/firestore";

const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

// Helper to get price range info
const getPriceRangeInfo = (priceLevel) => {
  const ranges = { 1: "$", 2: "$$", 3: "$$$", 4: "$$$$" };
  return ranges[priceLevel] || null;
};

export default function PlaceDetails({ place, trip, onClose, user, onAddToTrip }) {
  const [enrichedPlace, setEnrichedPlace] = useState(place);
  const [isEnriching, setIsEnriching] = useState(false);
  const [activeTab, setActiveTab] = useState("general");
  const navigate = useNavigate();

  const queryClient = useQueryClient();
  const { isFavorited, toggleFavorite, isToggling } = useFavorites(user);
  const isFavorite = isFavorited(enrichedPlace.place_id);

  // Fetch place details from Google Places API
  useEffect(() => {
    const enrichPlace = async () => {
      if (!place?.place_id || !window.google) return;
      setIsEnriching(true);
      try {
        const service = new window.google.maps.places.PlacesService(document.createElement('div'));
        service.getDetails({ placeId: place.place_id, fields: ['name', 'formatted_address', 'rating', 'user_ratings_total', 'price_level', 'photos', 'website', 'opening_hours'] }, (result, status) => {
          if (status === window.google.maps.places.PlacesServiceStatus.OK) {
            const photoUrls = result.photos?.map(p => p.getUrl({ maxWidth: 800 })) || [];
            setEnrichedPlace(prev => ({ ...prev, ...result, photos: photoUrls, photo: photoUrls[0] || prev.photo }));
          }
        });
      } catch (error) {
        console.error("Error enriching place:", error);
      } finally {
        setIsEnriching(false);
      }
    };
    enrichPlace();
  }, [place.place_id]);

  // Fetch reviews for the place from Firestore
  const { data: reviews = [] } = useQuery({
    queryKey: ['reviews', enrichedPlace.place_id],
    queryFn: async () => {
      if (!enrichedPlace.place_id) return [];
      const q = query(collection(db, "reviews"), where("place_id", "==", enrichedPlace.place_id));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
    },
    enabled: !!enrichedPlace.place_id,
  });

  // Add/remove favorite handler
  const handleFavoriteToggle = () => {
    if (!user) return navigate("/login");
    toggleFavorite(enrichedPlace);
  };

  // Render UI
  return (
    <aside className="place-panel flex flex-col h-full bg-[#0D0D0D] text-white">
      <header className="p-4 border-b border-[#1F1F1F]">
        <div className="flex justify-between items-start">
          <div className="flex-1">
            <h2 className="text-lg font-bold truncate">{enrichedPlace.name}</h2>
            <p className="text-sm text-gray-400 truncate">{enrichedPlace.formatted_address || enrichedPlace.address}</p>
          </div>
          <Button onClick={onClose} variant="ghost" size="icon"><X className="w-5 h-5" /></Button>
        </div>
        <div className="flex items-center gap-4 mt-3">
            {enrichedPlace.rating && <div className="flex items-center gap-1"><Star className="w-4 h-4 text-yellow-400 fill-yellow-400" /><span>{enrichedPlace.rating.toFixed(1)}</span><span className="text-xs text-gray-500">({enrichedPlace.user_ratings_total})</span></div>}
            {getPriceRangeInfo(enrichedPlace.price_level) && <div className="font-bold text-green-400">{getPriceRangeInfo(enrichedPlace.price_level)}</div>}
        </div>
      </header>

      <nav className="p-2 border-b border-[#1F1F1F]">
        <div className="grid grid-cols-4 gap-2">
          {[{id: 'general', label: 'Info', icon: Info}, {id: 'reviews', label: 'Reviews', icon: Star}, {id: 'photos', label: 'Photos', icon: Camera}, {id: 'directions', label: 'Map', icon: Navigation}].map(tab => (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`flex flex-col items-center gap-1 p-2 rounded-lg text-xs ${activeTab === tab.id ? 'bg-blue-600' : 'hover:bg-gray-800'}`}>
                  <tab.icon className="w-5 h-5 mb-1"/>{tab.label}
              </button>
          ))}
        </div>
      </nav>

      <div className="flex-1 overflow-y-auto p-4">
        {activeTab === 'general' && (
            <div className="space-y-4">
                {enrichedPlace.opening_hours &&
                    <div>
                        <h3 className="font-semibold mb-2 flex items-center gap-2"><Clock className="w-4 h-4 text-blue-400"/>Opening Hours</h3>
                        <div className="text-sm space-y-1">{enrichedPlace.opening_hours.weekday_text.map((t,i) => <p key={i}>{t}</p>)}</div>
                    </div>
                }
                 {enrichedPlace.website && <a href={enrichedPlace.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-blue-400"><Globe className="w-4 h-4"/>Visit Website</a>}
                 <Button onClick={handleFavoriteToggle} disabled={isToggling} className={`w-full ${isFavorite ? 'bg-red-600' : 'bg-blue-600'}`}><Heart className={`w-5 h-5 mr-2 ${isFavorite ? 'fill-white' : ''}`} />{isFavorite ? 'Remove from Favorites' : 'Add to Favorites'}</Button>
            </div>
        )}
        {activeTab === 'reviews' && (
          <div className="space-y-3">
            <h3 className="font-semibold">Reviews ({reviews.length})</h3>
            {reviews.map(review => (
              <div key={review.id} className="p-3 bg-gray-800 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <UserAvatar src={review.user_photo} name={review.user_name} size="sm"/>
                  <div>
                    <p className="font-semibold text-sm">{review.user_name}</p>
                    <div className="flex items-center gap-1">{[...Array(5)].map((_,i) => <Star key={i} className={`w-3 h-3 ${i < review.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-600'}`}/>)}</div>
                  </div>
                </div>
                <p className="text-sm text-gray-300">{review.comment}</p>
              </div>
            ))}
          </div>
        )}
        {activeTab === 'photos' && (
          <div className="grid grid-cols-2 gap-2">
            {enrichedPlace.photos?.map((photo, i) => <img key={i} src={photo} alt={`${enrichedPlace.name} photo ${i+1}`} className="rounded-lg object-cover aspect-square"/>)}
          </div>
        )}
        {activeTab === 'directions' && (
          <div className="text-center">
            <p className="mb-4">Open in Google Maps for directions.</p>
            <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(enrichedPlace.name)}&query_place_id=${enrichedPlace.place_id}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center px-4 py-2 bg-blue-600 text-white rounded-lg">
                <Navigation className="w-5 h-5 mr-2"/> Open Map
            </a>
          </div>
        )}
      </div>
    </aside>
  );
}
