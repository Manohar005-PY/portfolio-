"use client";

import * as React from "react";
import { motion } from "motion/react";
import { PLOTTER_EASE, VIEWPORT_ONCE } from "@/lib/motion";

export function PlotterReveal({
  children,
  delay = 0,
  className,
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0.9, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT_ONCE}
      transition={{ duration: 0.3, delay, ease: PLOTTER_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
