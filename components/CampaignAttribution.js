"use client";

import { useEffect } from "react";
import { rememberSignupAttribution } from "@/lib/analytics";

export default function CampaignAttribution() {
  useEffect(() => {
    rememberSignupAttribution();
  }, []);
  return null;
}
