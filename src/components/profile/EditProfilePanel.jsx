
import React, { useState, useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { getAuth, updateProfile } from "firebase/auth";
import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { getFirestore, doc, updateDoc } from "firebase/firestore";
import { app } from "@/firebase/config";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Camera, MapPin, Search, X } from "lucide-react";
import UserAvatar from "../common/UserAvatar";

const GOOGLE_MAPS_API_KEY = "AIzaSyBYLf9H7ZYfGU5fZa2Fr6XfA9ZkBmJHTb4";
const MAX_BIO_LENGTH = 200;

const auth = getAuth(app);
const storage = getStorage(app);
const db = getFirestore(app);

export default function EditProfilePanel({ user, onClose, onSave }) {
  const queryClient = useQueryClient();
  const autocompleteService = useRef(null);
  const fileInputRef = useRef(null);
  
  const [loading, setLoading] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [locationQuery, setLocationQuery] = useState("");
  const [locationSuggestions, setLocationSuggestions] = useState([]);
  
  const [formData, setFormData] = useState({
    displayName: user?.displayName || "",
    bio: user?.bio || "",
    instagram: user?.instagram || "",
    city: user?.city || "",
    country: user?.country || "",
    photoURL: user?.photoURL || ""
  });

  useEffect(() => {
    if (user?.city && user?.country) {
      setLocationQuery(`${user.city}, ${user.country}`);
    }
  }, [user]);

  // Google Maps script loading effect...
  useEffect(() => {
    if (window.google) return;
    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${GOOGLE_MAPS_API_KEY}&libraries=places`;
    script.async = true;
    script.defer = true;
    document.head.appendChild(script);
    return () => {
      if (document.head.contains(script)) {
        document.head.removeChild(script);
      }
    };
  }, []);
  
  useEffect(() => {
    if (window.google?.maps?.places && !autocompleteService.current) {
      autocompleteService.current = new window.google.maps.places.AutocompleteService();
    }
  }, []);

  const handleLocationSearch = (query) => {
    setLocationQuery(query);
    if (!query || !autocompleteService.current) {
      setLocationSuggestions([]);
      return;
    }
    autocompleteService.current.getPlacePredictions({ input: query, types: ['(cities)'] }, (predictions, status) => {
      if (status === window.google.maps.places.PlacesServiceStatus.OK && predictions) {
        setLocationSuggestions(predictions);
      } else {
        setLocationSuggestions([]);
      }
    });
  };

  const handleLocationSelect = (prediction) => {
    const terms = prediction.terms;
    const city = terms.length > 0 ? terms[0].value : "";
    const country = terms.length > 1 ? terms[terms.length - 1].value : "";
    setFormData(prev => ({ ...prev, city, country }));
    setLocationQuery(prediction.description);
    setLocationSuggestions([]);
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    if (!file.type.startsWith('image/')) {
      alert('Please select an image file');
      return;
    }
    if (file.size > 5 * 1024 * 1024) { // 5MB limit
      alert('Image size must be less than 5MB');
      return;
    }

    setUploadingPhoto(true);
    try {
      // Create a unique path for the new profile picture
      const filePath = `profile_pictures/${user.uid}/${Date.now()}_${file.name}`;
      const storageRef = ref(storage, filePath);

      // Upload the file
      const snapshot = await uploadBytes(storageRef, file);
      
      // Get the public URL
      const downloadURL = await getDownloadURL(snapshot.ref);

      setFormData(prev => ({ ...prev, photoURL: downloadURL }));
    } catch (error) {
      console.error("Error uploading photo:", error);
      alert("Failed to upload photo. Please try again.");
    } finally {
      setUploadingPhoto(false);
    }
  };
  
    const handleInstagramChange = (e) => {
    let value = e.target.value;
    if (value.startsWith('@')) {
      value = value.substring(1);
    }
    value = value.replace(/[^a-zA-Z0-9._]/g, '');
    setFormData({...formData, instagram: value});
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      alert("You must be logged in to update your profile.");
      return;
    }
    if (!formData.displayName.trim()) {
      alert("Please enter your preferred name");
      return;
    }

    setLoading(true);
    try {
      // 1. Prepare data for Firestore and Auth
      const firestoreUpdateData = {
        displayName: formData.displayName.trim(),
        bio: formData.bio.trim(),
        instagram: formData.instagram.trim(),
        city: formData.city.trim(),
        country: formData.country.trim(),
        photoURL: formData.photoURL,
      };

      const authUpdateData = {
        displayName: formData.displayName.trim(),
        photoURL: formData.photoURL,
      };

      // 2. Update Firestore document
      const userDocRef = doc(db, "users", user.uid);
      await updateDoc(userDocRef, firestoreUpdateData);

      // 3. Update Firebase Auth profile
      if (auth.currentUser) {
        await updateProfile(auth.currentUser, authUpdateData);
      }
      
      // 4. Invalidate queries to refetch data
      await queryClient.invalidateQueries({ queryKey: ['profileUser', user.uid] });
      await queryClient.invalidateQueries({ queryKey: ['currentUser'] });
      
      onSave();
    } catch (error) {
      console.error("Error updating profile:", error);
      alert("Failed to update profile. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* The JSX remains largely the same, but bound to new state properties */}
      <div className="h-full flex flex-col bg-[#0A0B0F]">
        <div className="flex items-center justify-between px-6 py-3.5 border-b border-[#2A2B35] bg-[#0A0B0F]">
          <h2 className="text-lg font-bold text-white">Edit Profile</h2>
          <Button variant="ghost" size="icon" onClick={onClose} className="text-gray-400 hover:text-white hover:bg-[#1A1B23] h-8 w-8">
            <X className="w-4 h-4" />
          </Button>
        </div>
        <div className="flex-1 px-6 py-6 overflow-y-auto walvee-scroll">
          <div className="max-w-2xl mx-auto">
            <form onSubmit={handleSubmit} className="space-y-6">
              
              {/* Profile Photo - Binds to formData.photoURL */}
              <div className="flex items-center gap-4">
                 <div className="relative">
                  <UserAvatar
                    src={formData.photoURL}
                    name={formData.displayName}
                    size="xl"
                  />
                  <button type="button" onClick={() => fileInputRef.current?.click()} disabled={uploadingPhoto} className="absolute bottom-0 right-0 w-10 h-10 bg-blue-600 hover:bg-blue-700 rounded-full flex items-center justify-center transition-colors border-2 border-[#0A0B0F] shadow-lg">
                    {uploadingPhoto ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Camera className="w-4 h-4 text-white" />}
                  </button>
                  <input ref={fileInputRef} type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                </div>
                 <div className="flex-1">
                  <p className="text-sm text-gray-300 font-medium">Upload a new profile photo</p>
                  <p className="text-xs text-gray-500">JPG, PNG or GIF. Max size 5MB</p>
                </div>
              </div>

              {/* Personal Info - Binds to formData.displayName */}
              <div>
                  <Label htmlFor="preferred_name" className="text-gray-300 mb-2 block text-sm">Preferred Name <span className="text-red-400">*</span></Label>
                  <Input id="preferred_name" value={formData.displayName} onChange={(e) => setFormData({...formData, displayName: e.target.value})} placeholder="John" className="bg-[#1A1B23] border-[#2A2B35] text-white h-11 text-sm" required />
              </div>

              {/* About You - Binds to formData.bio and formData.instagram */}
              <div>
                  <Label htmlFor="bio" className="text-gray-300 mb-2 block text-sm">Bio</Label>
                  <Textarea id="bio" value={formData.bio} onChange={(e) => { if (e.target.value.length <= MAX_BIO_LENGTH) setFormData({...formData, bio: e.target.value}) }} placeholder="Tell other travelers about yourself..." className="bg-[#1A1B23] border-[#2A2B35] text-white h-28 resize-none text-sm" maxLength={MAX_BIO_LENGTH} />
                  <p className="text-xs text-gray-500 mt-1.5 text-right">{formData.bio.length}/{MAX_BIO_LENGTH} characters</p>
              </div>
              <div>
                <Label htmlFor="instagram" className="text-gray-300 mb-2 block text-sm">Instagram</Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">@</span>
                  <Input id="instagram" value={formData.instagram} onChange={handleInstagramChange} placeholder="username" className="bg-[#1A1B23] border-[#2A2B35] text-white h-11 text-sm pl-8" maxLength={30}/>
                </div>
              </div>
              
              {/* Location - Binds to locationQuery state */}
              <div className="relative">
                  <Label className="text-gray-300 mb-2 block text-sm">City & Country</Label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-500" />
                    <Input value={locationQuery} onChange={(e) => handleLocationSearch(e.target.value)} placeholder="Search for your city..." className="bg-[#1A1B23] border-[#2A2B35] text-white pl-10 h-11 text-sm" />
                  </div>
                  {locationSuggestions.length > 0 && (
                    <div className="absolute z-10 w-full mt-2 bg-[#1A1B23] border border-[#2A2B35] rounded-xl shadow-2xl max-h-60 overflow-y-auto location-suggestions-scroll">
                      {locationSuggestions.map((prediction) => (
                        <button key={prediction.place_id} type="button" onClick={() => handleLocationSelect(prediction)} className="w-full text-left px-4 py-3 hover:bg-[#2A2B35] transition-colors border-b border-[#2A2B35] last:border-b-0">
                          <div className="flex items-center gap-2">
                            <MapPin className="w-4 h-4 text-blue-400 shrink-0" />
                            <span className="text-white text-sm">{prediction.description}</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
              </div>

              <div className="flex gap-3 pt-6 border-t border-[#2A2B35]">
                <Button type="button" onClick={onClose} variant="outline" className="flex-1 h-11 border-[#2A2B35] text-gray-300 hover:bg-[#1A1B23] hover:text-white text-sm font-medium rounded-xl">Cancel</Button>
                <Button type="submit" disabled={loading || uploadingPhoto} className="flex-1 h-11 bg-gradient-to-r from-blue-600 to-purple-600 hover:opacity-90 text-white font-semibold text-sm rounded-xl shadow-lg shadow-blue-500/20">
                  {loading ? "Saving..." : "Save Changes"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}
