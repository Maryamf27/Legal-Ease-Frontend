"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { SPECIALIZATIONS, type LawyerProfile, type ProfileHandlers } from "./types";

interface ProfessionalInfoCardProps {
  profile: LawyerProfile;
  handleInputChange: ProfileHandlers["handleInputChange"];
}

export default function ProfessionalInfoCard({ profile, handleInputChange }: ProfessionalInfoCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Professional Information</CardTitle>
        <CardDescription>This appears on your public listing.</CardDescription>
      </CardHeader>
      <CardContent className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="specialization" className="text-sm font-medium">Specialization</label>
          <select
            id="specialization"
            value={profile.specialization}
            onChange={(e) => handleInputChange("specialization", e.target.value)}
            className="h-10 w-full rounded-md border px-3  text-sm "
          >
            <option value="" className="text-black">Select a specialization</option>
            {SPECIALIZATIONS.map((s) => <option key={s} className="text-black" value={s}>{s}</option>)}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="experience" className="text-sm font-medium">Years of experience</label>
          <Input id="experience" type="number" min={0} value={profile.experience}
            onChange={(e) =>
              handleInputChange(
                "experience",
                e.target.value === "" ? "" : Number(e.target.value)
              )
            } />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="fee" className="text-sm font-medium">Consultation fee (PKR)</label>
          <Input id="fee" type="number" min={0} value={profile.fee}
            onChange={(e) =>
              handleInputChange(
                "fee",
                e.target.value === "" ? "" : Number(e.target.value)
              )
            } />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="licenseNumber" className="text-sm font-medium">Bar license number</label>
          <Input id="licenseNumber" value={profile.licenseNumber}
            onChange={(e) => handleInputChange("licenseNumber", e.target.value)} required placeholder="e.g. PBC-2019-4471" />
        </div>
      </CardContent>
    </Card>
  );
}