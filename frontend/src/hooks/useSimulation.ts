import { useEffect, useRef } from 'react';
import * as api from '../api';
import type { World } from '../types';

/**
 * Simulation clock. While `running`, asks the backend to advance one tick every
 * 1000/speed ms. The frontend never computes game state itself.
 */
export function useSimulation(
  running: boolean,
  speed: number,
  onWorld: (world: World) => void,
  onError: (error: unknown) => void,
) {
  const worldRef = useRef(onWorld);
  const errorRef = useRef(onError);
  worldRef.current = onWorld;
  errorRef.current = onError;

  useEffect(() => {
    if (!running) return;
    let stopped = false;
    let timer = 0;
    const loop = async () => {
      try {
        const res = await api.tick(1);
        worldRef.current(res.world);
      } catch (e) {
        stopped = true;
        errorRef.current(e);
        return;
      }
      if (!stopped) timer = window.setTimeout(loop, 1000 / speed);
    };
    timer = window.setTimeout(loop, 1000 / speed);
    return () => {
      stopped = true;
      window.clearTimeout(timer);
    };
  }, [running, speed]);
}
