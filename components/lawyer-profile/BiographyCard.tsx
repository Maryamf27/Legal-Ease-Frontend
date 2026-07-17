"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import type { LawyerProfile, ProfileHandlers } from "./types";

interface BiographyCardProps {
  profile: LawyerProfile;
  handleInputChange: ProfileHandlers["handleInputChange"];
}

const MIN_LENGTH = 50;
const MAX_LENGTH = 1000;

export default function BiographyCard({ profile, handleInputChange }: BiographyCardProps) {
  const length = profile.biography.length;
  const belowMin = length > 0 && length < MIN_LENGTH;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Biography</CardTitle>
        <CardDescription>Introduce yourself to prospective clients.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        <textarea
          value={profile.biography}
          onChange={(e) => handleInputChange("biography", e.target.value.slice(0, MAX_LENGTH))}
          placeholder="I'm a corporate lawyer with 8 years of experience..."
          rows={6}
          className="w-full resize-y min-h-45 rounded-md border px-3 py-2 text-sm"
        />
        <div className="flex items-center justify-between text-xs">
          <span className={belowMin ? "text-amber-600" : "text-gray-500"}>
            {belowMin ? `Add at least ${MIN_LENGTH - length} more characters` : "Minimum 50 characters"}
          </span>
          <span className="text-gray-400">{length}/{MAX_LENGTH}</span>
        </div>
      </CardContent>
    </Card>
  );
}