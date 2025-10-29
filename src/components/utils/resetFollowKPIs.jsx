import { db, auth } from "@/firebase/config";
import { collection, query, where, getDocs, writeBatch, doc } from "firebase/firestore";

/**
 * Resets all follow-related KPIs for the currently authenticated user.
 * This function will:
 * 1. Find all "follow" records where the user is either the follower or the followee.
 * 2. Delete all these records in a batch operation.
 * 3. Reset the `metrics_following` and `metrics_followers` counters on the user's own document to 0.
 */
export async function resetFollowKPIs() {
  const currentUser = auth.currentUser;
  if (!currentUser) {
    console.error("[Reset] No user is authenticated. Aborting.");
    return { success: false, error: "User not authenticated" };
  }

  console.log("[Reset] Starting follow KPI reset for user:", currentUser.uid);

  try {
    const followsRef = collection(db, "follows");
    const asFollowerQuery = query(followsRef, where("follower_id", "==", currentUser.uid));
    const asFolloweeQuery = query(followsRef, where("followee_id", "==", currentUser.uid));

    // Get all documents to be deleted
    const [followerSnaps, followeeSnaps] = await Promise.all([
      getDocs(asFollowerQuery),
      getDocs(asFolloweeQuery),
    ]);

    const batch = writeBatch(db);
    let deletedCount = 0;

    followerSnaps.forEach(doc => {
      batch.delete(doc.ref);
      deletedCount++;
    });
    followeeSnaps.forEach(doc => {
      // Avoid trying to delete the same doc twice if a user follows themselves
      if (!followerSnaps.docs.some(d => d.id === doc.id)) {
        batch.delete(doc.ref);
        deletedCount++;
      }
    });

    console.log(`[Reset] Found ${deletedCount} follow records to delete.`);

    // Add the user KPI reset to the same batch
    const userRef = doc(db, "users", currentUser.uid);
    batch.update(userRef, {
      metrics_following: 0,
      metrics_followers: 0
    });

    // Commit the batch
    await batch.commit();
    
    console.log("[Reset] ✅ Follow KPIs reset complete. All records deleted and counters are zeroed.");

    return {
      success: true,
      deletedRecords: deletedCount
    };
  } catch (error) {
    console.error("[Reset] ❌ Error resetting follow KPIs:", error);
    return {
      success: false,
      error: error.message
    };
  }
}

// Expose to window for manual execution during development
if (typeof window !== 'undefined') {
  window.resetFollowKPIs = resetFollowKPIs;
  console.log("[Reset] DEV ONLY: Run `window.resetFollowKPIs()` in the console to reset all follow data for the current user.");
}
