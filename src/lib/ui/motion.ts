import type { Transition, Variants } from "framer-motion";

export const spring = {
  responsive: { type: "spring", stiffness: 340, damping: 32 } as Transition,
  gentle: { type: "spring", stiffness: 220, damping: 26 } as Transition,
  snappy: { type: "spring", stiffness: 500, damping: 34 } as Transition,
  bouncy: { type: "spring", stiffness: 380, damping: 18 } as Transition,
};

export const fadeUp: Variants = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.28, ease: "easeOut" } },
  exit: { opacity: 0, y: 4, transition: { duration: 0.18 } },
};

export const scaleIn: Variants = {
  initial: { opacity: 0, scale: 0.96 },
  animate: { opacity: 1, scale: 1, transition: spring.snappy },
  exit: { opacity: 0, scale: 0.98, transition: { duration: 0.15 } },
};

export const panelEnter: Variants = {
  initial: { opacity: 0, x: 12 },
  animate: { opacity: 1, x: 0, transition: { duration: 0.22, ease: "easeOut" } },
  exit: { opacity: 0, x: -12, transition: { duration: 0.15 } },
};

export const stagger = (delay = 0.03): Variants => ({
  animate: { transition: { staggerChildren: delay } },
});

export const pressable = {
  whileTap: { scale: 0.96 },
  whileHover: { scale: 1.02 },
  transition: spring.snappy,
};

export function haptic(pattern: number | number[] = 12) {
  if (typeof navigator === "undefined") return;
  try {
    navigator.vibrate?.(pattern);
  } catch {
    /* silent */
  }
}

export const HAPTICS: {
  tap: number;
  impact: number[];
  success: number[];
  alert: number[];
  sos: number[];
} = {
  tap: 10,
  impact: [20, 30, 20],
  success: [12, 40, 12],
  alert: [30, 60, 30, 60, 30],
  sos: [80, 50, 80, 50, 80, 50, 200, 50, 200, 50, 200, 50, 80, 50, 80, 50, 80],
};
