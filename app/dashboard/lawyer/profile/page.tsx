"use client";

import { useEffect, useState } from "react";
import ProfileHeader from "@/components/lawyer-profile/ProfileHeader";
import VerificationCard from "@/components/lawyer-profile/VerificationCard";
import CompletionProgress from "@/components/lawyer-profile/CompletionProgress";
import ProfessionalInfoCard from "@/components/lawyer-profile/ProfessionalInfo";
import BiographyCard from "@/components/lawyer-profile/BiographyCard";
import ConsultationCard from "@/components/lawyer-profile/ConsultationCard";
import UploadCard from "@/components/lawyer-profile/UploadCard";
import SaveProfileButton from "@/components/lawyer-profile/SaveProfileButton";
import {
  initialProfile,
  type ConsultationType,
  type FileFieldKey,
  type LawyerProfile,
  type ProfileFieldKey,
} from "@/components/lawyer-profile/types";
import { lawyersApi, ApiError, type ApiLawyer } from "@/lib/api";

// Shape returned by GET/PUT /api/v1/lawyers/me/profile (mirrors the Lawyer
// mongoose model — see backend/src/models/Lawyer.js). Kept local because the
// shared ApiLawyer type may not export every field this page needs.
interface ApiLawyerProfile {
  specialization?: string[];
  experience_years?: number;
  fee_per_hour?: number;
  bar_license_id?: string;
  bio?: string;
  consultation_types?: ConsultationType[];
  profile_image?: string;
  certificate_url?: string;
  user_id?: { name?: string; email?: string; phone?: string };
}

function mapApiProfileToForm(lawyer: ApiLawyer | ApiLawyerProfile): LawyerProfile {
  const isPending = Boolean(lawyer.bar_license_id?.startsWith("PENDING-"));
  return {
    fullName: typeof lawyer.user_id === "object" && lawyer.user_id?.name ? lawyer.user_id.name : "",
    specialization: lawyer.specialization?.[0] ?? "",
    experience: lawyer.experience_years ?? "",
    fee: lawyer.fee_per_hour ?? "",
    // Don't show the auto-generated "PENDING-<id>" placeholder in the input
    licenseNumber: isPending ? "" : lawyer.bar_license_id ?? "",
    biography: lawyer.bio ?? "",
    consultationTypes: (lawyer.consultation_types ?? []) as ConsultationType[],
    profileImage: null,
    certificate: null,
    existingProfileImageUrl: lawyer.profile_image ?? "",
    existingCertificateUrl: lawyer.certificate_url ?? "",
    verificationStatus: isPending ? "Pending" : "Verified",
    completionPercentage: 0, // recomputed live in CompletionProgress
  };
}

export default function LawyerProfilePage() {
  const [profile, setProfile] = useState<LawyerProfile>(initialProfile);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [uploadingField, setUploadingField] = useState<FileFieldKey | null>(null);
  const [uploadErrors, setUploadErrors] = useState<Partial<Record<FileFieldKey, string>>>({});

  useEffect(() => {
    let cancelled = false;
    setInitialLoading(true);
    lawyersApi
      .getMyProfile()
      .then((res: { lawyer: ApiLawyer }) => {
        if (cancelled) return;
        if (res.lawyer) {
          setProfile(mapApiProfileToForm(res.lawyer));
        }
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        // If the lawyer profile doc genuinely doesn't exist yet, just fall
        // back to the blank initial form instead of showing a scary error.
        const message = err instanceof ApiError ? err.message : "Failed to load your profile.";
        if (/not found/i.test(message)) return;
        setError(message);
      })
      .finally(() => {
        if (!cancelled) setInitialLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleInputChange = (field: ProfileFieldKey, value: string | number) => {
    setSaved(false);
    setProfile((prev) => ({ ...prev, [field]: value }));
  };

  const handleConsultationChange = (type: ConsultationType, checked: boolean) => {
    setSaved(false);
    setProfile((prev) => ({
      ...prev,
      consultationTypes: checked
        ? [...prev.consultationTypes, type]
        : prev.consultationTypes.filter((t) => t !== type),
    }));
  };

  // Files upload straight to Cloudinary (via the backend) the moment they're
  // selected, rather than waiting for "Save Profile" — this keeps large
  // binary uploads out of the JSON PUT /me/profile call entirely.
  const handleFileUpload = async (field: FileFieldKey, file: File | null) => {
    if (!file) {
      // "Replace" was clicked — just clear the locally-held file/URL so the
      // dropzone reopens; nothing to send to the backend for a removal.
      setProfile((prev) => ({
        ...prev,
        [field]: null,
        ...(field === "profileImage" ? { existingProfileImageUrl: "" } : { existingCertificateUrl: "" }),
      }));
      return;
    }

    setUploadErrors((prev) => ({ ...prev, [field]: undefined }));
    setUploadingField(field);

    try {
      if (field === "profileImage") {
        const res = await lawyersApi.uploadProfileImage(file);
        setProfile((prev) => ({ ...prev, profileImage: null, existingProfileImageUrl: res.profile_image }));
      } else {
        const res = await lawyersApi.uploadCertificate(file);
        setProfile((prev) => ({ ...prev, certificate: null, existingCertificateUrl: res.certificate_url }));
      }
    } catch (err) {
      const message = err instanceof ApiError ? err.message : "Upload failed. Please try again.";
      setUploadErrors((prev) => ({ ...prev, [field]: message }));
    } finally {
      setUploadingField(null);
    }
  };

  const handleSaveProfile = async () => {
    setLoading(true);
    setSaved(false);
    setError("");

    const updates: Record<string, unknown> = {};
    if (profile.fullName.trim()) updates.name = profile.fullName.trim();
    if (profile.specialization) updates.specialization = [profile.specialization];
    if (profile.experience !== "") updates.experience_years = profile.experience;
    if (profile.fee !== "") updates.fee_per_hour = profile.fee;
    if (profile.licenseNumber) updates.bar_license_id = profile.licenseNumber;
    if (profile.biography) updates.bio = profile.biography;
    if (profile.consultationTypes.length > 0) updates.consultation_types = profile.consultationTypes;

    // Note: profile photo / certificate are NOT included here — they're
    // uploaded immediately on selection via handleFileUpload() above,
    // hitting POST /me/profile-image and POST /me/certificate directly.

    try {
      await lawyersApi.updateMyProfile(updates);
      setSaved(true);
    } catch (err) {
      console.error("Failed to save lawyer profile:", err);
      setError(err instanceof ApiError ? err.message : "Failed to save your profile.");
      setSaved(false);
    } finally {
      setLoading(false);
    }
  };

  if (initialLoading) {
    return (
      <main className="mx-auto flex min-h-screen max-w-4xl flex-col items-center justify-center gap-4 px-6 py-10 sm:px-10">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-gray-300 border-t-gray-600" />
        <p className="text-sm text-gray-500">Loading your profile…</p>
      </main>
    );
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-4xl flex-col gap-8 px-6 py-10 sm:px-10">
      {error && (
        <div className="rounded-lg border border-red-300 bg-red-50 p-4 text-sm text-red-700">{error}</div>
      )}
      <ProfileHeader profile={profile} handleInputChange={handleInputChange} />
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <VerificationCard profile={profile} />
        <CompletionProgress profile={profile} />
      </div>
      <ProfessionalInfoCard profile={profile} handleInputChange={handleInputChange} />
      <BiographyCard profile={profile} handleInputChange={handleInputChange} />
      <ConsultationCard profile={profile} handleConsultationChange={handleConsultationChange} />
      <UploadCard
        profile={profile}
        handleFileUpload={handleFileUpload}
        uploadingField={uploadingField}
        uploadErrors={uploadErrors}
      />
      <SaveProfileButton
        loading={loading}
        saved={saved}
        handleSaveProfile={handleSaveProfile}
      />
    </main>
  );
}
