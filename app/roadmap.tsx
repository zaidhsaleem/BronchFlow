import { useReducedMotion } from "./motion";
import { motion, useScroll } from "framer-motion";
import { useRef } from "react";
const phases = [
  [
    "2026",
    "Research & Concept Development",
    "Study asthma monitoring needs and choose the six sensors for the chest strap.",
  ],
  [
    "2027",
    "Prototype Development",
    "Begin building the first wearable prototype in January 2027.",
  ],
  [
    "2027",
    "System Integration & Initial Testing",
    "Connect the sensors, firmware and app. Check how the signals work together.",
  ],
  [
    "2027",
    "User Research & Usability Testing",
    "Ask users to try the strap and review its fit, comfort and alerts.",
  ],
  [
    "2027+",
    "Clinical Validation Planning",
    "Work with clinical partners to plan how to evaluate accuracy and safety.",
  ],
];
const path =
  "M50 0 Q15 30 15 100 C15 185 85 215 85 300 S15 415 15 500 S85 615 85 700 S15 815 15 900 Q15 970 50 1000";
export default function Roadmap() {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 75%", "end 70%"],
  });
  const reduced = useReducedMotion();
  return (
    <div className="road">
      <small>For Healthcare</small>
      <h2>Product development roadmap</h2>
      <p>
        Born from a student-led academic project, BronchFlow is evolving into a
        real-world MedTech initiative. We are working to turn our original
        concept into a functional healthcare solution, with prototype
        development planned to begin in January 2027. The wearable design,
        sensor layout and example readings are illustrative representations of
        our proposed product.
      </p>
      <ol ref={ref}>
        <li aria-hidden className="track">
          <svg viewBox="0 0 100 1000" preserveAspectRatio="none" fill="none">
            <path
              d={path}
              stroke="#d6e7f6"
              strokeWidth="4"
              vectorEffect="non-scaling-stroke"
            />
            <motion.path
              style={{ pathLength: reduced ? 1 : scrollYProgress }}
              d={path}
              stroke="#154ace"
              strokeLinecap="round"
              strokeWidth="4"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        </li>
        {phases.map(([year, title, description]) => (
          <motion.li
            key={title}
            className="phase"
            initial={false}
            whileInView={{ opacity: 1, y: 0 }}
            style={{ opacity: reduced ? 1 : 0, y: reduced ? 0 : 20 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.55 }}
          >
            <b>{year}</b>
            <h3>{title}</h3>
            <p>{description}</p>
          </motion.li>
        ))}
      </ol>
    </div>
  );
}
