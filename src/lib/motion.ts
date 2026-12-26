export const PLOTTER_EASE = [0.22, 1, 0.36, 1] as const;

export const PLOTTER_TRANSITION = {
  duration: 0.34,
  ease: PLOTTER_EASE,
} as const;

export const MICRO_TRANSITION = {
  duration: 0.16,
  ease: PLOTTER_EASE,
} as const;

export const VIEWPORT_ONCE = {
  once: true,
  amount: "some" as const,
};
