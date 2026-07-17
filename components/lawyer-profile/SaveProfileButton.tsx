"use client";

import { Loader2, Check } from "lucide-react";
import { Button } from "@/components/ui/button";

interface SaveProfileButtonProps {
  loading: boolean;
  saved: boolean;
  handleSaveProfile: () => Promise<void>;
}

export default function SaveProfileButton({
  loading,
  saved,
  handleSaveProfile,
}: SaveProfileButtonProps) {

  const onClick = async () => {
    await handleSaveProfile();
  };

  return (
    <div className=" bottom-6 flex justify-end">
      <Button
        type="button"
        size="lg"
        onClick={onClick}
        disabled={loading}
      >
        {loading && (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        )}

        {!loading && saved && (
          <Check className="mr-2 h-4 w-4" />
        )}

        {loading
          ? "Saving..."
          : saved
          ? "Saved"
          : "Save Profile"}
      </Button>
    </div>
  );
}