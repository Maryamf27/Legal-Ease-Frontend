"use client";

import { useRef, useState } from "react";
import { Camera, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import type { ClientProfile, ClientProfileHandlers } from "./types";

interface ProfileHeaderProps {
  profile: ClientProfile;
  handleInputChange: ClientProfileHandlers["handleInputChange"];
  handleImageUpload: ClientProfileHandlers["handleImageUpload"];
  uploadingImage: boolean;
  imageUploadError?: string;
}

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "CL";
  return parts.slice(0, 2).map((p) => p[0]?.toUpperCase()).join("");
}

export default function ProfileHeader({
  profile,
  handleInputChange,
  handleImageUpload,
  uploadingImage,
  imageUploadError,
}: ProfileHeaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const displayUrl = previewUrl ?? profile.existingProfileImageUrl;

  const onFileSelected = (file: File | null) => {
    if (!file) return;
    // Show an instant local preview while the upload is in flight.
    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
    Promise.resolve(handleImageUpload(file)).finally(() => {
      URL.revokeObjectURL(objectUrl);
      setPreviewUrl(null);
    });
  };

  return (
    <header className="flex flex-col gap-6 border-b pb-8 w-full max-w-full sm:flex-row sm:items-end sm:justify-between">
      <div className="flex flex-col items-center gap-5 w-full min-w-0 sm:flex-row sm:items-center">
        <div className="relative shrink-0">
          <input
            ref={inputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="hidden"
            onChange={(e) => onFileSelected(e.target.files?.[0] ?? null)}
          />
          <button
            type="button"
            onClick={() => !uploadingImage && inputRef.current?.click()}
            className="group relative h-20 w-20 overflow-hidden rounded-full border-2 border-gray-300 bg-gray-100 flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            aria-label="Change profile photo"
          >
            {displayUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={displayUrl} alt="Profile" className="h-full w-full object-cover" />
            ) : (
              <span className="text-lg font-semibold text-gray-500">{getInitials(profile.fullName)}</span>
            )}

            <div className="absolute inset-0 flex items-center justify-center bg-black/0 group-hover:bg-black/40 transition-smooth">
              {uploadingImage ? (
                <Loader2 className="h-5 w-5 animate-spin text-white" />
              ) : (
                <Camera className="h-5 w-5 text-white opacity-0 group-hover:opacity-100 transition-smooth" />
              )}
            </div>
          </button>
        </div>

        <div className="flex flex-col gap-1.5 w-full min-w-0 items-center text-center sm:items-start sm:text-left">
          <label htmlFor="fullName" className="text-xs uppercase tracking-wide text-gray-500">
            Full name
          </label>
          <Input
            id="fullName"
            value={profile.fullName}
            onChange={(e) => handleInputChange("fullName", e.target.value)}
            placeholder="e.g. Sana Malik"
            className="h-11 w-full max-w-full sm:w-64 text-lg sm:text-2xl font-semibold"
          />
          <p className="text-xs text-gray-500">Client account</p>
          {imageUploadError && <p className="text-xs text-red-600">{imageUploadError}</p>}
        </div>
      </div>
    </header>
  );
}
