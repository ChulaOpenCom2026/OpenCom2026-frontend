"use client";

import { useSyncExternalStore } from "react";
import {
  type ActiveStageNotification,
  getActiveStageNotification,
} from "./stage-schedule";

const clockListeners = new Set<() => void>();
let intervalId: number | null = null;
let currentSecond = 0;

function subscribeStageClock(onTick: () => void) {
  if (clockListeners.size === 0 && typeof window !== "undefined") {
    currentSecond = Math.floor(Date.now() / 1000);
    intervalId = window.setInterval(() => {
      const nextSecond = Math.floor(Date.now() / 1000);
      if (nextSecond !== currentSecond) {
        currentSecond = nextSecond;
        clockListeners.forEach((listener) => listener());
      }
    }, 1000);
  }

  clockListeners.add(onTick);

  return () => {
    clockListeners.delete(onTick);
    if (clockListeners.size === 0 && intervalId !== null && typeof window !== "undefined") {
      window.clearInterval(intervalId);
      intervalId = null;
    }
  };
}

function getClientSecondSnapshot(): number {
  return Math.floor(Date.now() / 1000);
}

function getServerSecondSnapshot(): null {
  return null;
}

/**
 * Hydration-safe live stage notification hook.
 * Returns `null` on SSR and updates every second on the client.
 */
export function useActiveStageNotification(): ActiveStageNotification | null {
  const nowSeconds = useSyncExternalStore(
    subscribeStageClock,
    getClientSecondSnapshot,
    getServerSecondSnapshot
  );

  if (nowSeconds === null) {
    return null;
  }

  return getActiveStageNotification(nowSeconds * 1000);
}
