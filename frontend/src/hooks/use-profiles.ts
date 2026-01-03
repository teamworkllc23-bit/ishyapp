import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type NearbyUser } from "@routes/routes";
import { insertProfileSchema } from "@models/schema";
import { z } from "zod";

export type NearbyUser = Profile & { distance?: number; interests?: string[] };

// Helper for handling Zod/API errors
function handleApiError(error: unknown) {
  console.error("API Error:", error);
  throw error;
}

// GET /api/profiles/me
export function useProfile() {
  return useQuery({
    queryKey: [api.profiles.me.path],
    queryFn: async () => {
      const res = await fetch(api.profiles.me.path, { credentials: "include" });
      if (res.status === 404) return null; // Profile not created yet
      if (!res.ok) throw new Error("Failed to fetch profile");
      return api.profiles.me.responses[200].parse(await res.json());
    },
  });
}

// PUT /api/profiles/me
export function useUpdateProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (updates: z.infer<typeof api.profiles.update.input>) => {
      const validated = api.profiles.update.input.parse(updates);
      const res = await fetch(api.profiles.update.path, {
        method: api.profiles.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to update profile");
      return api.profiles.update.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.profiles.me.path] });
    },
    onError: handleApiError,
  });
}

// GET /api/profiles/nearby
export function useNearbyUsers(lat: number | null, lng: number | null) {
  return useQuery({
    queryKey: [api.profiles.nearby.path, lat, lng],
    queryFn: async () => {
      if (lat === null || lng === null) return [];
      
      const url = buildUrl(api.profiles.nearby.path) + `?lat=${lat}&lng=${lng}`;
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch nearby users");
      return api.profiles.nearby.responses[200].parse(await res.json());
    },
    enabled: lat !== null && lng !== null,
  });
}
