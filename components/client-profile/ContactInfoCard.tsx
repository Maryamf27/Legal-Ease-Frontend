"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { ClientProfile, ClientProfileHandlers } from "./types";

interface ContactInfoCardProps {
  profile: ClientProfile;
  handleInputChange: ClientProfileHandlers["handleInputChange"];
}

export default function ContactInfoCard({ profile, handleInputChange }: ContactInfoCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Contact Information</CardTitle>
        <CardDescription>Used for appointment confirmations and updates.</CardDescription>
      </CardHeader>
      <CardContent className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="email" className="text-sm font-medium">Email</label>
          <Input
            id="email"
            type="email"
            value={profile.email}
            onChange={(e) => handleInputChange("email", e.target.value)}
            placeholder="you@example.com"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="phone" className="text-sm font-medium">Phone</label>
          <Input
            id="phone"
            type="tel"
            value={profile.phone}
            onChange={(e) => handleInputChange("phone", e.target.value)}
            placeholder="e.g. 0300-1234567"
          />
        </div>
      </CardContent>
    </Card>
  );
}
