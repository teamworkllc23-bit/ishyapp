import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@routes/routes";

// GET /api/interactions
export function useInteractions() {
  return useQuery({
    queryKey: [api.interactions.list.path],
    queryFn: async () => {
      const res = await fetch(api.interactions.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch interactions");
      return api.interactions.list.responses[200].parse(await res.json());
    },
    refetchInterval: 10000, // Poll every 10s for new interactions
  });
}

// POST /api/interactions
export function useCreateInteraction() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (receiverId: string) => {
      const res = await fetch(api.interactions.create.path, {
        method: api.interactions.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ receiverId }),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create interaction");
      return api.interactions.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.interactions.list.path] });
    },
  });
}

// PATCH /api/interactions/:id/status
export function useUpdateInteractionStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }: { id: number; status: 'accepted' | 'rejected' | 'saved' }) => {
      const url = buildUrl(api.interactions.updateStatus.path, { id });
      const res = await fetch(url, {
        method: api.interactions.updateStatus.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to update status");
      return api.interactions.updateStatus.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.interactions.list.path] });
    },
  });
}
