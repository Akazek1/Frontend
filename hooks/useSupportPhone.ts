"use client";

import { useQuery } from "@tanstack/react-query";
import api from "@/lib/axios";

/**
 * The support number set in the admin panel. `phone` is null while it loads,
 * when no number has been set, and when the request fails: nothing is shown in
 * its place.
 */
export function useSupportPhone({ enabled = true }: { enabled?: boolean } = {}): {
  phone: string | null;
  isLoading: boolean;
} {
  const { data, isLoading } = useQuery({
    queryKey: ["support-contact"],
    queryFn: async () => {
      const res = await api.get("/support/contact");
      return ((res.data?.data ?? res.data) as { phone: string | null }).phone ?? null;
    },
    enabled,
    staleTime: 60 * 60 * 1000,
    retry: false,
  });
  return { phone: data || null, isLoading };
}
