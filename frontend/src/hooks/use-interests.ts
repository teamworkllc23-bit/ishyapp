import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@routes/routes";

// GET /api/interests
export function useInterests() {
  return useQuery({
    queryKey: [api.interests.list.path],
    queryFn: async () => {
      const res = await fetch(api.interests.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch interests");
      return api.interests.list.responses[200].parse(await res.json());
    },
  });
}

// POST /api/interests
export function useCreateInterest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (name: string) => {
      const res = await fetch(api.interests.add.path, {
        method: api.interests.add.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create interest");
      return api.interests.add.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.interests.list.path] });
    },
  });
}

// POST /api/profiles/me/interests
export function useSetUserInterests() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (interestIds: number[]) => {
      const res = await fetch(api.interests.setUserInterests.path, {
        method: api.interests.setUserInterests.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ interestIds }),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to set user interests");
      return api.interests.setUserInterests.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      // Invalidate both profile and interests queries if needed
      queryClient.invalidateQueries({ queryKey: [api.profiles.me.path] });
    },
  });
}
