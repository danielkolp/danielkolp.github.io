import { motion, useScroll } from 'motion/react'

/** Thin gradient hairline that tracks read progress down the page. */
export default function ScrollProgress() {
  const { scrollYProgress } = useScroll()

  return (
    <motion.div
      className="scroll-progress"
      style={{ scaleX: scrollYProgress }}
      aria-hidden="true"
    />
  )
}
