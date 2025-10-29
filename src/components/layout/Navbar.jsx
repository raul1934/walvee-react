
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Menu, Bell, Search } from "lucide-react";
import UserAvatar from "../common/UserAvatar";
import logo from "@/assets/logo.png";

import { useAuth } from "@/hooks/useAuth";
import { useGlobalSearch } from "../search/useGlobalSearch";
import SearchOverlay from "../search/SearchOverlay";
import PlaceModal from "../city/PlaceModal";

export default function Navbar({ onMenuClick }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [selectedPlace, setSelectedPlace] = useState(null);
  const [isPlaceModalOpen, setIsPlaceModalOpen] = useState(false);

  const {
    query,
    setQuery,
    results,
    isLoading,
    error,
    clearSearch,
    retrySearch
  } = useGlobalSearch();

  const handleSearchOpen = () => setIsSearchOpen(true);
  const handleSearchClose = () => {
    setIsSearchOpen(false);
    clearSearch();
  };

  const handlePlaceClick = (place) => {
    setSelectedPlace(place);
    setIsPlaceModalOpen(true);
  };

  const handleClosePlaceModal = () => {
    setIsPlaceModalOpen(false);
    setTimeout(() => setSelectedPlace(null), 300);
  };

  const handleLoginRedirect = () => {
    handleClosePlaceModal(); // Close any open modals
    handleSearchClose();
    navigate('/login');
  };

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-[60] bg-[#0D0D0D] border-b border-[#1F1F1F]">
        <nav className="relative h-16 px-5">
          <div className="h-full grid grid-cols-[auto_1fr_auto] items-center gap-4">
            
            {/* LEFT - Hamburger + Logo */}
            <div className="flex items-center gap-2">
              <button
                onClick={onMenuClick}
                className="w-10 h-10 flex items-center justify-center hover:opacity-80 transition-opacity cursor-pointer"
                aria-label="Menu"
              >
                <Menu className="w-[22px] h-[22px] text-white" />
              </button>
              
              <Link to={createPageUrl("Home")} className="flex items-center">
                 <img 
                    src={logo} 
                    alt="Walvee" 
                    className="h-8 w-auto"
                  />
              </Link>
            </div>

            {/* CENTER - Search Bar */}
            <div className="flex items-center justify-center">
              <button
                onClick={handleSearchOpen}
                className="w-full max-w-md flex items-center gap-3 bg-[#1A1B23] hover:bg-[#2A2B35] border border-[#2A2B35] rounded-xl px-4 py-2 transition-all"
              >
                <Search className="w-5 h-5 text-gray-400 shrink-0" />
                <span className="text-gray-400 text-sm">
                  Search for travelers, cities and trips...
                </span>
              </button>
            </div>

            {/* RIGHT - User Actions */}
            <div className="flex items-center gap-3">
              {user ? (
                <>
                  <button className="w-10 h-10 flex items-center justify-center hover:opacity-80 transition-opacity">
                    <Bell className="w-5 h-5 text-white" />
                  </button>

                  <Link to={`/profile/${user.username}`}>
                    <UserAvatar
                      src={user.photoURL}
                      name={user.displayName || user.email}
                      size="md"
                      email={user.email}
                    />
                  </Link>
                </>
              ) : (
                <button
                  onClick={() => navigate('/login')}
                  className="px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-lg hover:opacity-90 transition-opacity text-sm"
                >
                  Login
                </button>
              )}
            </div>
          </div>
        </nav>
      </header>

      <SearchOverlay
        isOpen={isSearchOpen}
        onClose={handleSearchClose}
        query={query}
        setQuery={setQuery}
        results={results}
        isLoading={isLoading}
        error={error}
        onRetry={retrySearch}
        onPlaceClick={handlePlaceClick}
        user={user}
        onLoginRedirect={handleLoginRedirect}
      />

      <PlaceModal
        place={selectedPlace}
        trip={null}
        isOpen={isPlaceModalOpen}
        onClose={handleClosePlaceModal}
        user={user}
        onLoginRedirect={handleLoginRedirect}
      />
    </>
  );
}
