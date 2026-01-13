import fs from 'node:fs/promises';
import { StationProfileSchema, type StationProfile } from './schema.js';

export async function loadProfileFromPath(path: string): Promise<StationProfile> {
  const raw = await fs.readFile(path, 'utf-8');
  const data = JSON.parse(raw) as unknown;
  return StationProfileSchema.parse(data);
}
