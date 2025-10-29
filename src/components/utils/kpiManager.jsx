import { db } from "@/firebase/config";
import { doc, getDoc, updateDoc, increment } from "firebase/firestore";

/**
 * Atomically updates user KPI counters in Firestore.
 * @param {string} userId - The ID of the user to update.
 * @param {object} changes - An object with keys like `followers`, `following`, `trips` and numeric values to increment/decrement by.
 */
export async function updateUserKPIs(userId, changes) {
  if (!userId) {
    console.warn('[KPIs] No userId provided for update.');
    return false;
  }

  try {
    const userRef = doc(db, "users", userId);
    const updates = {};

    if (changes.followers) updates.metrics_followers = increment(changes.followers);
    if (changes.following) updates.metrics_following = increment(changes.following);
    if (changes.trips) updates.metrics_my_trips = increment(changes.trips);

    if (Object.keys(updates).length > 0) {
      await updateDoc(userRef, updates);
    }
    
    return true;
  } catch (error) {
    console.error('[KPIs] Failed to update user KPIs (non-critical):', { userId, error: error.message });
    return false;
  }
}

/**
 * Atomically updates trip KPI counters in Firestore.
 * @param {string} tripId - The ID of the trip to update.
 * @param {object} changes - An object with keys like `likes`, `steals`, `shares` and numeric values to increment/decrement by.
 */
export async function updateTripKPIs(tripId, changes) {
  if (!tripId) {
    console.warn('[KPIs] No tripId provided for update.');
    return false;
  }

  try {
    const tripRef = doc(db, "trips", tripId);
    const updates = {};

    if (changes.likes) updates.likes = increment(changes.likes);
    if (changes.steals) updates.steals = increment(changes.steals);
    if (changes.shares) updates.shares = increment(changes.shares);

    if (Object.keys(updates).length > 0) {
      await updateDoc(tripRef, updates);
    }

    return true;
  } catch (error) {
    console.error('[KPIs] Failed to update trip KPIs (non-critical):', { tripId, error: error.message });
    return false;
  }
}

/**
 * Fetches user KPIs from Firestore.
 * @param {string} userId - The ID of the user.
 * @returns {object} An object with user KPIs, or defaults if not found.
 */
export async function fetchUserKPIs(userId) {
  const defaults = { metrics_followers: 0, metrics_following: 0, metrics_my_trips: 0 };
  if (!userId) return defaults;

  try {
    const userRef = doc(db, "users", userId);
    const userSnap = await getDoc(userRef);

    if (!userSnap.exists()) return defaults;
    
    const data = userSnap.data();
    return {
      metrics_followers: data.metrics_followers || 0,
      metrics_following: data.metrics_following || 0,
      metrics_my_trips: data.metrics_my_trips || 0,
    };
  } catch (error) {
    console.error('[KPIs] Failed to fetch user KPIs (non-critical):', { userId, error: error.message });
    return defaults;
  }
}

/**
 * Fetches trip KPIs from Firestore.
 * @param {string} tripId - The ID of the trip.
 * @returns {object} An object with trip KPIs, or defaults if not found.
 */
export async function fetchTripKPIs(tripId) {
  const defaults = { likes: 0, steals: 0, shares: 0 };
  if (!tripId) return defaults;

  try {
    const tripRef = doc(db, "trips", tripId);
    const tripSnap = await getDoc(tripRef);

    if (!tripSnap.exists()) return defaults;

    const data = tripSnap.data();
    return {
      likes: data.likes || 0,
      steals: data.steals || 0,
      shares: data.shares || 0,
    };
  } catch (error) {
    console.error('[KPIs] Failed to fetch trip KPIs (non-critical):', { tripId, error: error.message });
    return defaults;
  }
}
