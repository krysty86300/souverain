"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";

interface GainCounterProps {
  targetValue: number;
  duration?: number;
}

export default function GainCounter({
  targetValue,
  duration = 2000,
}: GainCounterProps) {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    const startTime = Date.now();
    const startValue = 0;

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const currentValue = startValue + (targetValue - startValue) * eased;
      setDisplayValue(currentValue);
      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    requestAnimationFrame(animate);
  }, [targetValue, duration]);

  const formatted = new Intl.NumberFormat("fr-FR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(displayValue);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="text-center"
    >
      <p className="text-sm tracking-[0.2em] uppercase text-text-muted mb-2">
        Gain Potentiel Identifie
      </p>
      <div className="flex items-baseline justify-center gap-1">
        <motion.span
          className="text-5xl md:text-6xl text-gold tracking-tight"
          style={{ fontFamily: "var(--font-serif)", fontVariantNumeric: "tabular-nums" }}
        >
          {formatted}
        </motion.span>
        <span className="text-2xl text-gold-light ml-1" style={{ fontFamily: "var(--font-serif)" }}>EUR</span>
      </div>
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: "100%" }}
        transition={{ duration: 1.5, delay: 0.5, ease: "easeOut" }}
        className="h-px bg-gradient-to-r from-transparent via-gold/50 to-transparent mt-4"
      />
    </motion.div>
  );
}
