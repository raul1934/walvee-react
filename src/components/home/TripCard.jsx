
import React, { useEffect, useState } from "react";
import { ThumbsUp, Infinity, Link as LinkIcon, ChevronLeft, ChevronRight, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { pt } from "date-fns/locale";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";

// Firebase imports
import { db } from "@/firebase/config";
import { collection, getDocs, query, where, writeBatch, doc, serverTimestamp, increment } from "firebase/firestore";

import TripItinerary from "./TripItinerary";
import TripCardViewToggle from "./TripCardViewToggle";
import { createPageUrl } from "@/utils";
import UserAvatar from "../common/UserAvatar";
import ImagePlaceholder from "../common/ImagePlaceholder";
import StealModal from "../trip/StealModal";
import CitiesScroller from "../common/CitiesScroller";
import { getTripCities } from "../utils/cityFormatter";

export default function TripCard({ trip, isLoggedIn = true, onRestrictedAction, currentUserId, userLikedTripIds, onFavoriteToggle, isLoadingLikes = false }) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [viewMode, setViewMode] = useState("photos");
  const [imageErrors, setImageErrors] = useState(new Set());
  const [showShareTooltip, setShowShareTooltip] = useState(false);
  const [isStealModalOpen, setIsStealModalOpen] = useState(false);
  
  const queryClient = useQueryClient();

  const validImages = React.useMemo(() => {
    let sourceImages = trip.images && trip.images.length > 0
      ? trip.images
      : (trip.image_url ? [trip.image_url] : []);
    return sourceImages.filter((img, idx) => img && !imageErrors.has(idx));
  }, [trip.images, trip.image_url, imageErrors]);

  const hasValidImages = validImages.length > 0;

  useEffect(() => {
    setViewMode("photos");
    setCurrentImageIndex(0);
    setImageErrors(new Set());
  }, [trip.id]);

  const isLiked = userLikedTripIds?.has(trip.id) || false;
  const likesCount = trip.likes || 0;
  const stealsCount = trip.steals || 0;
  const sharesCount = trip.shares || 0;

  const cities = getTripCities(trip);

  const likeMutation = useMutation({
    mutationFn: async (shouldLike) => {
      const batch = writeBatch(db);
      const tripRef = doc(db, "trips", trip.id);

      if (shouldLike) {
        // Create a new like document and increment the trip's like count
        const likeRef = doc(collection(db, "likes"));
        batch.set(likeRef, {
          trip_id: trip.id,
          trip_owner_id: trip.created_by, // Make sure this field exists in your trip doc
          liker_id: currentUserId,
          created_at: serverTimestamp(),
        });
        batch.update(tripRef, { likes: increment(1) });
      } else {
        // Find the existing like and delete it, then decrement the count
        const likesQuery = query(
          collection(db, "likes"),
          where("trip_id", "==", trip.id),
          where("liker_id", "==", currentUserId)
        );
        const querySnapshot = await getDocs(likesQuery);
        if (!querySnapshot.empty) {
          const likeDoc = querySnapshot.docs[0];
          batch.delete(doc(db, "likes", likeDoc.id));
          batch.update(tripRef, { likes: increment(-1) });
        }
      }

      await batch.commit();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trips'] });
      queryClient.invalidateQueries({ queryKey: ['userLikes', currentUserId] });
      if (onFavoriteToggle) {
        onFavoriteToggle();
      }
    },
    onError: (error) => {
      console.error('[TripCard] Firestore like mutation error:', error);
    }
  });

  const stealMutation = useMutation({
    mutationFn: async () => {
        const stealQuery = query(
            collection(db, "tripSteals"), 
            where("trip_id", "==", trip.id), 
            where("created_by", "==", currentUserId)
        );
        const existingSteals = await getDocs(stealQuery);

        if (existingSteals.empty) {
            const batch = writeBatch(db);
            const stealRef = doc(collection(db, "tripSteals"));
            batch.set(stealRef, {
                trip_id: trip.id,
                source_owner_id: trip.created_by,
                created_by: currentUserId,
                created_at: serverTimestamp(),
            });
            const tripRef = doc(db, "trips", trip.id);
            batch.update(tripRef, { steals: increment(1) });
            await batch.commit();
            return true;
        }
        return false;
    },
    onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['trips'] });
        setIsStealModalOpen(false);
    },
    onError: (error) => {
        console.error("[TripCard] Firestore steal mutation error:", error);
    },
});

  const shareMutation = useMutation({
    mutationFn: async () => {
        const tripRef = doc(db, "trips", trip.id);
        const batch = writeBatch(db);
        batch.update(tripRef, { shares: increment(1) });
        await batch.commit();
    },
    onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['trips'] });
    },
    onError: (error) => {
        console.error("[TripCard] Firestore share mutation error:", error);
    },
});

  const nextImage = () => {
    if (validImages.length === 0) return;
    setCurrentImageIndex((prev) => (prev + 1) % validImages.length);
  };

  const prevImage = () => {
    if (validImages.length === 0) return;
    setCurrentImageIndex((prev) => (prev - 1 + validImages.length) % validImages.length);
  };

  const handleLike = (e) => {
    e.preventDefault();
    if (!isLoggedIn) {
      onRestrictedAction();
      return;
    }
    if (isLoadingLikes || likeMutation.isPending) return;
    likeMutation.mutate(!isLiked);
  };

  const handleSteal = (e) => {
    e.preventDefault();
    if (!isLoggedIn) {
      onRestrictedAction();
      return;
    }
    setIsStealModalOpen(true);
  };

  const handleStealConfirm = () => {
    stealMutation.mutate();
  };

  const handleShare = async (e) => {
    e.preventDefault();
    const shareUrl = `${window.location.origin}${createPageUrl("TripDetails")}?id=${trip.id}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setShowShareTooltip(true);
      shareMutation.mutate(); // Increment share count
      setTimeout(() => setShowShareTooltip(false), 1500);
    } catch (error) {
      console.error("Error copying to clipboard:", error);
    }
  };

  const handleImageError = (index) => {
    setImageErrors(prev => new Set([...prev, index]));
    if (index === currentImageIndex && validImages.length > 1) {
      setCurrentImageIndex((currentImageIndex + 1) % validImages.length);
    }
  };

  return (
    <>
      <Link to={`${createPageUrl("TripDetails")}?id=${trip.id}`} className="block">
        <div className="bg-[#1A1B23] rounded-3xl overflow-hidden border border-[#2A2B35] hover:border-blue-500/30 transition-all duration-300 cursor-pointer">
           {/* Header */}
           <div className="flex items-center justify-between p-4 border-b border-[#2A2B35]">
            <div className="flex items-center gap-3">
              <Link
                to={`${createPageUrl("Profile")}?email=${encodeURIComponent(trip.created_by)}`}
                onClick={(e) => e.stopPropagation()}
              >
                 <UserAvatar
                  src={trip.author_photo}
                  name={trip.author_name || 'Author'}
                  email={trip.created_by} // This might need to be author's email
                  size="md"
                />
              </Link>
              <div>
                <Link
                  to={`${createPageUrl("Profile")}?email=${encodeURIComponent(trip.created_by)}`}
                  onClick={(e) => e.stopPropagation()}
                  className="font-semibold text-white text-sm hover:text-blue-400 transition-colors"
                >
                  {trip.author_name || 'Trip Author'}
                </Link>
                <p className="text-xs text-gray-400">
                  {trip.start_date && format(new Date(trip.start_date.seconds * 1000), "dd MMM yyyy", { locale: pt })} • {trip.duration_days} days
                </p>
              </div>
            </div>
          </div>

           {/* Content with Toggle */}
           <div className="relative mt-3">
            <TripCardViewToggle 
              activeView={viewMode}
              onViewChange={setViewMode}
            />

            {viewMode === "photos" && (
              <div className="relative aspect-[16/10] overflow-hidden bg-[#0D0D0D]">
                {!hasValidImages ? (
                  <ImagePlaceholder type="image" />
                ) : (
                  <>
                    <img
                      src={validImages[currentImageIndex]}
                      alt={trip.title}
                      className="w-full h-full object-cover"
                      onError={() => handleImageError(currentImageIndex)}
                    />
                    <div className="absolute top-3 right-3 bg-black/70 px-3 py-1 rounded-full text-sm">
                      {currentImageIndex + 1}/{validImages.length}
                    </div>
                    {validImages.length > 1 && (
                      <>
                        <button
                          onClick={(e) => { e.preventDefault(); prevImage(); }}
                          className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-black/50 hover:bg-black/70 rounded-full flex items-center justify-center"
                        >
                          <ChevronLeft className="w-5 h-5 text-white" />
                        </button>
                        <button
                          onClick={(e) => { e.preventDefault(); nextImage(); }}
                          className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-black/50 hover:bg-black/70 rounded-full flex items-center justify-center"
                        >
                          <ChevronRight className="w-5 h-5 text-white" />
                        </button>
                      </>
                    )}
                  </>
                )}
              </div>
            )}

            {viewMode === "itinerary" && (
              <div onClick={(e) => e.preventDefault()} className="h-[400px]">
                <TripItinerary trip={trip} />
              </div>
            )}
          </div>

           {/* Details */}
           <div className="p-4">
            <h3 className="text-lg font-bold text-white mb-2 line-clamp-2">
              {trip.title}
            </h3>
            <div className="flex items-center gap-2 text-sm text-gray-400 mb-3">
              <MapPin className="w-4 h-4 text-blue-400" />
              <CitiesScroller cities={cities} className="text-sm" makeLinks={true} />
            </div>
            <p className="text-gray-400 text-sm mb-3 line-clamp-2">
              {trip.description}
            </p>

             {/* Actions Footer */}
             <div className="flex items-center justify-between pt-3 border-t border-[#2A2B35]">
                <div className="flex items-center gap-6">
                    {/* Like Button */}
                    <button
                    onClick={handleLike}
                    disabled={isLoadingLikes || likeMutation.isPending}
                    className="flex flex-col items-center gap-1 text-sm transition-colors group"
                    >
                    {isLoadingLikes ? (
                        <div className="w-6 h-6 flex items-center justify-center"><div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" /></div>
                    ) : (
                        <ThumbsUp 
                        className={`w-6 h-6 transition-all ${
                            isLiked 
                            ? 'fill-blue-500 text-blue-500' 
                            : 'text-gray-400 group-hover:text-blue-400'
                        }`} 
                        />
                    )}
                    <span className="text-xs text-gray-400">{likesCount}</span>
                    </button>

                    {/* Steal Button */}
                    <button onClick={handleSteal} className="flex flex-col items-center gap-1 text-sm group">
                        <Infinity className="w-6 h-6 text-gray-400 group-hover:text-purple-400 transition-all" />
                        <span className="text-xs text-gray-400">{stealsCount}</span>
                    </button>

                    {/* Share Button */}
                    <div className="relative">
                        <button onClick={handleShare} className="flex flex-col items-center gap-1 text-sm group">
                            <LinkIcon className="w-6 h-6 text-gray-400 group-hover:text-blue-400 transition-all" />
                            <span className="text-xs text-gray-400">{sharesCount}</span>
                        </button>
                        {showShareTooltip && (
                            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-1.5 bg-black/90 text-white text-xs rounded-lg whitespace-nowrap">
                            Link copiado!
                            </div>
                        )}
                    </div>
                </div>
             </div>
          </div>
        </div>
      </Link>

      <StealModal
        isOpen={isStealModalOpen}
        onClose={() => setIsStealModalOpen(false)}
        onConfirm={handleStealConfirm}
        trip={trip}
        isLoading={stealMutation.isPending}
      />
    </>
  );
}
