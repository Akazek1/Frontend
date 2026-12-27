"use client";

import { useQuery } from "@tanstack/react-query";
import { APP_CONFIG } from "@/constant/app.config";
import api from "@/lib/axios";

/**
 * The support number set in the admin panel. Null while it is loading, so an
 * outdated number is never shown first; the built-in one appears only if the
 * request fails or the device is offline.
 */
export function useSupportPhone({ enabled = true }: { enabled?: boolean } = {}): string | null {
  const { data, isLoading } = useQuery({
    queryKey: ["support-contact"],
    queryFn: async () => {
      const res = await api.get("/support/contact");
      return ((res.data?.data ?? res.data) as { phone: string }).phone;
    },
    enabled,
    staleTime: 60 * 60 * 1000,
    retry: false,
  });
  return data || (isLoading ? null : APP_CONFIG.contact.phone);
}
