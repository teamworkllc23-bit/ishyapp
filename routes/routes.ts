import { z } from 'zod';
import { insertProfileSchema, insertInteractionSchema, insertMessageSchema, profiles, interactions, messages, interests } from '@models/schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  profiles: {
    me: {
      method: 'GET' as const,
      path: '/api/profiles/me',
      responses: {
        200: z.custom<typeof profiles.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/profiles/me',
      input: insertProfileSchema.omit({ userId: true }).partial(),
      responses: {
        200: z.custom<typeof profiles.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    nearby: {
      method: 'GET' as const,
      path: '/api/profiles/nearby',
      input: z.object({
        lat: z.coerce.number(),
        lng: z.coerce.number(),
      }),
      responses: {
        200: z.array(z.custom<typeof profiles.$inferSelect & { distance: number }>()),
      },
    },
  },
  interests: {
    list: {
      method: 'GET' as const,
      path: '/api/interests',
      responses: {
        200: z.array(z.custom<typeof interests.$inferSelect>()),
      },
    },
    add: {
      method: 'POST' as const,
      path: '/api/interests',
      input: z.object({ name: z.string() }),
      responses: {
        201: z.custom<typeof interests.$inferSelect>(),
      },
    },
    setUserInterests: {
      method: 'POST' as const,
      path: '/api/profiles/me/interests',
      input: z.object({ interestIds: z.array(z.number()) }),
      responses: {
        200: z.array(z.custom<typeof interests.$inferSelect>()),
      },
    },
  },
  interactions: {
    list: {
      method: 'GET' as const,
      path: '/api/interactions',
      responses: {
        200: z.array(z.custom<typeof interactions.$inferSelect & { otherUser: typeof profiles.$inferSelect }>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/interactions',
      input: z.object({ receiverId: z.string() }),
      responses: {
        201: z.custom<typeof interactions.$inferSelect>(),
      },
    },
    updateStatus: {
      method: 'PATCH' as const,
      path: '/api/interactions/:id/status',
      input: z.object({ status: z.enum(['accepted', 'rejected', 'saved']) }),
      responses: {
        200: z.custom<typeof interactions.$inferSelect>(),
      },
    },
  },
  messages: {
    list: {
      method: 'GET' as const,
      path: '/api/interactions/:interactionId/messages',
      responses: {
        200: z.array(z.custom<typeof messages.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/interactions/:interactionId/messages',
      input: z.object({ content: z.string() }),
      responses: {
        201: z.custom<typeof messages.$inferSelect>(),
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}

export type NearbyUser = z.infer<typeof api.profiles.nearby.responses[200]>[number];
