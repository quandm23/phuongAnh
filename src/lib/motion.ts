export const revealTransition = {
  duration: 0.55,
  ease: [0.22, 1, 0.36, 1],
} as const;

export const pageVariants = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
};

export const pageTransition = {
  duration: 0.35,
  ease: [0.22, 1, 0.36, 1],
};

export const staggerContainerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.06,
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
    duration: 0.5,
    delay,
    ease: [0.22, 1, 0.36, 1] as const,
  }) as const;
