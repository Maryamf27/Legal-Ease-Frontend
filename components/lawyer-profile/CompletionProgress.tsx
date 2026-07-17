import { Check, Circle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { LawyerProfile } from "./types";

interface CompletionProgressProps {
  profile: LawyerProfile;
}

function buildChecklist(profile: LawyerProfile) {
  return [
    { label: "Specialization added", done: Boolean(profile.specialization) },
    { label: "License number added", done: Boolean(profile.licenseNumber) },
    { label: "Biography written", done: profile.biography.trim().length >= 50 },
    { label: "Consultation types selected", done: profile.consultationTypes.length > 0 },
    { label: "Profile photo uploaded", done: Boolean(profile.profileImage || profile.existingProfileImageUrl) },
    { label: "Certificate uploaded", done: Boolean(profile.certificate || profile.existingCertificateUrl) },
  ];
}

export default function CompletionProgress({ profile }: CompletionProgressProps) {
  const checklist = buildChecklist(profile);
  const percentage = Math.round(
    (checklist.filter((item) => item.done).length / checklist.length) * 100
  );

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-baseline justify-between">
          <CardTitle>Profile Completion</CardTitle>
          <span className="text-sm font-semibold text-amber-600">{percentage}%</span>
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="h-2 w-full overflow-hidden rounded-full bg-gray-200">
          <div
            className="h-full bg-amber-600 transition-all duration-500"
            style={{ width: `${Math.min(Math.max(percentage, 0), 100)}%` }}
          />
        </div>
        <ul className="flex flex-col gap-2">
          {checklist.map((item) => (
            <li key={item.label} className="flex items-center gap-2 text-sm">
              {item.done ? <Check className="h-4 w-4 text-green-600" /> : <Circle className="h-4 w-4 text-gray-300" />}
              <span className={item.done ? "text-gray-200" : "text-gray-500"}>{item.label}</span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}