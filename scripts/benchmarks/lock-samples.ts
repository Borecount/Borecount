import { setTimeout as delay } from 'node:timers/promises';

export function sampleLockWaiters(check: () => Promise<number>, intervalMs = 250) {
  const controller = new AbortController();
  const interval = { signal: controller.signal };
  const observations = (async () => {
    let count = 0;
    let waitingTotal = 0;
    let maxWaiting = 0;
    try {
      while (!controller.signal.aborted) {
        await delay(intervalMs, undefined, interval).catch((error) => {
          if (!controller.signal.aborted) throw error;
        });
        if (controller.signal.aborted) break;
        const waiting = await check();
        count++;
        waitingTotal += waiting;
        maxWaiting = Math.max(maxWaiting, waiting);
      }
    } catch {
      return null;
    }
    return { intervalMs, count, waitingTotal, maxWaiting: count ? maxWaiting : null };
  })();
  return () => {
    controller.abort();
    return observations;
  };
}
