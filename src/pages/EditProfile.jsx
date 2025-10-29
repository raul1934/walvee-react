import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { getUserProfile, updateUserProfile, uploadAvatar } from "@/firebase/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Camera } from "lucide-react";
import UserAvatar from "@/components/common/UserAvatar";

const Loader = () => (
    <div className="flex justify-center items-center h-screen bg-[#0A0B0F]">
      <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent" />
    </div>
  );

export default function EditProfile() {
  const navigate = useNavigate();
  const { user: authUser, loading: authLoading } = useAuth();
  const fileInputRef = useRef(null);

  const [userProfile, setUserProfile] = useState(null);
  const [formData, setFormData] = useState({ displayName: '', bio: '', location: '' });
  const [photoURL, setPhotoURL] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadProfile = async () => {
      if (authUser) {
        try {
          const profile = await getUserProfile(authUser.uid);
          if (profile) {
            setUserProfile(profile);
            setFormData({
              displayName: profile.displayName || '',
              bio: profile.bio || '',
              location: profile.location || '',
            });
            setPhotoURL(profile.photoURL || '');
          } else {
            navigate("/");
          }
        } catch (error) {
          console.error("Error loading user profile:", error);
          navigate("/");
        } finally {
          setIsLoading(false);
        }
      }
    };

    if (!authLoading) {
      loadProfile();
    }

  }, [authUser, authLoading, navigate]);

  const handlePhotoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file || !authUser) return;

    setIsUploading(true);
    try {
      const downloadURL = await uploadAvatar(authUser.uid, file);
      setPhotoURL(downloadURL);
    } catch (error) {
      console.error("Error uploading photo: ", error);
      alert("Error uploading photo.")
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!authUser) return;

    try {
      await updateUserProfile(authUser.uid, { ...formData, photoURL });
      navigate(`/profile/${userProfile.username}`); // Navigate to profile by username
    } catch (error) {
      console.error("Error updating profile: ", error);
      alert("Error updating profile.")
    }
  };

  if (isLoading || authLoading) return <Loader />;

  return (
    <div className="min-h-screen bg-[#0D0D0D] text-white p-6 pt-16">
        <div className="container mx-auto max-w-lg">
            <h1 className="text-3xl font-bold mb-8">Edit Profile</h1>
            
            <div className="flex items-center gap-6 mb-8">
                <UserAvatar src={photoURL} name={formData.displayName} size="xl" />
                <Button onClick={() => fileInputRef.current.click()} disabled={isUploading} variant="outline">
                <Camera className="mr-2 h-4 w-4"/> {isUploading ? 'Uploading...' : 'Change Photo'}
                </Button>
                <input type="file" ref={fileInputRef} onChange={handlePhotoUpload} className="hidden" accept="image/*" />
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">Display Name</label>
                    <Input value={formData.displayName} onChange={e => setFormData({...formData, displayName: e.target.value})} className="bg-[#1A1B23] border-[#2A2B35]" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">Bio</label>
                    <Textarea value={formData.bio} onChange={e => setFormData({...formData, bio: e.target.value})} className="bg-[#1A1B23] border-[#2A2B35]" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">Location</label>
                    <Input value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} placeholder="City, Country" className="bg-[#1A1B23] border-[#2A2B35]"/>
                </div>
                <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700">Save Changes</Button>
            </form>
        </div>
    </div>
  );
}
