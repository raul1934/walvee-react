/**
 * Mocks the generation of travel tips for a specific day.
 * The original implementation called an AI service which is no longer available.
 * This function now returns a simple, static object to ensure compatibility with components that use it.
 * @param {object} dayData - The data for a specific day in the itinerary.
 * @param {string} destination - The trip's destination.
 * @returns {Promise<object>} A promise that resolves to a static tips object.
 */
export async function generateDayTips(dayData, destination) {
  // AI functionality is disabled. Returning a default object.
  // This prevents breaking the UI while allowing for future re-implementation.
  return Promise.resolve({
    morning: "Start your day with a local coffee to feel the city's morning vibe.",
    afternoon: "Explore the main attractions, but don't be afraid to wander off the beaten path.",
    evening: "Enjoy a relaxing dinner at a restaurant recommended by locals."
  });
}

/**
 * Iterates through a trip itinerary and applies the static tips to each day.
 * @param {Array} itinerary - The list of days in the trip.
 * @param {string} destination - The trip's destination.
 * @returns {Promise<Array>} The itinerary with mocked tips added to each day.
 */
export async function generateTripTips(itinerary, destination) {
  if (!itinerary) return [];

  const enrichedItinerary = await Promise.all(
    itinerary.map(async (day) => {
      const tips = await generateDayTips(day, destination);
      return { ...day, ...tips };
    })
  );

  return enrichedItinerary;
}

/**
 * Checks if a day's places have changed, which would have originally triggered a regeneration of tips.
 * This logic is kept for potential future use when AI features are restored.
 * @param {object} oldDay - The previous state of the day.
 * @param {object} newDay - The new state of the day.
 * @returns {boolean} True if the places have changed, false otherwise.
 */
export function dayNeedsRegeneration(oldDay, newDay) {
  if (!oldDay || !newDay) return true;
  
  const oldPlaces = oldDay.places || [];
  const newPlaces = newDay.places || [];
  
  if (oldPlaces.length !== newPlaces.length) return true;

  const oldPlaceIds = oldPlaces.map(p => p.place_id || p.name).join();
  const newPlaceIds = newPlaces.map(p => p.place_id || p.name).join();
  
  return oldPlaceIds !== newPlaceIds;
}
