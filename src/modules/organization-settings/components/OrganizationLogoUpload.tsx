"use client";

import { Building2 } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import ImageUploadBox from "@/components/ui/ImageUploadBox";

/** The organization's logo, changed by the Owner; it also shows at the top of the sidebar. */
export default function OrganizationLogoUpload({ logoUrl }: { logoUrl?: string | null }) {
  const queryClient = useQueryClient();
  return (
    <ImageUploadBox
      imageUrl={logoUrl}
      endpoint="/organization/logo"
      shape="square"
      placeholder={<Building2 className="h-8 w-8 text-[#94A3B8]" />}
      changeLabel="Change Logo"
      onChanged={() => {
        queryClient.invalidateQueries({ queryKey: ["organization"] });
        queryClient.invalidateQueries({ queryKey: ["currentUser"] });
      }}
    />
  );
}
