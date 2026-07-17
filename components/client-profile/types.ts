export interface ClientProfile {
  fullName: string;
  email: string;
  phone: string;
  newPassword: string;
  confirmPassword: string;
  /** Locally selected file, not yet uploaded (kept only during the upload call) */
  profileImage: File | null;
  /** URL already stored on the backend (Cloudinary) */
  existingProfileImageUrl: string;
}

export const initialClientProfile: ClientProfile = {
  fullName: "",
  email: "",
  phone: "",
  newPassword: "",
  confirmPassword: "",
  profileImage: null,
  existingProfileImageUrl: "",
};

export type ClientProfileFieldKey = Extract<
  keyof ClientProfile,
  "fullName" | "email" | "phone" | "newPassword" | "confirmPassword"
>;

export interface ClientProfileHandlers {
  handleInputChange: (field: ClientProfileFieldKey, value: string) => void;
  handleSaveProfile: () => Promise<void>;
  handleImageUpload: (file: File | null) => void | Promise<void>;
}