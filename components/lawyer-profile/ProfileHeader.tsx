"use client";

import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import type { LawyerProfile, ProfileHandlers } from "./types";

interface ProfileHeaderProps {
  profile: LawyerProfile;
  handleInputChange: ProfileHandlers["handleInputChange"];
}

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "LE";
  return parts.slice(0, 2).map((p) => p[0]?.toUpperCase()).join("");
}

export default function ProfileHeader({ profile, handleInputChange }: ProfileHeaderProps) {
  const [imageUrl, setImageUrl] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (!profile.profileImage) {
      setImageUrl(profile.existingProfileImageUrl || undefined);
      return;
    }
    const url = URL.createObjectURL(profile.profileImage);
    setImageUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [profile.profileImage, profile.existingProfileImageUrl]);

  return (
    <header className="flex flex-col gap-6 border-b pb-8 w-full max-w-full sm:flex-row sm:items-end sm:justify-between">
      <div className="flex flex-col items-center gap-5 w-full min-w-0 sm:flex-row sm:items-center">
        <div className="h-20 w-20 shrink-0 overflow-hidden rounded-full border-2 border-gray-300 bg-gray-100 flex items-center justify-center">
          {imageUrl ? (
            <img src={imageUrl} alt={profile.fullName || "Profile"} className="h-full w-full object-cover" />
          ) : (
            <span className="text-lg font-semibold text-gray-500">{getInitials(profile.fullName)}</span>
          )}
        </div>
        <div className="flex flex-col gap-1.5 w-full min-w-0 items-center text-center sm:items-start sm:text-left">
          <label htmlFor="fullName" className="text-xs uppercase tracking-wide text-gray-500">
            Full name
          </label>
          <Input
            id="fullName"
            value={profile.fullName}
            onChange={(e) => handleInputChange("fullName", e.target.value)}
            placeholder="e.g. Farah Khan"
            className="h-11 w-full max-w-full sm:w-64 text-lg sm:text-2xl font-semibold"
          />
          <p className="text-xs text-gray-500 truncate max-w-full">
            {profile.specialization || "Specialization not set"}
            {profile.licenseNumber ? ` · License #${profile.licenseNumber}` : ""}
          </p>
        </div>
      </div>
    </header>
  );
}
