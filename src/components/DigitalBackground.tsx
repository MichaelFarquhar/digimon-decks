import { motion } from 'framer-motion';

export function DigitalBackground() {
  return (
    <div className="digital-bg" aria-hidden="true">
      <div className="digital-bg__grid" />
      <div className="digital-bg__scanlines" />

      <motion.div
        className="digital-bg__orb digital-bg__orb--cyan"
        animate={{
          x: [0, 40, -20, 0],
          y: [0, -30, 20, 0],
          scale: [1, 1.12, 0.96, 1],
        }}
        transition={{
          duration: 18,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />
      <motion.div
        className="digital-bg__orb digital-bg__orb--violet"
        animate={{
          x: [0, -35, 25, 0],
          y: [0, 35, -20, 0],
          scale: [1, 0.94, 1.1, 1],
        }}
        transition={{
          duration: 22,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />
      <motion.div
        className="digital-bg__orb digital-bg__orb--amber"
        animate={{
          x: [0, 25, -30, 0],
          y: [0, -25, 15, 0],
        }}
        transition={{
          duration: 26,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />
    </div>
  );
}
