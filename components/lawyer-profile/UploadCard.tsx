"use client";

import { useRef } from "react";
import { UploadCloud, FileCheck2, X, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { FileFieldKey, LawyerProfile, ProfileHandlers } from "./types";

interface UploadCardProps {
  profile: LawyerProfile;
  handleFileUpload: ProfileHandlers["handleFileUpload"];
  uploadingField: FileFieldKey | null;
  uploadErrors: Partial<Record<FileFieldKey, string>>;
}

function UploadZone({
  label,
  hint,
  field,
  file,
  existingUrl,
  accept,
  uploading,
  error,
  handleFileUpload,
}: {
  label: string;
  hint: string;
  field: FileFieldKey;
  file: File | null;
  existingUrl: string;
  accept: string;
  uploading: boolean;
  error?: string;
  handleFileUpload: ProfileHandlers["handleFileUpload"];
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const hasStoredFile = Boolean(file || existingUrl);
  const displayName = file?.name ?? (existingUrl ? "Uploaded" : "");

  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm font-medium">{label}</span>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => handleFileUpload(field, e.target.files?.[0] ?? null)}
      />
      <div
        role="button"
        tabIndex={0}
        onClick={() => !uploading && inputRef.current?.click()}
        className={`flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed px-4 py-8 text-center ${hasStoredFile ? "border-green-500 bg-green-500/10" : "border-gray-300"
          } ${uploading ? "opacity-70" : ""}`}
      >
        {uploading ? (
          <>
            <Loader2 className="h-6 w-6 animate-spin text-gray-500" />
            <p className="text-sm font-medium">Uploading…</p>
          </>
        ) : hasStoredFile ? (
          <>
            <FileCheck2 className="h-6 w-6 text-green-600" />
            <p className="max-w-full truncate text-sm font-medium">{displayName}</p>
            {existingUrl && !file && (
              <a
                href={existingUrl}
                target="_blank"
                rel="noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="text-xs text-blue-600 underline"
              >
                View current file
              </a>
            )}
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                handleFileUpload(field, null);
                if (inputRef.current) inputRef.current.value = "";
              }}
            >
              <X className="mr-1 h-3.5 w-3.5" />
              Replace
            </Button>
          </>
        ) : (
          <>
            <UploadCloud className="h-6 w-6 text-gray-400" />
            <p className="text-sm font-medium">Click to upload</p>
            <p className="text-xs text-gray-500">{hint}</p>
          </>
        )}
      </div>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}

export default function UploadCard({ profile, handleFileUpload, uploadingField, uploadErrors }: UploadCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Documents</CardTitle>
        <CardDescription>Your certificate is used for verification only.</CardDescription>
      </CardHeader>
      <CardContent className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <UploadZone
          label="Profile photo"
          hint="JPG or PNG, up to 5MB"
          field="profileImage"
          file={profile.profileImage}
          existingUrl={profile.existingProfileImageUrl}
          accept="image/png,image/jpeg"
          uploading={uploadingField === "profileImage"}
          error={uploadErrors.profileImage}
          handleFileUpload={handleFileUpload}
        />
        <UploadZone
          label="Bar certificate"
          hint="PDF, JPG or PNG, up to 10MB"
          field="certificate"
          file={profile.certificate}
          existingUrl={profile.existingCertificateUrl}
          accept="application/pdf,image/png,image/jpeg"
          uploading={uploadingField === "certificate"}
          error={uploadErrors.certificate}
          handleFileUpload={handleFileUpload}
        />
      </CardContent>
    </Card>
  );
}
