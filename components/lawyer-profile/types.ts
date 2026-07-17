export type VerificationStatus = "Pending" | "Verified" | "Rejected";
export type ConsultationType = "Video" | "Physical" | "Both";

export const ALL_CONSULTATION_TYPES = [
  "Video",
  "Physical",
  "Both",
] as const;

export const SPECIALIZATIONS = [
  "Corporate Law",
  "Criminal Defense",
  "Family Law",
  "Immigration Law",
  "Intellectual Property",
  "Real Estate Law",
  "Tax Law",
  "Employment Law",
] as const;

export interface LawyerProfile {
  specialization: string;
  experience: number | "",
  fee: number | "",
  licenseNumber: string;
  biography: string;
  consultationTypes: ConsultationType[];
  profileImage: File | null;
  certificate: File | null;
  verificationStatus: VerificationStatus;
  completionPercentage: number;
  fullName: string;
  /** URL of a profile image already stored on the backend (before a new File is chosen) */
  existingProfileImageUrl: string;
  /** URL of a certificate already stored on the backend (before a new File is chosen) */
  existingCertificateUrl: string;
}


export const initialProfile: LawyerProfile = {
  specialization: "",
  experience: "",
  fee: "",
  licenseNumber: "",
  biography: "",
  consultationTypes: [],
  profileImage: null,
  certificate: null,
  verificationStatus: "Pending",
  completionPercentage: 0,
  fullName: "",
  existingProfileImageUrl: "",
  existingCertificateUrl: "",
};

export type ProfileFieldKey = Extract<
  keyof LawyerProfile,
  "specialization" | "experience" | "fee" | "licenseNumber" | "biography" | "fullName"
>;

export type FileFieldKey = Extract<keyof LawyerProfile, "profileImage" | "certificate">;

export interface ProfileHandlers {
  handleInputChange: (
    field: ProfileFieldKey,
    value: string | number
  ) => void;
  handleConsultationChange: (type: ConsultationType, checked: boolean) => void;
  handleFileUpload: (field: FileFieldKey, file: File | null) => void | Promise<void>;
  handleSaveProfile: () => Promise<void>;
}


