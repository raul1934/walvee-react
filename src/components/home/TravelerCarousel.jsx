import React from "react";
import { useQuery } from "@tanstack/react-query";
import { CheckCircle2 } from "lucide-react";
import { Link } from "react-router-dom";

// Firebase imports
import { db } from "@/firebase/config";
import { collection, getDocs, query, orderBy, limit } from "firebase/firestore";

import { createPageUrl } from "@/utils";
import UserAvatar from "../common/UserAvatar";

// Fisher-Yates shuffle algorithm
function shuffleArray(array) {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export default function TravelerCarousel() {
  const { data: travelers = [], isLoading } = useQuery({
    queryKey: ['homeTravelers'],
    queryFn: async () => {
      try {
        const cacheKey = `walvee_travelers_cache_firestore`;
        
        // Try to get users from cache first
        const cachedTravelers = sessionStorage.getItem(cacheKey);
        if (cachedTravelers) {
          const cache = JSON.parse(cachedTravelers);
          if (Date.now() - cache.timestamp < 10 * 60 * 1000) { // 10-minute cache
            return shuffleArray(cache.data);
          }
        }

        // Fetch a list of top users from Firestore
        // We fetch more than needed and then filter client-side.
        const usersRef = collection(db, "users");
        const q = query(
          usersRef, 
          orderBy("metrics_my_trips", "desc"), // Assuming this metric exists
          limit(50) // Fetch 50 to have a good pool to filter from
        );

        const querySnapshot = await getDocs(q);
        const allUsers = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

        const processedTravelers = allUsers
          .filter(user => {
            if (!user.email) return false;
            
            // Filter out test/fake emails
            const email = user.email.toLowerCase();
            const isFakeEmail = email.includes('test@') || 
                                email.includes('fake@') || 
                                email.includes('@example.');
            if (isFakeEmail) return false;

            // Ensure the user has a name
            const hasName = !!(user.preferred_name || user.full_name);
            return hasName;
          })
          .map(user => ({
            // Map to the structure the component expects
            ...user,
            score: (user.metrics_my_trips || 0) * 10 + 
                   (user.metrics_followers || 0) * 5 + 
                   (user.photo_url || user.picture ? 5 : 0)
          }))
          .sort((a, b) => b.score - a.score) // Sort by the calculated score
          .slice(0, 15); // Take the top 15

        // Cache the new data
        sessionStorage.setItem(cacheKey, JSON.stringify({
          data: processedTravelers,
          timestamp: Date.now()
        }));

        return shuffleArray(processedTravelers);
      } catch (error) {
        console.error('[TravelerCarousel] Error loading travelers from Firestore:', error);
        return []; // Return empty on error
      }
    },
    staleTime: 10 * 60 * 1000, // Data is fresh for 10 minutes
    cacheTime: 30 * 60 * 1000, // Cache data for 30 minutes
    retry: 1,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
  });

  if (isLoading) {
    return (
      <div className="flex justify-center py-4">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-blue-500 border-t-transparent" />
      </div>
    );
  }

  if (travelers.length === 0) {
    return null; // Don't render anything if there are no travelers
  }

  return (
    <div className="relative px-2 py-3">
      <div className="flex items-center justify-center">
        <div 
          className="flex gap-3 overflow-x-auto scrollbar-hide scroll-smooth max-w-xl"
        >
          {travelers.map((traveler) => (
            <Link
              key={traveler.id}
              to={`${createPageUrl("Profile")}?email=${encodeURIComponent(traveler.email || '')}`}
              className="flex-shrink-0 group cursor-pointer flex flex-col items-center"
            >
              <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-gray-700 group-hover:border-purple-500 transition-all duration-300 group-hover:scale-110 relative">
                <UserAvatar
                  src={traveler.photo_url || traveler.picture}
                  name={traveler.preferred_name || traveler.full_name}
                  size="xl"
                  email={traveler.email}
                />
                {/* Show a checkmark for highly-rated travelers */}
                {traveler.score > 20 && (
                  <div className="absolute bottom-0 right-0 w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center border-2 border-[#0A0B0F]">
                    <CheckCircle2 className="w-2.5 h-2.5 text-white" />
                  </div>
                )}
              </div>
              <p className="text-xs text-center mt-1.5 text-gray-300 group-hover:text-white transition-colors w-16 truncate">
                {traveler.preferred_name || traveler.full_name?.split(' ')[0]}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
