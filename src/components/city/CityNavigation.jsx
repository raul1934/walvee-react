
import React from "react";
import { Link } from "react-router-dom";

// Helper function to generate the link for each tab
const getLink = (tab, cityName) => {
  const params = new URLSearchParams();
  if (cityName) {
    params.set("city", cityName);
  }
  // No need to set the 'tab' param for 'all', as it's the default
  if (tab !== "all") {
    params.set("tab", tab);
  }
  return `?${params.toString()}`;
};

const NavLink = ({ to, isActive, children, onClick }) => (
  <Link
    to={to}
    onClick={onClick}
    className={`py-3 px-4 text-sm font-medium text-center transition-all duration-300 ease-in-out ${
      isActive
        ? "border-b-2 border-white text-white"
        : "text-gray-400 hover:text-white"
    }`}
  >
    {children}
  </Link>
);

export default function CityNavigation({ activeTab, onTabChange, cityName }) {
  const tabs = ["all", "places", "locals", "favorites"];

  // Correct implementation:
  // The `onTabChange` function is now wrapped in an arrow function `() => onTabChange(tab)`
  // inside the `onClick` handler. This ensures that the state update only happens
  // when a user actually CLICKS a tab, not during the rendering process.
  // This breaks the infinite loop.

  return (
    <div className="border-b border-gray-700">
      <nav className="container mx-auto -mb-px flex justify-start" aria-label="Tabs">
        {tabs.map((tab) => (
          <NavLink
            key={tab}
            to={getLink(tab, cityName)}
            isActive={activeTab === tab}
            onClick={() => onTabChange(tab)} // This is the fix!
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
