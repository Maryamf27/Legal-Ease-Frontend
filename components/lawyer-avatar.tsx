import { ApiLawyer } from "@/lib/api";
import { useState } from "react";

function initials(name: string) {
  if (!name) return '??'
  return name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()
}

export function LawyerAvatar({ lawyer, name, sizeClass }: { lawyer: ApiLawyer; name: string; sizeClass: string }) {
  const [imgFailed, setImgFailed] = useState(false)

  if (lawyer.profile_image && !imgFailed) {
    return (
      <img
        src={lawyer.profile_image}
        alt={name}
        className={`${sizeClass} rounded-full object-cover shrink-0 bg-accent/50`}
        onError={() => setImgFailed(true)}
      />
    )
  }

  return (
    <div className={`${sizeClass} rounded-full bg-accent/50 flex items-center justify-center text-white font-semibold shrink-0`}>
      {initials(name)}
    </div>
  )
}