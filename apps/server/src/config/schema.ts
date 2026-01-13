import { z } from 'zod';

export const PortSchema = z.object({
  port: z.number().int().min(1).max(65535),
  label: z.string().optional(),
});

export const HttpSchema = z.object({
  url: z.string().url(),
  label: z.string().optional(),
  method: z.enum(['GET', 'HEAD']).optional().default('GET'),
  timeoutMs: z.number().int().positive().optional().default(1000),
  allowInsecure: z.boolean().optional().default(false),
});

export const ProcessSchema = z.object({
  name: z.string().min(1),
  label: z.string().optional(),
});

export const StationProfileSchema = z
  .object({
    name: z.string().min(1),
    refreshSeconds: z.number().int().min(1).max(60).optional().default(2),
    ports: z.array(PortSchema).optional().default([]),
    http: z.array(HttpSchema).optional().default([]),
    processes: z.array(ProcessSchema).optional().default([]),
  })
  .refine(
    (profile) => profile.ports.length + profile.http.length + profile.processes.length > 0,
    {
      message: 'Profile must include at least one check in ports, http, or processes.',
    },
  );

export type StationProfile = z.infer<typeof StationProfileSchema>;
