import confetti from "canvas-confetti";
import { FloatingReward } from "@/types/statiks";

type Listener = (reward: FloatingReward) => void;
const listeners = new Set<Listener>();

export function subscribeFloatingRewards(fn: Listener) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

export function emitFloatingReward(
  text: string,
  coords?: { x: number; y: number },
  boosted?: boolean
) {
  const x =
    coords?.x ??
    (typeof window !== "undefined" ? window.innerWidth * 0.5 : 400);
  const y =
    coords?.y ??
    (typeof window !== "undefined" ? window.innerHeight * 0.35 : 220);

  const payload: FloatingReward = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    x,
    y,
    text,
    boosted,
  };
  listeners.forEach((fn) => fn(payload));
}

export function getPointerCoords(
  e?: React.MouseEvent | { clientX: number; clientY: number }
): { x: number; y: number } | undefined {
  if (!e || typeof e.clientX !== "number" || (e.clientX === 0 && e.clientY === 0)) {
    return undefined;
  }
  return { x: e.clientX, y: e.clientY };
}

export function fireStatiksConfetti() {
  if (typeof window === "undefined") return;
  confetti({
    particleCount: 55,
    spread: 68,
    origin: { y: 0.65 },
    colors: ["#9BEC00", "#FFE100", "#38BDF8", "#FF4D6D"],
  });
}

export function fireGrandmasterConfetti() {
  if (typeof window === "undefined") return;
  confetti({
    particleCount: 110,
    spread: 95,
    origin: { y: 0.55 },
    colors: ["#9BEC00", "#FFE100", "#FF4D6D", "#C084FC"],
  });
}
