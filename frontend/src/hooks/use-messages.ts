import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@routes/routes";

// GET /api/interactions/:interactionId/messages
export function useMessages(interactionId: number) {
  return useQuery({
    queryKey: [api.messages.list.path, interactionId],
    queryFn: async () => {
      const url = buildUrl(api.messages.list.path, { interactionId });
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch messages");
      return api.messages.list.responses[200].parse(await res.json());
    },
    enabled: !!interactionId,
    refetchInterval: 3000, // Poll every 3s for chat
  });
}

// POST /api/interactions/:interactionId/messages
export function useSendMessage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ interactionId, content }: { interactionId: number; content: string }) => {
      const url = buildUrl(api.messages.create.path, { interactionId });
      const res = await fetch(url, {
        method: api.messages.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to send message");
      return api.messages.create.responses[201].parse(await res.json());
    },
    onSuccess: (_, { interactionId }) => {
      queryClient.invalidateQueries({ queryKey: [api.messages.list.path, interactionId] });
    },
  });
}
