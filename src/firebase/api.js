
import { db, storage, auth, googleProvider } from "./config";
import {
  doc,
  getDoc,
  updateDoc,
  collection,
  query,
  where,
  getDocs,
  orderBy,
  setDoc,
  deleteDoc,
  increment,
} from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { signInWithPopup } from "firebase/auth";

export const signInWithGoogle = async () => {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    const user = result.user;

    const userDocRef = doc(db, "users", user.uid);
    const userDoc = await getDoc(userDocRef);

    if (!userDoc.exists()) {
      await setDoc(userDocRef, {
        uid: user.uid,
        displayName: user.displayName,
        email: user.email,
        photoURL: user.photoURL,
        onboarding_completed: false,
        createdAt: new Date(),
      });
    }

    const updatedUserDoc = await getDoc(userDocRef);
    return { id: updatedUserDoc.id, ...updatedUserDoc.data() };
  } catch (error) {
    console.error("Login failed:", error);
    if (error.code === 'auth/popup-closed-by-user') {
      return null; // Don't throw an error, just return null
    }
    if (error.code === 'auth/unauthorized-domain') {
      alert(
        'This application domain is not authorized for Google sign-in. \n\n' +
        'Please add the following domain to your Firebase project\'s authorized domains list:\n\n' +
        window.location.hostname
      );
    }
    throw error;
  }
};

// --- User Profile Functions ---

export const getUserProfile = async (userId) => {
  if (!userId) return null;
  const userDocRef = doc(db, "users", userId);
  const userDoc = await getDoc(userDocRef);
  return userDoc.exists() ? { id: userDoc.id, ...userDoc.data() } : null;
};

export const getUserProfileByUsername = async (username) => {
  const usersRef = collection(db, "users");
  const q = query(usersRef, where("username", "==", username));
  const snapshot = await getDocs(q);
  if (snapshot.empty) {
    return null;
  }
  const userDoc = snapshot.docs[0];
  return { id: userDoc.id, ...userDoc.data() };
};

export const updateUserProfile = async (userId, data) => {
  const userDocRef = doc(db, "users", userId);
  return await updateDoc(userDocRef, data);
};

export const uploadAvatar = async (userId, file) => {
  if (!userId || !file) throw new Error("User ID and file are required.");
  const storageRef = ref(storage, `avatars/${userId}/${file.name}`);
  const snapshot = await uploadBytes(storageRef, file);
  const downloadURL = await getDownloadURL(snapshot.ref);
  return downloadURL;
};

// --- Trip Functions ---

export const getAllTrips = async () => {
    const tripsCollection = collection(db, "trips");
    const q = query(tripsCollection, orderBy("createdAt", "desc"));
    const querySnapshot = await getDocs(q);
    const allTrips = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    
    // Fisher-Yates shuffle
    for (let i = allTrips.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [allTrips[i], allTrips[j]] = [allTrips[j], allTrips[i]];
    }
    
    return allTrips;
};

export const getTrip = async (tripId) => {
    if (!tripId) return null;
    const tripDocRef = doc(db, "trips", tripId);
    const tripDoc = await getDoc(tripDocRef);
    return tripDoc.exists() ? { id: tripDoc.id, ...tripDoc.data() } : null;
};

export const getUserTrips = async (userId) => {
  if (!userId) return [];
  const tripsRef = collection(db, "trips");
  const q = query(
    tripsRef,
    where("authorId", "==", userId),
    orderBy("createdAt", "desc")
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
};

export const getTripsByCity = async (cityName) => {
    if (!cityName) return [];

    const tripsRef = collection(db, "trips");
    const q = query(tripsRef, orderBy("likes", "desc"));
    const querySnapshot = await getDocs(q);
    const allTripsFromDb = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

    const normalizedCityName = cityName.toLowerCase().trim();
    const cityNameOnly = normalizedCityName.split(',')[0].trim();

    const filtered = allTripsFromDb.filter(trip => {
      const destination = trip.destination?.toLowerCase().trim() || '';
      const destinationCity = destination.split(',')[0].trim();

      if (destinationCity === cityNameOnly || destination === normalizedCityName) {
        return true;
      }

      const locations = trip.locations?.map(loc => loc.toLowerCase().trim()) || [];
      return locations.some(loc => {
        const locCity = loc.split(',')[0].trim();
        return locCity === cityNameOnly || loc === normalizedCityName;
      });
    });

    return filtered;
};

// --- Like Functions ---

export const getUserLikes = async (userId) => {
    if (!userId) return [];
    const likesCollection = collection(db, "likes");
    const q = query(likesCollection, where("liker_id", "==", userId));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => doc.data().trip_id);
};

export const getTripLikeStatus = async (userId, tripId) => {
    if (!userId || !tripId) return null;
    const likeQuery = query(
        collection(db, "trip_likes"),
        where("liker_id", "==", userId),
        where("trip_id", "==", tripId)
    );
    const snapshot = await getDocs(likeQuery);
    if (snapshot.empty) return null;
    const likeDoc = snapshot.docs[0];
    return { id: likeDoc.id, ...likeDoc.data() };
};

export const likeTrip = async (userId, tripId, ownerId) => {
    if (!userId || !tripId) throw new Error("User and trip ID are required.");
    const likeDocRef = doc(collection(db, "trip_likes"));
    await setDoc(likeDocRef, { 
        liker_id: userId, 
        trip_id: tripId, 
        trip_owner_id: ownerId,
        createdAt: new Date(),
    });
    const tripDocRef = doc(db, "trips", tripId);
    await updateDoc(tripDocRef, { likes: increment(1) });
    return { id: likeDocRef.id };
};

export const unlikeTrip = async (tripId, likeId) => {
    if (!likeId) throw new Error("Like ID is required.");
    const likeDocRef = doc(db, "trip_likes", likeId);
    await deleteDoc(likeDocRef);
    const tripDocRef = doc(db, "trips", tripId);
    await updateDoc(tripDocRef, { likes: increment(-1) });
};

// --- Favorites Functions ---

export const getUserFavorites = async (userId) => {
  if (!userId) return [];
  const favsRef = collection(db, "users", userId, "favorites");
  const snapshot = await getDocs(favsRef);
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
};

// --- Follow/Unfollow Functions ---

export const getFollowStatus = async (currentUserId, profileUserId) => {
  if (!currentUserId || !profileUserId) return false;
  const followDoc = await getDoc(
    doc(db, "users", currentUserId, "following", profileUserId)
  );
  return followDoc.exists();
};

export const followUser = async (currentUserId, currentUser, profileUser) => {
  await setDoc(doc(db, "users", currentUserId, "following", profileUser.id), {
    userId: profileUser.id,
    username: profileUser.username,
    photoURL: profileUser.photoURL || "",
  });
  await setDoc(doc(db, "users", profileUser.id, "followers", currentUserId), {
    userId: currentUserId,
    username: currentUser.displayName,
    photoURL: currentUser.photoURL || "",
  });
};

export const unfollowUser = async (currentUserId, profileUserId) => {
  await deleteDoc(doc(db, "users", currentUserId, "following", profileUserId));
  await deleteDoc(doc(db, "users", profileUserId, "followers", currentUserId));
};

// --- Derivations ---
export const createTripDerivation = async (tripId, ownerId) => {
    if (!tripId || !ownerId) throw new Error("Trip and owner ID are required.");
    // This is a placeholder as the original logic was incomplete.
    console.log(`User wants to "steal" trip ${tripId} from ${ownerId}.`);
    return { success: true, message: "Your interest has been recorded." };
};
