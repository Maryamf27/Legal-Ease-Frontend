"use client";

import type { ComponentType } from "react";
import { Video, Phone, MessageSquare, Building2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ALL_CONSULTATION_TYPES, type ConsultationType, type LawyerProfile, type ProfileHandlers } from "./types";

interface ConsultationCardProps {
  profile: LawyerProfile;
  handleConsultationChange: ProfileHandlers["handleConsultationChange"];
}

const ICONS: Record<
  ConsultationType,
  ComponentType<{ className?: string }>
> = {
  Video: Video,
  Physical: Building2,
  Both: MessageSquare,
};

export default function ConsultationCard({ profile, handleConsultationChange }: ConsultationCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Consultation Types</CardTitle>
        <CardDescription>Select the consultation methods you provide.</CardDescription>
      </CardHeader>
      <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {ALL_CONSULTATION_TYPES.map((type) => {
          const Icon = ICONS[type];
          const checked = profile.consultationTypes.includes(type);
          return (
            <label key={type} className={`flex cursor-pointer items-center gap-3 rounded-lg border px-4 py-3 ${checked
              ? "border-amber-500 bg-amber-500/10"
              : "border-zinc-700"}`}>
              <input
                type="checkbox"
                checked={checked}
                onChange={(e) => handleConsultationChange(type, e.target.checked)}
                className="h-4 w-4"
              />
              <Icon className={`h-4 w-4 ${checked ? "text-amber-600" : "text-zinc-400"}`} />
              <span className={`text-sm font-medium ${checked ? "text-black" : "text-zinc-400"}`}>{type}</span>
            </label>
          );
        })}
      </CardContent>
    </Card>
  );
}