import type { Variants } from 'framer-motion'

/** Framer Motion animation variants used across the application. */

export const fadeIn: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3, ease: [0.25, 0.1, 0.25, 1] } },
}

export const fadeInUp: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.25, 0.1, 0.25, 1] } },
}

export const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.06, delayChildren: 0.1 },
  },
}

export const slideInRight: Variants = {
  hidden: { x: '100%', opacity: 0 },
  visible: {
    x: 0,
    opacity: 1,
    transition: { type: 'spring', damping: 30, stiffness: 300 },
  },
  exit: {
    x: '100%',
    opacity: 0,
    transition: { duration: 0.2, ease: 'easeIn' },
  },
}

export const slideInUp: Variants = {
  hidden: { y: '100%', opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: { type: 'spring', damping: 30, stiffness: 300 },
  },
  exit: {
    y: '100%',
    opacity: 0,
    transition: { duration: 0.2, ease: 'easeIn' },
  },
}

export const scaleOnHover = {
  whileHover: { scale: 1.02, transition: { duration: 0.2 } },
  whileTap: { scale: 0.98 },
}

export const cardHover = {
  whileHover: { y: -2, boxShadow: '0 8px 25px rgba(0,0,0,0.08)' },
  transition: { duration: 0.2, ease: 'easeOut' },
}

export const rowHover: Variants = {
  initial: { backgroundColor: 'transparent' },
  hover: { backgroundColor: 'rgba(98, 82, 200, 0.04)', transition: { duration: 0.15 } },
}

export const badgeTransition = {
  layout: true,
  layoutId: 'status-badge',
  transition: { type: 'spring', stiffness: 500, damping: 35 },
}

export const buttonPress = {
  whileHover: { scale: 1.03 },
  whileTap: { scale: 0.95 },
  transition: { duration: 0.12 },
}

