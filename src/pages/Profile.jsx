import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useParams } from "react-router-dom";
import { MapPin, Calendar } from "lucide-react";
import { format } from "date-fns";
import { useAuth } from "@/hooks/useAuth";
import {
  getUserProfileByUsername,
  getUserTrips,
  getUserFavorites,
  getFollowStatus,
  followUser,
  unfollowUser,
} from "@/firebase/api";
import UserAvatar from "@/components/common/UserAvatar";
import TripCard from "@/components/home/TripCard";
import FavoriteCard from "@/components/profile/FavoriteCard";
import { Button } from "@/components/ui/button";

const Loader = () => (
  <div className="flex justify-center items-center h-screen bg-[#0A0B0F]">
    <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent" />
  </div>
);

export default function Profile() {
  const { username } = useParams();
  const { user: currentUser } = useAuth();
  const queryClient = useQueryClient();

  const { data: profileUser, isLoading: isLoadingUser } = useQuery({
    queryKey: ["userProfile", username],
    queryFn: () => getUserProfileByUsername(username),
  });

  const isOwnProfile = currentUser?.uid === profileUser?.id;

  const { data: isFollowing, isLoading: isLoadingFollowStatus } = useQuery({
    queryKey: ["followStatus", currentUser?.uid, profileUser?.id],
    queryFn: () => getFollowStatus(currentUser?.uid, profileUser?.id),
    enabled: !!currentUser?.uid && !!profileUser?.id && !isOwnProfile,
  });

  const { data: trips = [], isLoading: isLoadingTrips } = useQuery({
    queryKey: ["userTrips", profileUser?.id],
    queryFn: () => getUserTrips(profileUser?.id),
    enabled: !!profileUser?.id,
  });

  const { data: favorites = [], isLoading: isLoadingFavorites } = useQuery({
    queryKey: ["userFavorites", profileUser?.id],
    queryFn: () => getUserFavorites(profileUser?.id),
    enabled: !!profileUser?.id,
  });

  const followMutation = useMutation({
    mutationFn: () => followUser(currentUser.uid, currentUser, profileUser),
    onSuccess: () => {
      queryClient.invalidateQueries(["followStatus", currentUser.uid, profileUser.id]);
      queryClient.invalidateQueries(["userProfile", username]);
    },
  });

  const unfollowMutation = useMutation({
    mutationFn: () => unfollowUser(currentUser.uid, profileUser.id),
    onSuccess: () => {
      queryClient.invalidateQueries(["followStatus", currentUser.uid, profileUser.id]);
      queryClient.invalidateQueries(["userProfile", username]);
    },
  });

  const [activeView, setActiveView] = useState("trips");

  if (isLoadingUser) return <Loader />;
  if (!profileUser) return <div className="text-white text-center pt-20">User not found.</div>;

  // Handle date formatting safely
  const joinDate = profileUser.createdAt?.toDate ? format(profileUser.createdAt.toDate(), "MMM yyyy") : "N/A";

  return (
    <div className="min-h-screen bg-[#0A0B0F] pt-16 text-white">
      <aside className="hidden lg:block fixed left-0 top-16 w-96 h-[calc(100vh-4rem)] p-6">
        <div className="bg-[#1A1B23] rounded-2xl p-5 border border-[#2A2B35]">
          <UserAvatar src={profileUser.photoURL} name={profileUser.displayName} size="lg" className="mx-auto mb-4" />
          <h1 className="text-xl font-bold text-center">{profileUser.displayName}</h1>
          <p className="text-sm text-gray-400 text-center mb-4">@{profileUser.username}</p>
          <p className="text-xs text-center text-gray-500 mb-4">{profileUser.bio}</p>

          <div className="flex justify-around text-center mb-4">
            <div><div className="font-bold">{trips.length}</div><div className="text-xs">Trips</div></div>
            <div><div className="font-bold">{profileUser.followers?.length || 0}</div><div className="text-xs">Followers</div></div>
            <div><div className="font-bold">{profileUser.following?.length || 0}</div><div className="text-xs">Following</div></div>
          </div>

          <div className="space-y-2 text-sm">
            {profileUser.location && <div className="flex items-center gap-2"><MapPin size={16} /> {profileUser.location}</div>}
            <div className="flex items-center gap-2"><Calendar size={16} /> Joined {joinDate}</div>
          </div>

          {!isOwnProfile && currentUser && !isLoadingFollowStatus && (
            isFollowing ? (
              <Button onClick={() => unfollowMutation.mutate()} variant="secondary" className="w-full mt-4">Unfollow</Button>
            ) : (
              <Button onClick={() => followMutation.mutate()} className="w-full mt-4">Follow</Button>
            )
          )}
        </div>
      </aside>

      <main className="lg:ml-96 p-6">
        <div className="flex gap-4 border-b border-gray-700 mb-6">
          <button onClick={() => setActiveView("trips")} className={`pb-2 ${activeView === "trips" ? "border-b-2 border-blue-500" : ""}`}>Trips</button>
          <button onClick={() => setActiveView("favorites")} className={`pb-2 ${activeView === "favorites" ? "border-b-2 border-blue-500" : ""}`}>Favorites</button>
        </div>

        {activeView === "trips" && (
          isLoadingTrips ? <Loader /> : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {trips.map((trip) => <TripCard key={trip.id} trip={trip} />)}
            </div>
          )
        )}

        {activeView === "favorites" && (
          isLoadingFavorites ? <Loader /> : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {favorites.map((fav) => <FavoriteCard key={fav.id} favorite={fav} />)}
            </div>
          )
        )}
      </main>
    </div>
  );
}
