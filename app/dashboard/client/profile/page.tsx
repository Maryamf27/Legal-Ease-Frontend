"use client";

import { useEffect, useState } from "react";
import { Navbar } from "@/components/navbar";
import { ProtectedRoute } from "@/components/protected-route";
import ProfileHeader from "@/components/client-profile/ProfileHeader";
import ContactInfoCard from "@/components/client-profile/ContactInfoCard";
import PasswordCard from "@/components/client-profile/PasswordCard";
import SaveProfileButton from "@/components/lawyer-profile/SaveProfileButton";
import {
  initialClientProfile,
  type ClientProfile,
  type ClientProfileFieldKey,
} from "@/components/client-profile/types";
import { useAuth } from "@/lib/auth-context";
import { ApiError } from "@/lib/api";
import { compressImageToBase64, validateImageFile } from "@/lib/image-utils";

function ClientProfilePageContent() {
  const { user, updateProfile, uploadProfileImage } = useAuth();
  const [profile, setProfile] = useState<ClientProfile>(initialClientProfile);
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [imageUploadError, setImageUploadError] = useState("");

  useEffect(() => {
    if (!user) return;
    setProfile((prev) => ({
      ...prev,
      fullName: user.name ?? "",
      email: user.email ?? "",
      phone: user.phone ?? "",
      existingProfileImageUrl: user.profile_image ?? "",
    }));
  }, [user]);

  const handleInputChange = (field: ClientProfileFieldKey, value: string) => {
    setSaved(false);
    setProfile((prev) => ({ ...prev, [field]: value }));
  };

  // Uploads straight to Cloudinary via the backend the moment a file is
  // selected, mirroring the lawyer profile photo flow — no need to wait for
  // "Save Profile". Image is automatically compressed before uploading.
  const handleImageUpload = async (file: File | null) => {
    if (!file) return;
    setImageUploadError("");
    setUploadingImage(true);

    try {
      // Validate file before compression
      const validation = validateImageFile(file);
      if (!validation.valid) {
        setImageUploadError(validation.error || "Invalid file");
        setUploadingImage(false);
        return;
      }

      // Compress image to base64
      const base64Image = await compressImageToBase64(file, {
        maxWidth: 512,
        maxHeight: 512,
        maxSizeMB: 2,
        quality: 0.8,
      });

   
      await uploadProfileImage(base64Image);
    } catch (err) {
      setImageUploadError(err instanceof Error ? err.message : "Upload failed. Please try again.");
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSaveProfile = async () => {
    setError("");

    if (profile.newPassword && profile.newPassword !== profile.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    setSaved(false);

    const updates: { name?: string; phone?: string; email?: string; password?: string } = {
      name: profile.fullName.trim(),
      email: profile.email.trim(),
      phone: profile.phone.trim(),
    };
    if (profile.newPassword) updates.password = profile.newPassword;

    try {
      await updateProfile(updates);
      setSaved(true);
      setProfile((prev) => ({ ...prev, newPassword: "", confirmPassword: "" }));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to save your profile.");
      setSaved(false);
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <main className="mx-auto flex min-h-screen max-w-4xl flex-col items-center justify-center gap-4 px-6 py-10 sm:px-10 pt-32">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-gray-300 border-t-gray-600" />
        <p className="text-sm text-gray-500">Loading your profile…</p>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar showAuth logo="LegalEase" links={[{ label: "Browse Lawyers", href: "/lawyers" }]} />
      <main className="mx-auto flex min-h-screen max-w-4xl flex-col gap-8 px-6 py-10 pt-28 sm:px-10">
        {error && (
          <div className="rounded-lg border border-red-300 bg-red-50 p-4 text-sm text-red-700">{error}</div>
        )}
        <ProfileHeader
          profile={profile}
          handleInputChange={handleInputChange}
          handleImageUpload={handleImageUpload}
          uploadingImage={uploadingImage}
          imageUploadError={imageUploadError}
        />
        <ContactInfoCard profile={profile} handleInputChange={handleInputChange} />
        <PasswordCard profile={profile} handleInputChange={handleInputChange} />
        <SaveProfileButton loading={loading} saved={saved} handleSaveProfile={handleSaveProfile} />
      </main>
    </div>
  );
}

export default function ClientProfilePage() {
  return (
    <ProtectedRoute role="client">
      <ClientProfilePageContent />
    </ProtectedRoute>
  );
}
