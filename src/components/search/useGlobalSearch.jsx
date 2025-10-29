import { useState, useCallback, useRef, useEffect } from 'react';
import { db, auth } from '@/firebase/config'; // Firebase config
import { collection, getDocs } from "firebase/firestore";

const GOOGLE_MAPS_API_KEY = "AIzaSyBYLf9H7ZYfGU5fZa2Fr6XfA9ZkBmJHTb4"; // This should be in an env file

export function useGlobalSearch(cityContext = null) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState({
    cities: [],
    trips: [],
    places: [],
    travelers: []
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [googleMapsLoaded, setGoogleMapsLoaded] = useState(false);
  
  const searchTimeoutRef = useRef(null);
  const abortControllerRef = useRef(null);

  // Normalize string for searching
  const normalizeString = (str) => {
    if (!str) return '';
    return str.toString().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
  };

  // Effect to load Google Maps API script
  useEffect(() => {
    if (window.google?.maps?.places) {
      setGoogleMapsLoaded(true);
      return;
    }
    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${GOOGLE_MAPS_API_KEY}&libraries=places`;
    script.async = true;
    script.defer = true;
    script.onload = () => setGoogleMapsLoaded(true);
    script.onerror = () => console.error('Error loading Google Maps API');
    document.head.appendChild(script);
  }, []);

  // Search function for Google Places
  const searchGooglePlaces = useCallback(async (searchQuery) => {
    if (!googleMapsLoaded) return [];

    const finalQuery = cityContext ? `${searchQuery} in ${cityContext}` : searchQuery;
    return new Promise((resolve) => {
      const service = new window.google.maps.places.PlacesService(document.createElement('div'));
      service.textSearch({ query: finalQuery }, (places, status) => {
        if (status === window.google.maps.places.PlacesServiceStatus.OK && places) {
          resolve(places.map(p => ({ ...p, source: 'google' })));
        } else {
          resolve([]);
        }
      });
    });
  }, [googleMapsLoaded, cityContext]);

  // Main search function
  const search = useCallback(async (searchQuery) => {
    if (!searchQuery || searchQuery.trim().length < 2) {
      setResults({ cities: [], trips: [], places: [], travelers: [] });
      return;
    }

    if (abortControllerRef.current) abortControllerRef.current.abort();
    abortControllerRef.current = new AbortController();
    const { signal } = abortControllerRef.current;

    setIsLoading(true);
    setError(null);

    try {
      const normalizedQuery = normalizeString(searchQuery);
      const isAuthenticated = !!auth.currentUser;

      const [tripsSnapshot, usersSnapshot, googlePlaces] = await Promise.all([
        getDocs(collection(db, "trips")).catch(() => ({ docs: [] })), // Fetch trips
        isAuthenticated ? getDocs(collection(db, "users")).catch(() => ({ docs: [] })) : Promise.resolve({ docs: [] }), // Fetch users if authenticated
        searchGooglePlaces(searchQuery).catch(() => []) // Fetch places from Google
      ]);

      if (signal.aborted) return;

      const allTrips = tripsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      const allUsers = usersSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

      // Search travelers
      const travelers = allUsers.filter(user => {
        const name = normalizeString(user.preferred_name || user.full_name);
        const email = normalizeString(user.email);
        return name.includes(normalizedQuery) || email.includes(normalizedQuery);
      }).slice(0, 10);

      // Search trips
      const trips = allTrips.filter(trip => {
        const title = normalizeString(trip.title);
        const description = normalizeString(trip.description);
        const destination = normalizeString(trip.destination);
        return title.includes(normalizedQuery) || description.includes(normalizedQuery) || destination.includes(normalizedQuery);
      }).slice(0, 10);

      // Search cities from trips
      const cityMap = new Map();
      allTrips.forEach(trip => {
        if (trip.destination && normalizeString(trip.destination).includes(normalizedQuery)) {
          if (!cityMap.has(trip.destination)) {
            cityMap.set(trip.destination, { name: trip.destination, tripsCount: 0, image: trip.images?.[0] || trip.image_url });
          }
          cityMap.get(trip.destination).tripsCount++;
        }
      });
      const cities = Array.from(cityMap.values()).sort((a, b) => b.tripsCount - a.tripsCount).slice(0, 10);

      // Search places from trips and Google
      const placeMap = new Map();
      allTrips.forEach(trip => {
        trip.itinerary?.forEach(day => {
          day.places?.forEach(place => {
            if (normalizeString(place.name).includes(normalizedQuery)) {
              const key = place.place_id || place.name;
              if (!placeMap.has(key)) {
                placeMap.set(key, { ...place, mentions: 0, source: 'trips' });
              }
              placeMap.get(key).mentions++;
            }
          });
        });
      });

      googlePlaces.forEach(place => {
        const key = place.place_id || place.name;
        if (!placeMap.has(key)) {
          placeMap.set(key, place);
        }
      });
      const places = Array.from(placeMap.values()).sort((a, b) => (b.mentions || 0) - (a.mentions || 0)).slice(0, 15);

      setResults({ cities, trips, places, travelers });

    } catch (err) {
      if (err.name !== 'AbortError') {
        setError('Search failed. Please try again.');
        console.error("Search error:", err);
      }
    } finally {
      setIsLoading(false);
    }
  }, [googleMapsLoaded, cityContext, searchGooglePlaces]);

  // Debounced search trigger
  useEffect(() => {
    if (query.trim().length < 2) {
      setResults({ cities: [], trips: [], places: [], travelers: [] });
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    const timeoutId = setTimeout(() => search(query), 300);
    return () => clearTimeout(timeoutId);
  }, [query, search]);

  const clearSearch = useCallback(() => {
    setQuery('');
    setResults({ cities: [], trips: [], places: [], travelers: [] });
    setError(null);
  }, []);

  const retrySearch = useCallback(() => {
    search(query);
  }, [query, search]);

  return {
    query,
    setQuery,
    results,
    isLoading,
    error,
    totalResults: results.cities.length + results.trips.length + results.places.length + results.travelers.length,
    clearSearch,
    retrySearch,
  };
}
