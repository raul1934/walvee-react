import React from "react";
import { useQuery } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";

// Firebase imports
import { db } from "@/firebase/config";
import { collection, getDocs } from "firebase/firestore";

import { Button } from "@/components/ui/button";
import { createPageUrl } from "@/utils";

// Fisher-Yates shuffle algorithm
function shuffleArray(array) {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export default function DestinationCarousel() {
  const scrollRef = React.useRef(null);
  const [showArrows, setShowArrows] = React.useState(false);
  
  const { data: cities = [], isLoading } = useQuery({
    queryKey: ['homeCities'], // A single key is fine, data is shuffled on fetch
    queryFn: async () => {
      try {
        const cacheKey = 'walvee_cities_cache_firestore';
        const cachedCities = sessionStorage.getItem(cacheKey);

        if (cachedCities) {
          const cache = JSON.parse(cachedCities);
          if (Date.now() - cache.timestamp < 10 * 60 * 1000) { // 10-min cache
            return shuffleArray(cache.data);
          }
        }

        // Fetch all trips from Firestore to derive destinations
        const querySnapshot = await getDocs(collection(db, "trips"));
        const allTrips = querySnapshot.docs.map(doc => doc.data());
        
        const cityCount = {};
        const cityImages = {};
        
        allTrips.forEach(trip => {
          if (!trip.destination) return;
          
          const cityName = trip.destination.trim();
          cityCount[cityName] = (cityCount[cityName] || 0) + 1;
          
          // Store the first valid image found for each city
          if (!cityImages[cityName]) {
            if (trip.images && trip.images.length > 0) {
              cityImages[cityName] = trip.images[0];
            } else if (trip.image_url) {
              cityImages[cityName] = trip.image_url;
            }
          }
        });
        
        const citiesArray = Object.entries(cityCount)
          .map(([name, count]) => ({
            name,
            tripsCount: count,
            // Provide a default image if none is found
            image: cityImages[name] || `https://source.unsplash.com/400x400/?${encodeURIComponent(name.split(',')[0])}`,
          }))
          .sort((a, b) => b.tripsCount - a.tripsCount)
          .slice(0, 12); // Take top 12 destinations
        
        // Cache the results
        sessionStorage.setItem(cacheKey, JSON.stringify({
          data: citiesArray,
          timestamp: Date.now(),
        }));
        
        return shuffleArray(citiesArray);
      } catch (error) {
        console.error('[DestinationCarousel] Error loading cities from Firestore:', error);
        return [];
      }
    },
    staleTime: 10 * 60 * 1000, // 10 minutes
    cacheTime: 30 * 60 * 1000, // 30 minutes
    retry: 1,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
  });

  React.useEffect(() => {
    const checkOverflow = () => {
      const element = scrollRef.current;
      if (element) {
        setShowArrows(element.scrollWidth > element.clientWidth);
      }
    };
    checkOverflow();
    window.addEventListener('resize', checkOverflow);
    return () => window.removeEventListener('resize', checkOverflow);
  }, [cities]);

  const scroll = (direction) => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({
        left: direction === "left" ? -200 : 200,
        behavior: "smooth",
      });
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-4">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-blue-500 border-t-transparent" />
      </div>
    );
  }

  if (cities.length === 0) return null;

  return (
    <div className="relative px-2 py-3">
      <div className="flex items-center justify-center gap-3">
        {showArrows && (
          <Button variant="ghost" size="icon" className="shrink-0 bg-gray-800/50 hover:bg-gray-800 border-gray-700 h-8 w-8" onClick={() => scroll("left")}>
            <ChevronLeft className="w-4 h-4" />
          </Button>
        )}

        <div 
          ref={scrollRef}
          className="flex gap-3 overflow-x-auto scrollbar-hide scroll-smooth max-w-xl"
        >
          {cities.map((city) => (
            <Link
              key={city.name}
              to={`${createPageUrl("City")}?name=${encodeURIComponent(city.name)}`}
              className="flex-shrink-0 group cursor-pointer"
            >
              <div className="relative w-14 h-14 md:w-16 md:h-16 rounded-full overflow-hidden border-2 border-gray-700 group-hover:border-blue-500 transition-all duration-300 group-hover:scale-110">
                <img
                  src={city.image}
                  alt={city.name}
                  className="w-full h-full object-cover"
                  onError={(e) => { e.target.src = 'https://source.unsplash.com/400x400/?city,travel'; }}
                />
              </div>
              <p className="text-xs text-center mt-1 text-gray-300 group-hover:text-white transition-colors max-w-[64px] truncate">
                {city.name.split(',')[0]}
              </p>
            </Link>
          ))}
        </div>

        {showArrows && (
          <Button variant="ghost" size="icon" className="shrink-0 bg-gray-800/50 hover:bg-gray-800 border-gray-700 h-8 w-8" onClick={() => scroll("right")}>
            <ChevronRight className="w-4 h-4" />
          </Button>
        )}
      </div>
    </div>
  );
}
