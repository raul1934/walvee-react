import React from "react";
import { Link } from "react-router-dom";
import { MapPin } from "lucide-react";
import UserAvatar from "../common/UserAvatar";

export default function UserListItem({ user }) {
  return (
    <Link
      to={`/u/${user.username}`}
      className="bg-[#1A1B23] rounded-xl p-4 border border-[#2A2B35] hover:border-blue-500/30 transition-all block"
    >
      <div className="flex items-start gap-3">
        <UserAvatar
          src={user.photoURL}
          name={user.displayName}
          size="md"
        />
        
        <div className="flex-1 min-w-0">
          <h4 className="font-semibold text-white truncate hover:text-blue-400 transition-colors">
            {user.displayName || 'Traveler'}
          </h4>
          
          {user.bio && (
            <p className="text-sm text-gray-400 line-clamp-2 mt-1">
              {user.bio}
            </p>
          )}
          
          {user.location && (
            <div className="flex items-center gap-1.5 text-xs text-gray-500 mt-2">
              <MapPin className="w-3 h-3 shrink-0" />
              <span className="truncate">
                {user.location}
              </span>
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}
