import React, { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import * as api from "@/firebase/api";

import { Button } from "@/components/ui/button";
import { ArrowLeft, ThumbsUp, MapPin, Calendar, Edit, MessageSquare, Info, Map, Infinity, Image } from "lucide-react";
import UserAvatar from "@/components/common/UserAvatar";

const Loader = () => (
    <div className="flex justify-center items-center h-screen bg-[#0A0B0F]">
      <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent" />
    </div>
  );

export default function TripDetails() {
  const { tripId } = useParams();
  const { user: currentUser, loading: authLoading } = useAuth();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("itinerary");

  // Fetch Trip Data
  const { data: trip, isLoading: isLoadingTrip } = useQuery({
    queryKey: ["trip", tripId],
    queryFn: () => api.getTrip(tripId),
    enabled: !!tripId,
  });

  // Fetch Author Profile
  const { data: authorProfile } = useQuery({
    queryKey: ["profile", trip?.authorId],
    queryFn: () => api.getUserProfile(trip.authorId),
    enabled: !!trip?.authorId,
  });

  // Fetch Follow Status
  const { data: isFollowing } = useQuery({
    queryKey: ["followStatus", currentUser?.uid, trip?.authorId],
    queryFn: () => api.getFollowStatus(currentUser.uid, trip.authorId),
    enabled: !!currentUser && !!trip?.authorId && currentUser.uid !== trip.authorId,
  });

  // Fetch Like Status
  const { data: likeStatus } = useQuery({
    queryKey: ["likeStatus", currentUser?.uid, tripId],
    queryFn: () => api.getTripLikeStatus(currentUser.uid, tripId),
    enabled: !!currentUser && !!tripId,
  });

  // Mutations
  const followMutation = useMutation({
    mutationFn: () => api.followUser(currentUser.uid, currentUser, authorProfile),
    onSuccess: () => {
      queryClient.invalidateQueries(["followStatus", currentUser.uid, trip.authorId]);
    },
  });

  const unfollowMutation = useMutation({
    mutationFn: () => api.unfollowUser(currentUser.uid, trip.authorId),
    onSuccess: () => {
      queryClient.invalidateQueries(["followStatus", currentUser.uid, trip.authorId]);
    },
  });

  const likeMutation = useMutation({
    mutationFn: () => api.likeTrip(currentUser.uid, tripId, trip.authorId),
    onSuccess: () => {
        queryClient.invalidateQueries(["likeStatus", currentUser.uid, tripId]);
        queryClient.invalidateQueries(["trip", tripId]);
    },
  });

  const unlikeMutation = useMutation({
    mutationFn: () => api.unlikeTrip(tripId, likeStatus.id),
    onSuccess: () => {
      queryClient.invalidateQueries(["likeStatus", currentUser.uid, tripId]);
      queryClient.invalidateQueries(["trip", tripId]);
    },
  });

  const stealMutation = useMutation({
      mutationFn: () => api.createTripDerivation(tripId, trip.authorId),
      onSuccess: (data) => {
        alert(data.message);
      }
  });

  const handleFollow = () => {
    if (!currentUser) return alert("Please log in to follow users.");
    if (isFollowing) {
      unfollowMutation.mutate();
    } else {
      followMutation.mutate();
    }
  };

  const handleLike = () => {
    if (!currentUser) return alert("Please log in to like trips.");
    if (likeStatus) {
      unlikeMutation.mutate();
    } else {
      likeMutation.mutate();
    }
  };

  if (isLoadingTrip || authLoading) return <Loader />;
  if (!trip) return <div>Trip not found.</div>;

  const isAuthor = currentUser?.uid === trip.authorId;

  const tabs = [
    { id: "about", label: "About", Icon: Info },
    { id: "itinerary", label: "Itinerary", Icon: Map },
    { id: "steal", label: "Steal", Icon: Infinity },
    { id: "photos", label: "Photos", Icon: Image },
    { id: "comments", label: "Comments", Icon: MessageSquare },
  ];

  return (
    <div className="min-h-screen bg-[#0A0B0F] text-white pt-16">
        <div className="container mx-auto max-w-4xl p-4">
            {/* Header */}
            <div className="mb-8">
                <Link to="/" className="flex items-center gap-2 text-blue-400 hover:text-blue-300 mb-4">
                    <ArrowLeft className="w-4 h-4" />
                    <span>Back to Home</span>
                </Link>
                
                <h1 className="text-4xl font-bold mb-2">{trip.title}</h1>
                
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link to={`/profile/${authorProfile?.username}`} className="flex items-center gap-2">
                            <UserAvatar src={authorProfile?.photoURL} name={authorProfile?.displayName} size="md" />
                            <span className="font-semibold hover:underline">{authorProfile?.displayName}</span>
                        </Link>
                        {!isAuthor && (
                            <Button onClick={handleFollow} size="sm" variant={isFollowing ? "secondary" : "default"}>
                                {isFollowing ? "Unfollow" : "Follow"}
                            </Button>
                        )}
                    </div>
                    <div className="flex items-center gap-4">
                        <Button onClick={handleLike} variant="outline" size="sm" className="flex items-center gap-2">
                            <ThumbsUp className={`w-4 h-4 ${likeStatus ? "fill-current text-blue-500" : ""}`} />
                            {trip.likes || 0}
                        </Button>
                         {isAuthor && <Button size="sm" onClick={() => navigate('/profile/edit')}><Edit className="w-4 h-4 mr-2"/>Edit Trip</Button>}
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-gray-700 mb-8">
                {tabs.map(tab => (
                    <button 
                        key={tab.id} 
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 ${activeTab === tab.id ? 'border-blue-500 text-white' : 'border-transparent text-gray-400 hover:text-white'}`}>
                        <tab.Icon className="w-5 h-5" />
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Tab Content */}
            <div>
                {activeTab === 'itinerary' && (
                    <div>
                        <h2 className="text-2xl font-bold mb-4">Itinerary</h2>
                        {(trip.itinerary || []).map((day, index) => (
                            <div key={index} className="mb-6 p-4 bg-gray-900 rounded-lg">
                                <h3 className="text-xl font-semibold mb-2">Day {day.day}</h3>
                                <p className="text-gray-400 mb-4">{day.description}</p>
                                <div className="space-y-3">
                                    {(day.places || []).map((place, pIndex) => (
                                        <div key={pIndex} className="p-3 bg-gray-800 rounded-md flex items-center gap-3">
                                            <MapPin className="w-5 h-5 text-blue-400"/>
                                            <div>
                                                <p className="font-semibold">{place.name}</p>
                                                <p className="text-sm text-gray-500">{place.address}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
                 {activeTab === 'about' && (
                    <div className="space-y-4 text-gray-300">
                         <h2 className="text-2xl font-bold mb-4 text-white">About this Trip</h2>
                        <p>{trip.description}</p>
                        <div className="flex items-center gap-4">
                            <div className="flex items-center gap-2"><Calendar className="w-5 h-5 text-blue-400"/><span>{trip.duration_days} Days</span></div>
                        </div>
                    </div>
                )}
                {activeTab === 'photos' && (
                     <div>
                        <h2 className="text-2xl font-bold mb-4">Photos</h2>
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                            {(trip.images || []).map((image, index) => (
                                <img key={index} src={image} alt={`Trip photo ${index + 1}`} className="w-full h-auto object-cover rounded-lg"/>
                            ))}
                             {(!trip.images || trip.images.length === 0) && <p>No photos for this trip yet.</p>}
                        </div>
                    </div>
                )}
                {activeTab === 'steal' && (
                     <div className="text-center p-8 bg-gray-900 rounded-lg">
                        <Infinity className="w-12 h-12 mx-auto text-purple-400 mb-4"/>
                        <h2 className="text-2xl font-bold mb-2">Make it Yours</h2>
                        <p className="text-gray-400 mb-6">Customize this trip to match your style and budget.</p>
                        <Button onClick={() => stealMutation.mutate()} disabled={stealMutation.isPending}>
                            {stealMutation.isPending ? 'Recording...' : 'Steal this Trip'}
                        </Button>
                    </div>
                )}
                {activeTab === 'comments' && (
                    <div className="text-center p-8 bg-gray-900 rounded-lg">
                         <h2 className="text-2xl font-bold mb-4">Comments</h2>
                        <p className="text-gray-500">Coming soon!</p>
                    </div>
                )}
            </div>
        </div>
    </div>
  );
}
