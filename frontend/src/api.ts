import type { Army, Structure, UnitCounts, World } from './types';

export class ApiError extends Error {}

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`/api${path}`, {
      method,
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError('Cannot reach the backend. Is it running on port 5000?');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(data.error ?? `Request failed (${res.status})`);
  return data as T;
}

export const getWorld = () => request<World>('GET', '/world');

export const placeStructure = (p: { empire_id: string; type_id: string; x: number; y: number; name?: string }) =>
  request<{ structure: Structure; world: World }>('POST', '/structures', p);

export const createArmy = (p: {
  empire_id: string;
  structure_id: string;
  name: string;
  units: UnitCounts;
  formation_id: string;
}) => request<{ army: Army; world: World }>('POST', '/armies', p);

export const moveArmy = (armyId: string, empire_id: string, region_id: string) =>
  request<{ army: Army; world: World }>('POST', `/armies/${armyId}/move`, { empire_id, region_id });

export const tick = (steps = 1) => request<{ world: World }>('POST', '/sim/tick', { steps });

export const resetWorld = () => request<{ world: World }>('POST', '/reset');

export const disbandArmy = (armyId: string, empire_id: string) =>
  request<{ army: Army; world: World }>('POST', `/armies/${armyId}/disband`, { empire_id });
