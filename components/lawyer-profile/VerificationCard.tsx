import { ShieldCheck, ShieldAlert, ShieldX } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import type { LawyerProfile } from "./types";

interface VerificationCardProps {
  profile: LawyerProfile;
}

const STATUS_CONFIG = {
  Verified: { icon: ShieldCheck, color: "text-green-600 border-green-600", label: "Verified", copy: "Your credentials have been confirmed." },
  Pending: { icon: ShieldAlert, color: "text-amber-600 border-amber-600", label: "Pending Review", copy: "We're reviewing your license and certificate." },
  Rejected: { icon: ShieldX, color: "text-red-600 border-red-600", label: "Action Needed", copy: "Re-upload your certificate or correct your license number." },
} as const;

export default function VerificationCard({ profile }: VerificationCardProps) {
  const config = STATUS_CONFIG[profile.verificationStatus];
  const Icon = config.icon;

  return (
    <Card>
      <CardContent className="flex items-center gap-5 p-6">
        <div className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-2 ${config.color}`}>
          <Icon className="h-7 w-7" />
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-[11px] uppercase tracking-wide text-gray-500">Verification Status</span>
          <span className={`text-lg font-semibold ${config.color.split(" ")[0]}`}>{config.label}</span>
          <p className="text-sm text-gray-500">{config.copy}</p>
        </div>
      </CardContent>
    </Card>
  );
}