import { Router } from 'express';
import type { StationProfile } from '../config/schema.js';
import { getProfile, getStatus } from '../state/cache.js';

export type ProfileSwitcher = (
  path: string,
) => Promise<{ ok: true; profile: StationProfile; path: string } | { ok: false; error: string }>;

export type CheckAdder = (
  payload: unknown,
) => Promise<{ ok: true; profile: StationProfile; path: string } | { ok: false; error: string }>;

export type CheckRemover = (
  payload: unknown,
) => Promise<{ ok: true; profile: StationProfile; path: string } | { ok: false; error: string }>;

export type ProfileUpdater = (
  payload: unknown,
) => Promise<{ ok: true; profile: StationProfile; path: string } | { ok: false; error: string }>;

export type CheckUpdater = (
  payload: unknown,
) => Promise<{ ok: true; profile: StationProfile; path: string } | { ok: false; error: string }>;

export function createApiRouter(
  switchProfile: ProfileSwitcher,
  addCheck: CheckAdder,
  removeCheck: CheckRemover,
  updateProfile: ProfileUpdater,
  updateCheck: CheckUpdater,
) {
  const router = Router();

  router.get('/status', (_req, res) => {
    res.json(getStatus());
  });

  router.get('/profile', (_req, res) => {
    res.json(getProfile());
  });

  router.post('/profile', async (req, res) => {
    const path = typeof req.body?.path === 'string' ? req.body.path : '';
    if (!path) {
      res.status(400).json({ ok: false, error: 'Path is required.' });
      return;
    }

    const result = await switchProfile(path);
    if (result.ok) {
      res.json(result);
      return;
    }

    res.status(400).json(result);
  });

  router.patch('/profile', async (req, res) => {
    const result = await updateProfile(req.body);
    if (result.ok) {
      res.json(result);
      return;
    }
    res.status(400).json(result);
  });

  router.post('/checks', async (req, res) => {
    const result = await addCheck(req.body);
    if (result.ok) {
      res.json(result);
      return;
    }
    res.status(400).json(result);
  });

  router.delete('/checks', async (req, res) => {
    const result = await removeCheck(req.body);
    if (result.ok) {
      res.json(result);
      return;
    }
    res.status(400).json(result);
  });

  router.patch('/checks', async (req, res) => {
    const result = await updateCheck(req.body);
    if (result.ok) {
      res.json(result);
      return;
    }
    res.status(400).json(result);
  });

  return router;
}
