import type { Variants } from 'framer-motion';

// Shared stamp animation: each letter materialises from above
export const letterVariant: Variants = {
  hidden: { opacity: 0, scale: 1.3, filter: 'blur(2px)' },
  visible: (i: number) => ({
    opacity: 1,
    scale: [1.3, 0.96, 1],
    filter: 'blur(0px)',
    transition: {
      delay: 0.1 + i * 0.04,
      scale:   { duration: 0.4, times: [0, 0.7, 1], ease: 'easeOut' },
      filter:  { duration: 0.3, ease: 'easeOut' },
      opacity: { duration: 0.2, ease: 'easeOut' },
    },
  }),
};
