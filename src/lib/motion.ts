export const motionEase = [0.22, 1, 0.36, 1] as const;

export const motionDuration = {
  fast: 0.16,
  normal: 0.24,
  slow: 0.42,
  ambient: 1.2,
} as const;

export const revealTransition = {
  duration: motionDuration.slow,
  ease: motionEase,
} as const;

export const pageVariants = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
};

export const pageTransition = {
  duration: motionDuration.normal,
  ease: motionEase,
};

export const staggerContainerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.04,
    },
  },
} as const;

export const staggerItemVariants = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: revealTransition,
  },
} as const;

export const fadeInUp = {
  initial: { opacity: 0, y: 15 },
  animate: { opacity: 1, y: 0 },
};

export const fadeInUpTransition = (delay = 0) =>
  ({
    duration: motionDuration.slow,
    delay,
    ease: motionEase,
  }) as const;

export const fadePreset = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
  transition: pageTransition,
} as const;

export const slidePreset = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: 8 },
  transition: revealTransition,
} as const;

export const scalePreset = {
  initial: { opacity: 0, scale: 0.98 },
  animate: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 0.98 },
  transition: pageTransition,
} as const;

export const panelPreset = {
  initial: { opacity: 0, y: 10, scale: 0.98 },
  animate: { opacity: 1, y: 0, scale: 1 },
  exit: { opacity: 0, y: 8, scale: 0.98 },
  transition: revealTransition,
} as const;

export function withMotionDelay<T extends { transition?: object }>(preset: T, delay = 0) {
  return {
    ...preset,
    transition: {
      ...(preset.transition ?? revealTransition),
      delay,
    },
  } as const;
}
