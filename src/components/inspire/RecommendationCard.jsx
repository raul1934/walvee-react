
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Star, Building2, Compass, Heart } from 'lucide-react';
import { motion } from 'framer-motion';
import { useFavorites } from '../hooks/useFavorites';
import { getCompactPriceDisplay } from '../utils/priceFormatter';

const GOOGLE_MAPS_API_KEY = "AIzaSyBYLf9H7ZYfGU5fZa2Fr6XfA9ZkBmJHTb4";

const CATEGORY_CONFIG = {
  city: { icon: MapPin, color: 'text-blue-400', bgColor: 'bg-blue-500/10', borderColor: 'border-blue-500/30' },
  place: { icon: Compass, color: 'text-purple-400', bgColor: 'bg-purple-500/10', borderColor: 'border-purple-500/30' },
  activity: { icon: Compass, color: 'text-green-400', bgColor: 'bg-green-500/10', borderColor: 'border-green-500/30' },
  business: { icon: Building2, color: 'text-orange-400', bgColor: 'bg-orange-500/10', borderColor: 'border-orange-500/30' },
};

export default function RecommendationCard({ recommendation, user, onPlaceClick }) {
  const [placeDetails, setPlaceDetails] = useState(null);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);
  const [imageError, setImageError] = useState(false);
  const { isFavorited, toggleFavorite, isToggling } = useFavorites(user);
  const navigate = useNavigate();

  const category = CATEGORY_CONFIG[recommendation.type] || CATEGORY_CONFIG.place;
  const Icon = category.icon;

  useEffect(() => {
    const fetchPlaceDetails = async () => {
      if (recommendation.type === 'city' || !recommendation.name || !window.google) return;
      setIsLoadingDetails(true);
      
      const searchQuery = `${recommendation.name} ${recommendation.city || ''}`.trim();
      const service = new window.google.maps.places.PlacesService(document.createElement('div'));
      
      service.textSearch({ query: searchQuery }, (results, status) => {
        if (status === window.google.maps.places.PlacesServiceStatus.OK && results[0]) {
          const place = results[0];
          setPlaceDetails({
            ...place,
            photo: place.photos?.[0]?.getUrl({ maxWidth: 400, maxHeight: 400 }),
          });
        }
        setIsLoadingDetails(false);
      });
    };
    fetchPlaceDetails();
  }, [recommendation]);

  const handleFavoriteClick = (e) => {
    e.stopPropagation(); // Prevent card click
    if (!user) {
      navigate('/login');
      return;
    }
    const placeData = {
      place_id: placeDetails?.place_id,
      place_name: recommendation.name,
      place_address: placeDetails?.formatted_address,
      city: recommendation.city,
      country: recommendation.country,
      rating: placeDetails?.rating,
      price_level: placeDetails?.price_level,
      category: recommendation.type,
      photo_url: placeDetails?.photo,
      types: placeDetails?.types,
    };
    toggleFavorite(placeData);
  };

  const isFavorite = isFavorited(placeDetails?.place_id);
  const rating = placeDetails?.rating;
  const priceDisplay = placeDetails?.price_level ? getCompactPriceDisplay(placeDetails.price_level) : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="group cursor-pointer"
      onClick={() => onPlaceClick(placeDetails)}
    >
      <div className={`bg-[#1A1B23] rounded-2xl overflow-hidden border ${category.borderColor} hover:border-opacity-60 transition-all duration-300 hover:transform hover:scale-[1.02]`}>
        <div className="relative aspect-[16/10] bg-gray-800">
          {placeDetails?.photo && !imageError ? (
            <img src={placeDetails.photo} alt={recommendation.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" onError={() => setImageError(true)} />
          ) : (
            <div className="flex items-center justify-center h-full">
              <Icon className={`w-12 h-12 ${category.color} opacity-40`} />
            </div>
          )}
          <div className={`absolute top-2 left-2 px-2 py-1 rounded-md ${category.bgColor} backdrop-blur-md border ${category.borderColor}`}>
            <span className={`text-xs font-semibold ${category.color} uppercase`}>{recommendation.type}</span>
          </div>
          {priceDisplay && (
            <div className="absolute top-2 right-2 px-2 py-1 rounded-md bg-black/70 backdrop-blur-md border border-white/10">
              <span className={`text-sm font-bold ${priceDisplay.color}`}>{priceDisplay.symbol}</span>
            </div>
          )}
           <button 
              onClick={handleFavoriteClick}
              disabled={isToggling}
              className="absolute top-2 right-2 p-1.5 rounded-full bg-black/50 hover:bg-black/75 transition-colors disabled:opacity-50"
            >
              <Heart className={`w-4 h-4 ${isFavorite ? 'text-red-500 fill-current' : 'text-white'}`} />
            </button>
        </div>
        <div className="p-3 space-y-2">
          <h3 className="font-bold text-white text-sm line-clamp-1 group-hover:text-blue-400 transition-colors">{recommendation.name}</h3>
          {(recommendation.city || recommendation.country) && (
            <div className="flex items-center gap-1 text-xs text-gray-400"><MapPin className="w-3 h-3" /><span>{[recommendation.city, recommendation.country].filter(Boolean).join(', ')}</span></div>
          )}
          {rating && (
            <div className="flex items-center gap-2 text-xs"><div className="flex items-center gap-1"><Star className="w-3 h-3 text-yellow-400 fill-yellow-400" /><span className="font-semibold text-white">{rating.toFixed(1)}</span></div>{placeDetails.user_ratings_total && <span className="text-gray-500">({placeDetails.user_ratings_total.toLocaleString()})</span>}</div>
          )}
          <p className="text-xs text-gray-400 line-clamp-2 leading-relaxed">{recommendation.description}</p>
          {recommendation.why && (
            <div className={`pt-2 border-t ${category.borderColor}`}><p className={`text-xs ${category.color} line-clamp-2`}>✨ {recommendation.why}</p></div>
          )}
        </div>
        {isLoadingDetails && (
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center"><div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" /></div>
        )}
      </div>
    </motion.div>
  );
}
